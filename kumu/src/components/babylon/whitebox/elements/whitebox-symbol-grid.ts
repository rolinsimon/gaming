import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { Scene } from '@babylonjs/core/scene';

import {
  Color3,
  DynamicTexture,
  MeshBuilder,
  MultiMaterial,
  StandardMaterial,
  SubMesh,
} from '@babylonjs/core';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { registry } from '@kumu/registry/registry';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { EventsService } from '@kumu/services/events/events-service';
import {
  BaseReelEvent,
  ReelsComponentEvent,
} from '@kumu/services/services-enums';
import { IProtoProps } from '../../babylon-component';

export interface ISymbolPositionUpdateEvent {
  data: {
    position: {
      reelType: KumuReelType;
      reelIndex: number;
      symbolIndex: number;
    };
    symbolId: string;
    x: number;
    y: number;
    uid: number;
  };
}
/** CreateBox face 0 is +Z — the 2×2 face the whitebox camera looks at. */
const PROTO_SYMBOL_FACE_INDEX = 0;

export interface IProtoSymbolBoxOptions {
  position: Vector3;
  symbolId?: string;
  sideMaterial?: StandardMaterial;
}

export class WhiteboxSymbolGrid {
  static tilesByUid: Map<number, Mesh> = new Map();
  static tileBySlot: Map<string, Mesh> = new Map();
  static pendingCascadeIn: Set<number> = new Set();
  static cascadeInHandler: ((uid: number) => void) | undefined;
  static scene: Scene;
  static reels: ReelsComponent;
  static props: IProtoProps;

  static create(scene: Scene, reels: ReelsComponent, props: IProtoProps): void {
    WhiteboxSymbolGrid.scene = scene;
    WhiteboxSymbolGrid.reels = reels;
    WhiteboxSymbolGrid.props = props;
    WhiteboxSymbolGrid.tilesByUid.clear();
    WhiteboxSymbolGrid.tileBySlot.clear();
    WhiteboxSymbolGrid.pendingCascadeIn.clear();
    WhiteboxSymbolGrid.bindReelEvents();
  }

  static getTile(position: KumuSymbolPosition): Mesh | undefined {
    return WhiteboxSymbolGrid.tileBySlot.get(
      WhiteboxSymbolGrid.protoWhiteboxCellKey(position),
    );
  }

  static getTileByUid(uid: number): Mesh | undefined {
    return WhiteboxSymbolGrid.tilesByUid.get(uid);
  }

  static resetTilePose(mesh: Mesh): void {
    mesh.scaling.set(1, 1, 1);
    mesh.rotation.set(0, 0, 0);
  }

  static markPendingCascadeIn(uid: number): void {
    const tile = WhiteboxSymbolGrid.tilesByUid.get(uid);
    if (tile) {
      tile.scaling.setAll(0);
      tile.rotation.set(0, 0, 0);
    }
    WhiteboxSymbolGrid.pendingCascadeIn.add(uid);
  }

  static clearStalePendingCascadeIn(): void {
    WhiteboxSymbolGrid.pendingCascadeIn.forEach((uid) => {
      const tile = WhiteboxSymbolGrid.tilesByUid.get(uid);
      if (tile) {
        WhiteboxSymbolGrid.resetTilePose(tile);
      }
    });
    WhiteboxSymbolGrid.pendingCascadeIn.clear();
  }

  static hidePixiSymbolSprites(): void {
    WhiteboxSymbolGrid.reels?.getReelsArray().forEach((reel) => {
      reel.getAllSymbols().forEach((symbol) => {
        const sprite = symbol.getStatic();
        if (sprite) {
          sprite.alpha = 0;
        }
      });
    });
  }

  protected static bindReelEvents(): void {
    const events = registry.getService(EventsService);
    events.router.on(
      ReelsComponentEvent.onSymbolPositionUpdate,
      (event: ISymbolPositionUpdateEvent) => {
        WhiteboxSymbolGrid.placeOrMoveTile(event);
      },
    );
    events.router.on(ReelsComponentEvent.onSpinStarting, () => {
      WhiteboxSymbolGrid.clearStalePendingCascadeIn();
    });
    events.router.on(ReelsComponentEvent.onSpinComplete, () => {
      WhiteboxSymbolGrid.hidePixiSymbolSprites();
    });
    events.router.on(ReelsComponentEvent.onCascadeComplete, () => {
      WhiteboxSymbolGrid.hidePixiSymbolSprites();
      WhiteboxSymbolGrid.clearStalePendingCascadeIn();
    });
    events.router.on(
      BaseReelEvent.onReelCascadedSymbolOut,
      (data: { uid: number; symbolId: string }) => {
        WhiteboxSymbolGrid.onRecycledSymbol(data.uid, data.symbolId);
      },
    );
    events.router.on(
      BaseReelEvent.onReelEnsureSymbol,
      (data: {
        type: string;
        reelIndex: number;
        symbolIndex: number;
        uid: number;
        symbolId: string;
      }) => {
        if (WhiteboxSymbolGrid.pendingCascadeIn.has(data.uid)) {
          WhiteboxSymbolGrid.onRecycledSymbol(data.uid, data.symbolId);
          return;
        }
        const tile = WhiteboxSymbolGrid.tilesByUid.get(data.uid);
        if (
          tile &&
          !WhiteboxSymbolGrid.isOnWhiteboxPlayfield(data.type, tile.position)
        ) {
          WhiteboxSymbolGrid.onRecycledSymbol(data.uid, data.symbolId);
        }
      },
    );
  }

