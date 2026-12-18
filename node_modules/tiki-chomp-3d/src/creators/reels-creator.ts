import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";

import { ReelsComponent } from "@kumu/components/reels/reels-component";
import { registry } from "@kumu/registry/registry";
import { EventsService } from "@kumu/services/events/events-service";
import { KumuEvent, ReelsComponentEvent } from "@kumu/services/services-enums";

import {
  IBabylonPosition,
  IBabylonProps,
  KumuReelType,
} from "@kumu/components/reels/reels-props";
import { DeepPartial } from "@kumu/global/types/deep-partial";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { getSymbolReelNameFromPosition } from "@3d/utils/getSymbolNames";

import { ShaderCreator } from "./shader-creator";
import { Explosion } from "@3d/elements/Explosion";
import { BOOSTER_BELT_SCALE, FCU_TN } from "@3d/babylon-types";
import { Symbol } from "@3d/elements/Symbol";

const UNIT = 64;

export const REEEL_OFFSET = {
  x: 0,
  y: 3.35,
  z: -2.25,
};

export const BOOSTERBELT_OFFSET_LANDSCAPE = {
  x: 8,
  y: -4,
  z: 0,
};

export const BOOSTERBELT_OFFSET_PORTRAIT = {
  x: 2,
  y: -8.5,
  z: 13,
};

const HIGHLIGHT_OFFSET = {
  z: 0,
};

const isLandscape = false;

/** booster belt portrait Y drop factor: outer value for everything else, centre value at tempY -4 */
const BOOSTERBELT_Y_FACTOR_OUTER = 0.45;
const BOOSTERBELT_Y_FACTOR_CENTRE = -0;
/** blend range in tempY: OUTER at LEFT/RIGHT, CENTRE at -4 */
const BOOSTERBELT_Y_FACTOR_LEFT = -6;
const BOOSTERBELT_Y_FACTOR_RIGHT = 2;
/** pulls LEFT/RIGHT this far in towards -4 (increase if edge symbols still lift) */
const BOOSTERBELT_Y_FACTOR_EDGE_INSET = 1;

/** booster belt Z triangle, in tempY units: 0 at left/right, peak at centre */
const BOOSTERBELT_ARC = {
  baseZ: 3.75,
  left: -8, // triangle starts
  centre: -4, // peak (doesn't have to be halfway)
  right: 0, // triangle ends
  height: 2.6, // Z added at the centre (multiplies the 0..1 triangle)
};

// precomputed once at module load (hot path below avoids per-call setup / divisions)
const ARC_LEFT = BOOSTERBELT_ARC.left;
const ARC_CENTRE = BOOSTERBELT_ARC.centre;
const ARC_RIGHT = BOOSTERBELT_ARC.right;
const ARC_INV_LEFT_SPAN = 1 / (ARC_CENTRE - ARC_LEFT);
const ARC_INV_RIGHT_SPAN = 1 / (ARC_RIGHT - ARC_CENTRE);
const ARC_BASE_Z = BOOSTERBELT_ARC.baseZ;
const ARC_HEIGHT = BOOSTERBELT_ARC.height;

const Y_LEFT = BOOSTERBELT_Y_FACTOR_LEFT + BOOSTERBELT_Y_FACTOR_EDGE_INSET;
const Y_RIGHT = BOOSTERBELT_Y_FACTOR_RIGHT - BOOSTERBELT_Y_FACTOR_EDGE_INSET;
const Y_INV_LEFT_SPAN = 1 / (-4 - Y_LEFT);
const Y_INV_RIGHT_SPAN = 1 / (Y_RIGHT + 4);
const Y_FACTOR_DELTA = BOOSTERBELT_Y_FACTOR_CENTRE - BOOSTERBELT_Y_FACTOR_OUTER;

const BOOSTERBELT_PORTRAIT_Y = -BOOSTERBELT_OFFSET_LANDSCAPE.x - 0.75;

