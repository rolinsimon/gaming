import gsap from 'gsap';

import {
  Color3,
  GroundMesh,
  HemisphericLight,
  MeshBuilder,
  Scene,
  StandardMaterial,
  Vector3,
} from '@babylonjs/core';
import { BaseComponent } from '@kumu/components/base-component';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { AlohaCanvas } from '@kumu/core-enums';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { Log } from '@kumu/utils';
import {
  IWhiteboxCameraProps,
  WhiteboxCameraCreator,
} from './creators/camera-creator';
import { EngineCreator } from './creators/engine-creator';
import { SceneCreator } from './creators/scene-creator';
import { IWhiteboxLayoutLabel } from './whitebox/elements/whitebox-label';
import { WhiteboxSymbolGrid } from './whitebox/elements/whitebox-symbol-grid';
import { WhiteboxWinCeremony } from './whitebox/elements/whitebox-win-ceremony';
import { WhiteboxWinValue } from './whitebox/elements/whitebox-win-value';

export interface ISymbolsProps {
  color: string;
  face?: { width: number; height: number };
}
export interface IProtoProps {
  symbol: {
    size: { width: number; height: number };
    depth: number;
    pitch: number;
    face: { width: number; height: number };
  };
  ground: {
    width: number;
    height: number;
  };
  camera: IWhiteboxCameraProps;
  belt: {
    offset: { x: number; y: number };
    playfieldX: { min: number; max: number };
    playfieldY: {
      min: number;
      max: number;
    };
  };
  pixel: { parCell: number; origin: { x: number; y: number } };
  world: { parCell: number; origin: { x: number; y: number; z: number } };
  reels: {
    offset: { x: number; y: number };
    playfieldY: { min: number; max: number };
  };
  winValue: IWhiteboxLayoutLabel;
  symbols: Record<string, ISymbolsProps>;
}

export const defaultProtoProps: any = {
  symbol: {
    size: {
      width: 1.0,
      height: 1.0,
    },
    depth: 0.15,
    pitch: 1.1,
    face: {
      width: 256,
      height: 256,
    },
  },
  ground: {
    width: 40,
    height: 40,
  },
  camera: {
    target: { x: 1.1 * 3, y: 4, z: 0 }, //new Vector3(1.6 * 3, 4, 0),
    radius: 13,
    alpha: Math.PI / 2,
    beta: 1.5,
    fov: 0.9,
  },
  belt: {
    offset: { x: 0, y: -100 },
    playfieldX: { min: 0, max: 7 },
    playfieldY: {
      min: 0,
      max: 8,
    },
  },
  reels: {
    offset: { x: 142, y: -100 },
    playfieldY: { min: 1, max: 8 },
  },
  pixel: { parCell: 128, origin: { x: 0, y: 256 } },
  world: { parCell: 1.1, origin: { x: 0, y: 4.4, z: 0 } }, //new Vector3(0, 4.4, 0) },
  winValue: {
    width: 4.2,
    height: 2.2,
    x: 3.5,
    y: 5,
    z: 0.4,
    color: '#6b0000',
  },
  symbols: {
    A: { color: '#00aaa2', size: { width: 0.8, height: 1.2 } },
    K: { color: '#2a71a0' },
    Q: { color: '#2a50a0' },
    J: { color: '#4a33b3' },
    T: { color: '#523864' },
    '1': { color: '#db6027' },
    '2': { color: '#d6ab34' },
    '3': { color: '#bd9a3b' },
    '4': { color: '#c8ca43' },
    '5': { color: '#a1cc5d' },
    '6': { color: '#1bd158' },
    S: { color: '#00fdfd' },
    R: { color: '#00fdfd' },
  },
};

export class KumuBabylonComponent extends BaseComponent<IProtoProps> {
  protected reelsComponent: ReelsComponent;
  protected canvasService: CanvasService;

  constructor(props?: DeepPartial<IProtoProps>) {
    super(props);
    this.defaultProperties = defaultProtoProps;
  }

  public tickerCallBack = (): void => {
    SceneCreator.scene?.render();
  };

  public async init(): Promise<void> {
    this.canvasService = registry.getService(CanvasService);
    this.reelsComponent = registry.getComponent(ReelsComponent);
    await this.createCreators();
    await this.create();
    await this.postCreate();
    Log.i('[BabylonComponent] Whitebox scene ready');
  }
  public async createCreators(): Promise<void> {
    EngineCreator.create();
    SceneCreator.create();
  }

  public async postCreate(): Promise<void> {
    this.reelsComponent.dirtySymbolPositions();
    this.makeGameCanvasTransparent();

    EngineCreator.engine.runRenderLoop(() => {});
    EngineCreator.engine.maxFPS = CanvasService.TARGET_FPS;
    gsap.ticker.fps(CanvasService.TARGET_FPS);
    gsap.ticker.add(this.tickerCallBack);

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        gsap.ticker.remove(this.tickerCallBack);
      } else {
        gsap.ticker.add(this.tickerCallBack);
      }
    });
  }

  public async create(): Promise<void> {
    WhiteboxCameraCreator.create(this.properties.camera);
    this.createProtoHemisphericLight(SceneCreator.scene);
    this.createProtoGround(SceneCreator.scene);

    WhiteboxSymbolGrid.create(
      SceneCreator.scene,
      this.reelsComponent,
      this.properties,
    );
    WhiteboxWinValue.create(SceneCreator.scene, this.properties.winValue);
    WhiteboxWinCeremony.create(SceneCreator.scene);
    WhiteboxSymbolGrid.hidePixiSymbolSprites();
  }

  protected makeGameCanvasTransparent(): void {
    const gameCanvas = this.canvasService.getCanvas(AlohaCanvas.canvasGame);
    if (gameCanvas) {
      gameCanvas.style.background = 'transparent';
    }
  }

  protected createProtoHemisphericLight(
    scene: Scene,
    name: string = 'proto-hemi',
  ): HemisphericLight {
    const light = new HemisphericLight(name, new Vector3(0, 1, 0), scene);
    light.intensity = 0.9;
    light.groundColor = new Color3(0.4, 0.4, 0.45);
    return light;
  }

  protected createProtoGround(
    scene: Scene,
    material?: StandardMaterial,
  ): GroundMesh {
    const ground = MeshBuilder.CreateGround(
      'proto-ground',
      {
        width: this.properties.ground.width,
        height: this.properties.ground.height,
      },
      // { width:this.properties.ground.width, height: this.properties.ground.height },
      scene,
    );
    ground.material =
      material ??
      this.createProtoColorMaterial(scene, 'proto-ground-mat', '#c5c8ce');
    ground.isPickable = false;
    return ground;
  }

  protected toProtoColor3(color: Color3 | string): Color3 {
    return typeof color === 'string' ? Color3.FromHexString(color) : color;
  }

  protected createProtoColorMaterial(
    scene: Scene,
    name: string,
    color: Color3 | string,
  ): StandardMaterial {
    const material = new StandardMaterial(name, scene);
    const diffuse = this.toProtoColor3(color);
    material.diffuseColor = diffuse;
    material.emissiveColor = diffuse.scale(0.35);
    material.specularColor = Color3.Black();
    return material;
  }
}