  public static onRecycledSymbol(uid: number, symbolId: string): void {
    const tile = WhiteboxSymbolGrid.tilesByUid.get(uid);
    if (!tile) {
      WhiteboxSymbolGrid.pendingCascadeIn.add(uid);
      return;
    }
    WhiteboxSymbolGrid.setProtoSymbolBoxId(tile, symbolId);
    WhiteboxSymbolGrid.markPendingCascadeIn(uid);
  }

  protected static placeOrMoveTile(event: ISymbolPositionUpdateEvent): void {
    const { uid, symbolId, x, y, position } = event.data;
    const world = WhiteboxSymbolGrid.pixiPixelsToWorld(x, y, position.reelType);
    const tile = WhiteboxSymbolGrid.getOrCreateTile(uid, world);
    if (!tile) {
      return;
    }

    WhiteboxSymbolGrid.setProtoSymbolBoxId(tile, symbolId);
    tile.position.copyFrom(world);
    WhiteboxSymbolGrid.tileBySlot.set(
      WhiteboxSymbolGrid.protoWhiteboxCellKey(position),
      tile,
    );

    const onPlayfield = WhiteboxSymbolGrid.isOnWhiteboxPlayfield(
      position.reelType,
      world,
    );
    tile.setEnabled(onPlayfield);

    if (
      onPlayfield &&
      WhiteboxSymbolGrid.pendingCascadeIn.delete(uid) &&
      WhiteboxSymbolGrid.cascadeInHandler
    ) {
      WhiteboxSymbolGrid.cascadeInHandler(uid);
    }
  }

  public static pixiPixelsToWorld = (
    eventX: number,
    eventY: number,
    reelType: KumuReelType,
  ): Vector3 => {
    if (!WhiteboxSymbolGrid.props) {
      return;
    }
    const offset =
      reelType === KumuReelType.BoosterBeltReel
        ? WhiteboxSymbolGrid.props.belt.offset
        : WhiteboxSymbolGrid.props.reels.offset;
    const layoutX = eventX + offset.x;
    const layoutY = eventY + offset.y;

    const pixel = WhiteboxSymbolGrid.props.pixel;
    const world = WhiteboxSymbolGrid.props.world;
    const worldOrigin = new Vector3(
      world.origin.x,
      world.origin.y,
      world.origin.z,
    );

    // const worldX =
    //   ((layoutX - PIXEL_ORIGIN.x) / PIXELS_PER_CELL) * WORLD_PER_CELL;
    const worldX = ((layoutX - pixel.origin.x) / pixel.parCell) * world.parCell;
    // const worldY =
    //   WORLD_ORIGIN.y -
    //   ((layoutY - PIXEL_ORIGIN.y) / PIXELS_PER_CELL) * WORLD_PER_CELL;
    const worldY =
      worldOrigin.y -
      ((layoutY - pixel.origin.y) / pixel.parCell) * world.parCell;
    return new Vector3(worldX, worldY, 0);
  };

  protected static isOnWhiteboxPlayfield = (
    reelType: string,
    world: Vector3,
  ): boolean => {
    if (reelType === KumuReelType.BoosterBeltReel) {
      const belt = WhiteboxSymbolGrid.props.belt;
      return (
        world.x >= belt.playfieldX.min &&
        world.x <= belt.playfieldX.max &&
        world.y >= belt.playfieldY.min &&
        world.y <= belt.playfieldY.max
      );
    }
    const reels = WhiteboxSymbolGrid.props.reels;
    return world.y >= reels.playfieldY.min && world.y <= reels.playfieldY.max;
  };

  protected static protoWhiteboxCellKey = (
    position: KumuSymbolPosition,
  ): string =>
    `${position.reelType}:${position.reelIndex}:${position.symbolIndex}`;

  protected static getOrCreateTile(uid: number, world: Vector3): Mesh {
    const existing = WhiteboxSymbolGrid.tilesByUid.get(uid);
    if (existing) {
      return existing;
    }

    const tile = this.createProtoSymbolBox(
      `proto-tile-${uid}`,
      WhiteboxSymbolGrid.scene,
      { position: world },
    );
    tile.metadata = { uid };
    WhiteboxSymbolGrid.tilesByUid.set(uid, tile);
    WhiteboxSymbolGrid.hidePixiSymbolSprites();
    return tile;
  }