export const getSymbolPositionFromXandY = (
  reelType: KumuReelType,
  positionX: number,
  positionY: number,
  /*setClones = false*/
): Record<string, number> => {
  let x = positionX / UNIT;
  let y = -positionY / UNIT;
  let z = 0;

  let scale = 1;

  if (reelType === KumuReelType.BoosterBeltReel) {
    if (isLandscape) {
      x = BOOSTERBELT_OFFSET_LANDSCAPE.x;
    } else {
      // y here is still tempY (-positionY / UNIT)
      const t = y;

      x = (t + 7.05) * 0.675;
      y = BOOSTERBELT_PORTRAIT_Y;
      z = ARC_BASE_Z;
      scale = BOOSTER_BELT_SCALE;

      // inside the Z triangle (0 at ARC_LEFT/ARC_RIGHT, 1 at ARC_CENTRE); outside it nothing changes
      if (t > ARC_LEFT && t < ARC_RIGHT) {
        const offset =
          t <= ARC_CENTRE
            ? (t - ARC_LEFT) * ARC_INV_LEFT_SPAN
            : (ARC_RIGHT - t) * ARC_INV_RIGHT_SPAN;
        const offsetFinal = offset * offset;

        // Y factor: OUTER at Y_LEFT/Y_RIGHT, linear to CENTRE at -4
        let yDip =
          t <= -4
            ? (t - Y_LEFT) * Y_INV_LEFT_SPAN
            : (Y_RIGHT - t) * Y_INV_RIGHT_SPAN;
        if (yDip < 0) yDip = 0;
        else if (yDip > 1) yDip = 1;

        y -= offsetFinal * (BOOSTERBELT_Y_FACTOR_OUTER + yDip * Y_FACTOR_DELTA);
        z += offset * ARC_HEIGHT;
        scale += offsetFinal * 0.4;
      }
    }
  }

  // if (setClones) {
  //   if (newX < -1 && reelType !== KumuReelType.StandardReel) {
  //     newX -= 0.25;
  //   }

  //   if (newX < -8) {
  //     newX -= 0.25;
  //   }

  //   if (newY < 1) {
  //     newY -= 0.25;
  //   }
  // }

  // console.log(reelType, x, y, z);

  return { x, y, z, scale };
};

export class ReelsCreator {
  static tn: TransformNode;

  /** reel window: symbols are only drawn inside these boxes (applyQuality clip) */
  static maskBoxes: Mesh[] = [];

  static reels: Record<string, any> = {};
  static symbols: Record<string, Symbol> = {};
  static highlights: Record<string, Explosion> = {};

  static symbolClonesData: any[] = [];

  static async create(props: DeepPartial<IBabylonProps>): Promise<void> {
    // console.log("ReelsCreator", props);

    const tn = new TransformNode(FCU_TN.reels);
    tn.rotationQuaternion = null;
    tn.rotation.y = -Math.PI / 2;

    tn.position.x = REEEL_OFFSET.x;
    tn.position.y = REEEL_OFFSET.y;
    tn.position.z = REEEL_OFFSET.z;

    tn.scaling.setAll(1.1);

    ReelsCreator.tn = tn;

    const highlightsTn = new TransformNode(FCU_TN.highlight);
    highlightsTn.parent = tn;

    // Cutting masks

    const maskBoxA = CreateBox("cutA", { size: 1 });
    maskBoxA.scaling.set(6, 6, 12);
    maskBoxA.position.set(2, -4, 0);

    const maskBoxB = CreateBox("cutB", { size: 1 });
    // maskBoxB.scaling.set(2, 10, 2);
    // maskBoxB.scaling.set(10, 2, 2);
    maskBoxB.scaling.set(7.6, 15, 24);
    // maskBoxB.position.set(BOOSTERBELT_OFFSET.x, BOOSTERBELT_OFFSET.y, 0);
    maskBoxB.position.set(
      BOOSTERBELT_OFFSET_PORTRAIT.x,
      BOOSTERBELT_OFFSET_PORTRAIT.y,
      BOOSTERBELT_OFFSET_PORTRAIT.z,
    );

    maskBoxA.isVisible = false;
    maskBoxB.isVisible = false;

    maskBoxA.visibility = 0.2;
    maskBoxB.visibility = 0.2;

    maskBoxA.parent = tn;
    maskBoxB.parent = tn;

    ReelsCreator.maskBoxes = [maskBoxA, maskBoxB];

    // SceneCreator.scene.onBeforeRenderObservable.add(() => {
    maskBoxA
      .computeWorldMatrix(true)
      .invertToRef(ShaderCreator.shaderCutBlocks.maskA.value);
    maskBoxB
      .computeWorldMatrix(true)
      .invertToRef(ShaderCreator.shaderCutBlocks.maskB.value);
    // });

    // Cutting masks END

    const symbolClonesData = [];

    if (props.reels && props.reels.length) {
      for (let index = 0; index < props.reels.length; index++) {
        const reel = props.reels[index];

        const name = getSymbolReelNameFromPosition(
          reel.position as IBabylonPosition,
        );

        const { x, y, z, scale } = getSymbolPositionFromXandY(
          reel.position.reelType,
          reel.x,
          reel.y,
        );

        symbolClonesData.push({
          reelType: reel.position.reelType,
          name,
          x,
          y,
          z,
          scale,
        });

        // const box = CreateBox(name, { size: 2 });

        // console.log(name, x, y, z);

        // box.position.x = x;
        // box.position.y = -y;
        // box.position.z = z;
        // box.parent = ReelsCreator.tn;

        // box.visibility = 0;

        if (reel.position.reelType === KumuReelType.StandardReel) {
          const highlight = new Explosion(
            `${FCU_TN.highlight}_${name}`,
            "highlight.json",
            new Vector3(x, y, HIGHLIGHT_OFFSET.z),
            new Vector3(Math.PI / 2, 0, 0),
          );

          await highlight.create();

          highlight.parent(highlightsTn);

          ReelsCreator.highlights[name] = highlight;
        }
      }
    }

    ReelsCreator.symbolClonesData = symbolClonesData;

    ReelsCreator.addEventListeners();
  }

