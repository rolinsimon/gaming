import { ColorSource } from 'pixi.js';

import type { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { BoosterBeltReel } from '@kumu/components/reels/reels/booster-belt/booster-belt-reel';
import { StandardReel } from '@kumu/components/reels/reels/standard/standard-reel';
import { ISpinStatesProps } from '@kumu/components/reels/state/spin-machine-props';
import { AccellerateReelState } from '@kumu/components/reels/state/states/accellerate';
import { AnticipateReelState } from '@kumu/components/reels/state/states/anticipate';
import { DecellerateReelState } from '@kumu/components/reels/state/states/decellerate';
import { ErrorReelState } from '@kumu/components/reels/state/states/error';
import { IdleReelState } from '@kumu/components/reels/state/states/idle';
import { PullBackReelState } from '@kumu/components/reels/state/states/pull-back';
import { StopReelState } from '@kumu/components/reels/state/states/stop';
import { WaitForResponseReelState } from '@kumu/components/reels/state/states/wait-for-response';
import type { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';
import { StandardSymbol as StandardSymbolClass } from '@kumu/components/reels/symbol/standard-symbol';
import {
  IStandardSymbolProps,
} from '@kumu/components/reels/symbol/symbol-props';
import { AlohaCanvas, KumuReels, KumuSpinStates } from '@kumu/core-enums';
import type { ClassType } from '@kumu/global/types/class-type';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { CoreLayer } from '@kumu/services/layer/layer-service';
import {
  defaultResponsiveLayout,
  ResponsiveLayout,
} from '@kumu/global/responsive-layout';

export interface IReelDirectionMutator {
  x: number;
  y: number;
}

export enum ReelDirection {
  UP = 'UP',
  DOWN = 'DOWN',
}

export interface IBaseReelMaskProps {
  x: number;
  y: number;
  width: number;
  height: number;
  color?: ColorSource;
  alpha?: number;
}

export enum KumuReelType {
  BoosterBeltReel = KumuReels.BOOSTER_BELT,
  StandardReel = KumuReels.STANDARD,
}

export interface IBaseReelProps {
  type: KumuReelType;
  index: number;
  label: string;
  reelClass: ClassType<BaseReel>;
  x: number;
  y: number;
  windowSize: number;
  windowBleed: number;
  windowIndex: number;
  hiddenIncomingSymbolCount: number;
  anticipationAllowed?: boolean;
  symbolClass: ClassType<StandardSymbol>;
  symbolsRoot: {
    x: number;
    y: number;
  };
  symbolsStagger: {
    x: number;
    y: number;
  };
  symbolsDefault: IStandardSymbolProps;
  symbols: {
    [key: string]: Partial<IStandardSymbolProps>;
  };
  debugMask?: boolean;
  mask: IBaseReelMaskProps[];
}

export interface IStandardReelProps extends IBaseReelProps {
  // ..
}

export interface IBoosterBeltReelProps extends IBaseReelProps {
  beltMutations: IReelDirectionMutator[];
}

export interface IBaseReelsProps {
  label: string;
  defaultReelSetKey: string;
  defaultReelStops: number[];
  layerName: keyof typeof CoreLayer;
  x: number;
  y: number;
  reelsDefault: IBoosterBeltReelProps | IStandardReelProps;
  reels?:
    DeepPartial<IBoosterBeltReelProps>[] | DeepPartial<IStandardReelProps>[];
  spinStates?: ISpinStatesProps;
}

export interface IBoosterBeltReelsProps extends IBaseReelsProps {
  reelsDefault: IBoosterBeltReelProps;
  reels?: DeepPartial<IBoosterBeltReelProps>[];
}

export interface IStandardReelsProps extends IBaseReelsProps {
  reelsDefault: IStandardReelProps;
  reels?: DeepPartial<IStandardReelProps>[];
}

export interface IReelLayoutPoint {
  x: number;
  y: number;
}

export interface IReelsProps {
  canvasId: AlohaCanvas;
  layerName: keyof typeof CoreLayer;
  layout?: ResponsiveLayout;
  standardReels: IStandardReelsProps;
  boosterBeltReels: IBoosterBeltReelsProps;
}

export interface IBabylonProps {
  reels: IBabylonReelsProps[];
  symbols: IBabylonSymbolProps[];
}

export interface IBabylonPosition {
  reelType: KumuReelType;
  reelIndex: number;
  symbolIndex: number;
}

export interface IBabylonReelsProps {
  position: IBabylonPosition;
  x: number;
  y: number;
}

export interface IBabylonSymbolProps {
  id: string;
  label: string;
  assetName: string;
  reels: KumuReelType[];
}

export const defaultReelsProps: IReelsProps = {
  canvasId: AlohaCanvas.canvasGame,
  layerName: CoreLayer.REELS,
  layout: defaultResponsiveLayout,
  boosterBeltReels: {
    label: 'Booster-Belt-Reels',
    defaultReelSetKey: 'default',
    defaultReelStops: [0],
    layerName: CoreLayer.BELT,
    x: 0,
    y: 0,
    reelsDefault: {
      type: KumuReelType.BoosterBeltReel,
      index: 0,
      label: KumuReels.BOOSTER_BELT,
      reelClass: BoosterBeltReel,
      x: 0,
      y: 0,
      windowSize: 3,
      windowBleed: 11,
      windowIndex: 11,
      hiddenIncomingSymbolCount: 1,
      anticipationAllowed: false,
      symbolClass: StandardSymbolClass,
      beltMutations: [
        /* i0  */ { x: -1, y: 0 }, // w-11 windowBleed
        /* i1  */ { x: -1, y: 0 }, // w-10 windowBleed
        /* i2  */ { x: -1, y: 0 }, // w-9 windowBleed
        /* i3   */ { x: -1, y: 0 }, // w-8 windowBleed
        /* i4   */ { x: -1, y: 0 }, // w-7 windowBleed
        /* i5   */ { x: -1, y: 0 }, // w-6 windowBleed
        /* i6   */ { x: -1, y: 0 }, // w-5 windowBleed
        /* i7   */ { x: -1, y: 0 }, // w-4 windowBleed
        /* i8   */ { x: -1, y: 0 }, // w-3 windowBleed
        /* i9   */ { x: -1, y: 0 }, // w-2 windowBleed
        /* i10  */ { x: -1, y: 0 }, // w-1 windowBleed
        /* i11  */ { x: 0, y: 1 }, // w0
        /* i12  */ { x: 0, y: 1 }, // w1
        /* i13  */ { x: 0, y: 1 }, // w2
        /* i14  */ { x: 0, y: 1 }, // w3 windowBleed
        /* i15  */ { x: 0, y: 1 }, // w4 windowBleed
        /* i16  */ { x: 1, y: 0 }, // w5 windowBleed
        /* i17  */ { x: 1, y: 0 }, // w6 windowBleed
        /* i18  */ { x: 1, y: 0 }, // w7 windowBleed
        /* i19  */ { x: 1, y: 0 }, // w8 windowBleed
        /* i20  */ { x: 1, y: 0 }, // w9 windowBleed
        /* i21  */ { x: 1, y: 0 }, // w10 windowBleed
        /* i22  */ { x: 1, y: 0 }, // w11 windowBleed
        /* i23  */ { x: 1, y: 0 }, // w12 windowBleed
        /* i24  */ { x: 1, y: 0 }, // w13 windowBleed
      ],
      symbolsRoot: {
        x: 128 * 11,
        y: 0,
      },
      symbolsStagger: {
        x: 128,
        y: 128,
      },
      symbolsDefault: {
        label: 'Default',
        id: 'A',
        static: {
          atlas: 'static-symbols',
          frame: 'Ace',
          scale: {
            x: 0.42,
            y: 0.42,
          },
          offset: {
            x: 64,
            y: 64,
          },
        },
        behaviours: {},
      },
      symbols: {},
      // debugMask: true,
      mask: [
        {
          x: 0,
          y: 0,
          width: 128 * 6,
          height: 128,
          color: 0xff0000,
          alpha: 0.6,
        },
        {
          x: 0,
          y: 128,
          width: 128,
          height: 128 * 3,
          color: 0xff0000,
          alpha: 0.6,
        },
      ],
    },
    reels: [{}],
    spinStates: {
      statesDefault: [
        {
          name: KumuSpinStates.IDLE,
          stateClass: IdleReelState,
          end: true,
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.PULLBACK,
          },
        },
        {
          name: KumuSpinStates.PULLBACK,
          stateClass: PullBackReelState,
          animProps: {
            default: {
              moveBy: -0.1,
              duration: 0.2,
              ease: 'power4.out',
            },
            turbo: {
              moveBy: -0.1,
              duration: 0.2,
              ease: 'power4.out',
            },
            superTurbo: {
              moveBy: -0.1,
              duration: 0.0,
              ease: 'none',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.ACCELLERATE,
          },
        },
        {
          name: KumuSpinStates.ACCELLERATE,
          stateClass: AccellerateReelState,
          animProps: {
            default: {
              from: 0,
              to: 30,
              duration: 0.2,
              ease: 'power4.in',
            },
            turbo: {
              from: 0,
              to: 30,
              duration: 0.1,
              ease: 'power4.in',
            },
            superTurbo: {
              from: 0,
              to: 30,
              duration: 0.1,
              ease: 'none',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.WAIT_FOR_RESPONSE,
          },
        },
        {
          name: KumuSpinStates.WAIT_FOR_RESPONSE,
          stateClass: WaitForResponseReelState,
          animProps: {
            default: {
              duration: 0.1,
            },
            skip: {
              duration: 0.1,
            },
            turbo: {
              duration: 0.1,
            },
            superTurbo: {
              duration: 0.1,
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.DECELLERATE,
            onAlternate: KumuSpinStates.ANTICIPATE,
          },
        },
        {
          name: KumuSpinStates.ANTICIPATE,
          stateClass: AnticipateReelState,
          animProps: {
            default: {
              delay: 0,
              duration: 5,
              moveBy: 30,
              ease: 'power2.out',
            },
            skip: {
              delay: 0,
              duration: 2,
              moveBy: 30,
              ease: 'power2.out',
            },
            turbo: {
              delay: 0,
              duration: 2,
              moveBy: 30,
              ease: 'power2.out',
            },
            superTurbo: {
              delay: 0,
              duration: 1,
              moveBy: 30,
              ease: 'power2.out',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.STOP,
          },
        },
        {
          name: KumuSpinStates.DECELLERATE,
          stateClass: DecellerateReelState,
          animProps: {
            default: {
              delay: 0,
              duration: 0.4,
              moveBy: 14.1,
              ease: 'power1.out',
            },
            skip: {
              delay: 0,
              duration: 0.1,
              moveBy: 14.1,
              ease: 'power1.out',
            },
            turbo: {
              delay: 0,
              duration: 0.1,
              moveBy: 14.1,
              ease: 'power1.out',
            },
            superTurbo: {
              delay: 0,
              duration: 0.1,
              moveBy: 14.1,
              ease: 'power1.out',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.STOP,
          },
        },
        {
          name: KumuSpinStates.STOP,
          stateClass: StopReelState,
          animProps: {
            default: {
              duration: 0.2,
              moveBy: -0.1,
              ease: 'back.out',
            },
            turbo: {
              duration: 0.1,
              moveBy: -0.1,
              ease: 'back.out',
            },
            superTurbo: {
              duration: 0.1,
              moveBy: -0.1,
              ease: 'back.out',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.IDLE,
          },
        },
        {
          name: KumuSpinStates.ERROR,
          stateClass: ErrorReelState,
        },
      ],
      states: [[]],
    },
  },
  standardReels: {
    label: 'Standard-Reels',
    defaultReelSetKey: 'default',
    defaultReelStops: [14, 12, 6, 3],
    layerName: CoreLayer.REELS,
    x: 128,
    y: 128,
    reelsDefault: {
      type: KumuReelType.StandardReel,
      index: 0,
      label: KumuReels.STANDARD,
      reelClass: StandardReel,
      x: 0,
      y: 0,
      windowSize: 3,
      windowBleed: 2,
      windowIndex: 2,
      hiddenIncomingSymbolCount: 1,
      anticipationAllowed: true,
      symbolClass: StandardSymbolClass,
      symbolsRoot: {
        x: 0,
        y: 128,
      },
      symbolsStagger: {
        x: 128,
        y: 128,
      },
      symbolsDefault: {
        label: 'Default',
        id: 'A',
        static: {
          atlas: 'static-symbols',
          frame: 'Ace',
          scale: {
            x: 0.42,
            y: 0.42,
          },
          offset: {
            x: 64,
            y: 64,
          },
        },
        behaviours: {},
      },
      symbols: {},
      // debugMask: true,
      mask: [
        {
          x: 0,
          y: 0,
          width: 128,
          height: 128 * 4,
          color: 0x00ff00,
          alpha: 0.6,
        },
      ],
    },
    reels: [
      {
        index: 0,
        label: 'StandardReel-1',
      },
      {
        index: 1,
        label: 'StandardReel-2',
        x: 128,
      },
      {
        index: 2,
        label: 'StandardReel-3',
        x: 128 * 2,
      },
      {
        index: 3,
        label: 'StandardReel-4',
        x: 128 * 3,
      },
    ],
    spinStates: {
      statesDefault: [
        {
          name: KumuSpinStates.IDLE,
          stateClass: IdleReelState,
          end: true,
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.PULLBACK,
          },
        },
        {
          name: KumuSpinStates.PULLBACK,
          stateClass: PullBackReelState,
          animProps: {
            default: {
              moveBy: -0.1,
              duration: 0.2,
              ease: 'power4.out',
            },
            turbo: {
              moveBy: -0.1,
              duration: 0.2,
              ease: 'power4.out',
            },
            superTurbo: {
              moveBy: -0.1,
              duration: 0.0,
              ease: 'none',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.ACCELLERATE,
          },
        },
        {
          name: KumuSpinStates.ACCELLERATE,
          stateClass: AccellerateReelState,
          animProps: {
            default: {
              from: 0,
              to: 30,
              duration: 0.2,
              ease: 'power4.in',
            },
            turbo: {
              from: 0,
              to: 30,
              duration: 0.1,
              ease: 'power4.in',
            },
            superTurbo: {
              from: 0,
              to: 30,
              duration: 0.1,
              ease: 'none',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.WAIT_FOR_RESPONSE,
          },
        },
        {
          name: KumuSpinStates.WAIT_FOR_RESPONSE,
          stateClass: WaitForResponseReelState,
          animProps: {
            default: {
              duration: 0.3,
            },
            skip: {
              duration: 0.3,
            },
            turbo: {
              duration: 0.2,
            },
            superTurbo: {
              duration: 0.1,
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.DECELLERATE,
            onAlternate: KumuSpinStates.ANTICIPATE,
          },
        },
        {
          name: KumuSpinStates.ANTICIPATE,
          stateClass: AnticipateReelState,
          animProps: {
            default: {
              delay: 0,
              duration: 5,
              moveBy: 30,
              ease: 'power2.out',
            },
            skip: {
              delay: 0,
              duration: 2,
              moveBy: 30,
              ease: 'power2.out',
            },
            turbo: {
              delay: 0,
              duration: 2,
              moveBy: 30,
              ease: 'power2.out',
            },
            superTurbo: {
              delay: 0,
              duration: 1,
              moveBy: 30,
              ease: 'power2.out',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.STOP,
          },
        },
        {
          name: KumuSpinStates.DECELLERATE,
          stateClass: DecellerateReelState,
          animProps: {
            default: {
              delay: 0,
              duration: 0.15,
              moveBy: 5.1,
              ease: 'power1.out',
            },
            skip: {
              delay: 0,
              duration: 0.1,
              moveBy: 5.1,
              ease: 'power1.out',
            },
            turbo: {
              delay: 0,
              duration: 0.1,
              moveBy: 5.1,
              ease: 'power1.out',
            },
            superTurbo: {
              delay: 0,
              duration: 0.1,
              moveBy: 5.1,
              ease: 'power1.out',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.STOP,
          },
        },
        {
          name: KumuSpinStates.STOP,
          stateClass: StopReelState,
          animProps: {
            default: {
              duration: 0.2,
              moveBy: -0.1,
              ease: 'back.out',
            },
            turbo: {
              duration: 0.1,
              moveBy: -0.1,
              ease: 'back.out',
            },
            superTurbo: {
              duration: 0.1,
              moveBy: -0.1,
              ease: 'back.out',
            },
          },
          transitions: {
            onError: KumuSpinStates.ERROR,
            onComplete: KumuSpinStates.IDLE,
          },
        },
        {
          name: KumuSpinStates.ERROR,
          stateClass: ErrorReelState,
        },
      ],
      states: [
        [
          {
            //KumuSpinStates.IDLE
          },
          {
            //name: KumuSpinStates.PULLBACK
            animProps: {
              default: { delay: 0.0 },
            },
          },
          {
            // KumuSpinStates.ACCELLERATE
          },
          {
            // KumuSpinStates.WAIT_FOR_RESPONSE
            animProps: {
              default: { duration: 0.3 },
            },
          },
          {
            //KumuSpinStates.ANTICIPATE
          },
          {
            //KumuSpinStates.DECELLERATE
            animProps: {
              default: { delay: 0.1 },
            },
          },
        ],
        [
          {},
          {
            animProps: {
              default: { delay: 0.1 },
            },
          },
          {},
          {
            animProps: {
              default: { duration: 0.4 },
            },
          },
          {},
          {
            animProps: {
              default: { delay: 0.15 },
            },
          },
        ],
        [
          {},
          {
            animProps: {
              default: { delay: 0.2 },
            },
          },
          {},
          {
            animProps: {
              default: { duration: 0.5 },
            },
          },
          {},
          {
            animProps: {
              default: { delay: 0.2 },
            },
          },
        ],
        [
          {},
          {
            animProps: {
              default: { delay: 0.3 },
            },
          },
          {},
          {
            spinStarted: true,
            animProps: {
              default: { duration: 0.6 },
            },
          },
          {},
          {
            animProps: {
              default: { delay: 0.25 },
            },
          },
        ],
      ],
    },
  },
};