  protected static createProtoSymbolBox(
    name: string,
    scene: Scene,
    options: IProtoSymbolBoxOptions,
  ): Mesh {
    const { width, height } = (WhiteboxSymbolGrid.props.symbol.size ||
      undefined) ?? {
      width: 1.0,
      height: 1.0,
    };

    const box = MeshBuilder.CreateBox(
      name,
      {
        width: width,
        height: height,
        depth: WhiteboxSymbolGrid.props.symbol.depth,
      },
      scene,
    );
    box.position.copyFrom(options.position);
    box.isPickable = false;

    const sideMaterial =
      options.sideMaterial ??
      WhiteboxSymbolGrid.createProtoColorMaterial(
        scene,
        `${name}-side`,
        '#d7dbe0',
      );
    const faceMaterial = WhiteboxSymbolGrid.getProtoSymbolFaceMaterial(
      scene,
      options.symbolId ?? '?',
    );

    const multi = new MultiMaterial(`${name}-multi`, scene);
    multi.subMaterials = [
      faceMaterial,
      sideMaterial,
      sideMaterial,
      sideMaterial,
      sideMaterial,
      sideMaterial,
    ];

    const verticesCount = box.getTotalVertices();
    box.subMeshes = [];
    for (let face = 0; face < 6; face++) {
      new SubMesh(face, 0, verticesCount, face * 6, 6, box);
    }
    box.material = multi;

    return box;
  }

  public static setProtoSymbolBoxId(mesh: Mesh, symbolId: string): void {
    const { scene } = WhiteboxSymbolGrid;
    if (!scene) {
      return;
    }
    const multi = mesh.material as MultiMaterial;
    if (!multi?.subMaterials) {
      mesh.material = WhiteboxSymbolGrid.getProtoSymbolFaceMaterial(
        scene,
        symbolId,
      );
      return;
    }
    multi.subMaterials[PROTO_SYMBOL_FACE_INDEX] =
      WhiteboxSymbolGrid.getProtoSymbolFaceMaterial(scene, symbolId);
  }

  protected static getProtoSymbolFaceMaterial = (
    scene: Scene,
    symbolId: string,
  ): StandardMaterial => {
    const name = `proto-face-${symbolId}`;
    const existing = scene.getMaterialByName(name);
    if (existing) {
      return existing as StandardMaterial;
    }

    const { width, height } = (WhiteboxSymbolGrid.props.symbols[symbolId]
      ?.face ||
      undefined) ??
      (WhiteboxSymbolGrid.props.symbol.face || undefined) ?? {
        width: 256,
        height: 256,
      };

    const dynamicTexture = new DynamicTexture(
      `${name}-tex`,
      { width, height },
      {
        scene,
        invertY: true,
      },
    );
    WhiteboxSymbolGrid.paintSymbolFace(
      dynamicTexture.getContext() as CanvasRenderingContext2D,
      symbolId,
    );
    dynamicTexture.vScale = -1;
    dynamicTexture.vOffset = 1;
    dynamicTexture.update();

    const material = new StandardMaterial(name, scene);
    material.diffuseTexture = dynamicTexture;
    material.emissiveTexture = dynamicTexture;
    material.emissiveColor = Color3.White();
    material.specularColor = Color3.Black();
    return material;
  };

  protected static paintSymbolFace = (
    ctx: CanvasRenderingContext2D,
    symbolId: string,
  ): void => {
    const color =
      WhiteboxSymbolGrid.props.symbols[symbolId]?.color ?? '#000000';
    ctx.fillStyle = color;

    const { width, height } = (WhiteboxSymbolGrid.props.symbols[symbolId]
      ?.face ||
      undefined) ??
      (WhiteboxSymbolGrid.props.symbol.face || undefined) ?? {
        width: 256,
        height: 256,
      };
    ctx.fillRect(0, 0, width, height);

    ctx.font = 'bold 72px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 8;
    ctx.strokeStyle = '#111111';
    ctx.fillStyle = '#ffffff';
    ctx.strokeText(symbolId, width / 2, height / 2);
    ctx.fillText(symbolId, width / 2, height / 2);
  };

  public static toProtoColor3 = (color: Color3 | string): Color3 =>
    typeof color === 'string' ? Color3.FromHexString(color) : color;

  protected static createProtoColorMaterial = (
    scene: Scene,
    name: string,
    color: Color3 | string,
  ): StandardMaterial => {
    const material = new StandardMaterial(name, scene);
    const diffuse = WhiteboxSymbolGrid.toProtoColor3(color);
    material.diffuseColor = diffuse;
    material.emissiveColor = diffuse.scale(0.35);
    material.specularColor = Color3.Black();
    return material;
  };
}