  static async init(): Promise<void> {
    /*

    const rowsOffset = 4;
    const colsOffset = 3;

    const maxRows = arrayReelsType[0].length;
    const maxCols = arrayReelsType.length;

    for (let row = 0; row < maxRows; row++) {
      for (let col = 0; col < maxCols; col++) {
        if (planesArr[col][row] === 0) {
          continue;
        }

        const params: SymbolParamsInterface = {
          position: Vector3.Zero(),
          rotation: Vector3.Zero(),
          uvs: new Vector4(
            (row + 1) / maxRows,
            col / maxCols,
            row / maxRows,
            (col + 1) / maxCols
          ),
          parent: ReelsCreator.tn,
        };

        params.position.x = col * 2 - colsOffset;
        //params.position.y = 0.02;
        params.position.z = row * 2 - rowsOffset;

        // ReelSymbol
        new ReelSymbol(
          arrayReelsType[col][row],
          arrayReelsRow[col][row],
          arrayReelsCol[col][row],
          params
        );
      }
    }

    */
  }

  static addEventListeners(): void {
    const reelComponent = registry.getComponent(
      ReelsComponent,
    ) as ReelsComponent;
    const eventsService = registry.getService(EventsService);

    if (reelComponent) {
      eventsService.router.on(KumuEvent.onReelCascadedSymbolOut, (event) => {
        // console.log("KumuEvent.onReelCascadedSymbolOut");
        Symbol.symbols[event.uid].reset(undefined, event);
      });

      eventsService.router.on(KumuEvent.onReelEnsureSymbol, (event) => {
        // console.log("KumuEvent.onReelEnsureSymbol");
        Symbol.symbols[event.uid].reset(undefined, event);
      });

      // mobile performance hit
      eventsService.router.on(KumuEvent.onReelSpliceSymbol, (event) => {
        // console.log("KumuEvent.onReelSpliceSymbol");
        Symbol.symbols[event.uid].resetForced();
      });

      eventsService.router.on(ReelsComponentEvent.onSpinResponse, () => {
        // console.log("ReelsComponentEvent.onSpinResponse");
        Symbol.symbolsSpinning = false;
      });

      eventsService.router.on(ReelsComponentEvent.onSpinStarting, () => {
        // console.log("ReelsComponentEvent.onSpinStarting");
        Symbol.symbolsSpinning = true;
      });

      eventsService.router.on(
        ReelsComponentEvent.onSymbolPositionUpdate,
        (event) => {
          const { x, y, uid, symbolId, position } = event.data;

          Symbol.setPosition(uid, symbolId, x, y, position);
        },
      );

      eventsService.router.on(
        KumuEvent.onReelSymbolModuloFactorUpdate,
        (event) => {
          const name = getSymbolReelNameFromPosition(event.data.position);

          if (ShaderCreator.beltSpeedBlocks[name]) {
            ShaderCreator.beltSpeedBlocks[name].value =
              1 - event.data.moduloFactor;
          }
        },
      );
    }
  }
}
