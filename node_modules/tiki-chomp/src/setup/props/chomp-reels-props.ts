import { ChompSymbolNameMap } from '@game/setup/hacksaw/chomp-hs-symbol-map';
import {
  defaultReelsProps,
  IReelDirectionMutator,
  IReelsProps,
} from '@kumu/components/reels/reels-props';
import { AccellerateReelState } from '@kumu/components/reels/state/states/accellerate';
import { AnticipateReelState } from '@kumu/components/reels/state/states/anticipate';
import { DecellerateReelState } from '@kumu/components/reels/state/states/decellerate';
import { ErrorReelState } from '@kumu/components/reels/state/states/error';
import { IdleReelState } from '@kumu/components/reels/state/states/idle';
import { PullBackReelState } from '@kumu/components/reels/state/states/pull-back';
import { StopReelState } from '@kumu/components/reels/state/states/stop';
import { WaitForResponseReelState } from '@kumu/components/reels/state/states/wait-for-response';
import type { IStandardSymbolProps } from '@kumu/components/reels/symbol/symbol-props';
import { KumuSpinStates } from '@kumu/core-enums';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { deepMerge } from '@kumu/utils';

const createSymbolProps = (
  id: string,
  label: string,
  frame: string,
  reelStripWeight: number = 1,
): Partial<IStandardSymbolProps> => ({
  id,
  label,
  static: {
    atlas: 'static-symbols',
    frame,
    scale: { x: 0.25, y: 0.25 },
  },
  reelStripWeight,
});

const royalSymbols = {
  A: createSymbolProps(ChompSymbolNameMap.Ace, 'Ace', 'Ace', 50),
  K: createSymbolProps(ChompSymbolNameMap.King, 'King', 'King', 60),
  Q: createSymbolProps(ChompSymbolNameMap.Queen, 'Queen', 'Queen', 70),
};

const fruitSymbols = {
  '1': createSymbolProps(
    ChompSymbolNameMap.Passionfruit,
    'Passionfruit',
    'Passionfruit',
    20,
  ),
  '2': createSymbolProps(
    ChompSymbolNameMap.Dragonfruit,
    'Devil Fruit',
    'Dragonfruit',
    30,
  ),
  '4': createSymbolProps(
    ChompSymbolNameMap.Watermelon,
    'Watermelon',
    'Watermelon',
    60,
  ),
  '5': createSymbolProps(
    ChompSymbolNameMap.Pineapple,
    'Pineapple',
    'Pineapple',
    70,
  ),
};

const scatterSymbol = {
  S: createSymbolProps(ChompSymbolNameMap.Scatter, 'Scatter', 'Scatter', 3),
};

const boosterBeltOnlySymbols = {
  CH5: createSymbolProps(ChompSymbolNameMap.Chilli5, 'Chilli +5', 'Chillie5'),
  CH10: createSymbolProps(
    ChompSymbolNameMap.Chilli10,
    'Chilli +10',
    'Chillie10',
  ),
  CH25: createSymbolProps(
    ChompSymbolNameMap.Chilli25,
    'Chilli +25',
    'Chillie15',
  ),
  GA: createSymbolProps(
    ChompSymbolNameMap.GoldenApple,
    'Golden Apple',
    'golden-apple',
  ),
  RA: createSymbolProps(ChompSymbolNameMap.RemoveAce, 'Remove Ace', 'Ace'),
  RK: createSymbolProps(ChompSymbolNameMap.RemoveKing, 'Remove King', 'King'),
  RQ: createSymbolProps(
    ChompSymbolNameMap.RemoveQueen,
    'Remove Queen',
    'Queen',
  ),
  BH: createSymbolProps(
    ChompSymbolNameMap.BlackHole,
    'Black Hole',
    'black-hole',
  ),
  MW: createSymbolProps(
    ChompSymbolNameMap.MaxWinWheel,
    'Max Win Wheel',
    'max-win-wheel',
  ),
  BL: createSymbolProps(ChompSymbolNameMap.Blank, 'Blank', 'crate', 80),
};

const disabledFrameworkSymbols = {
  J: createSymbolProps('J', 'Jack', 'Ace', 0),
  '3': createSymbolProps('3', 'Guava', 'Passionfruit', 0),
  '6': createSymbolProps('6', 'Coconut', 'Coconut', 0),
  R: createSymbolProps('R', 'Retrigger', 'Scatter', 0),
};

const payingSymbols = {
  ...royalSymbols,
  ...fruitSymbols,
  ...scatterSymbol,
};

const boosterBeltSymbols = {
  ...boosterBeltOnlySymbols,
};

const standardSymbols = {
  ...payingSymbols,
  ...disabledFrameworkSymbols,
};

const SYMBOL_SIZE = 128;
const STANDARD_WINDOW_SIZE = 3;
const STANDARD_REEL_COUNT = 3;
const BELT_WINDOW_SIZE = 5;
const BELT_WINDOW_BLEED = 2;
/**
 * Cascade-out parks at `-windowBleed - 1 - i`. Five collects therefore
 * need window indices -3…-7. Those slots sit below `windowIndex` so each
 * recycled symbol has its own stop before cascade-in tweens it back.
 */
const BELT_CASCADE_PARK = 5;
const BELT_WINDOW_INDEX = BELT_WINDOW_BLEED + BELT_CASCADE_PARK;
const BELT_SLOT_COUNT =
  BELT_WINDOW_INDEX + BELT_WINDOW_SIZE + BELT_WINDOW_BLEED + BELT_CASCADE_PARK;
const BELT_DECELERATE_MOVE_BY = BELT_WINDOW_SIZE + BELT_WINDOW_BLEED + 0.1;
const STANDARD_VISIBLE_TOP = SYMBOL_SIZE;
const STANDARD_VISIBLE_HEIGHT = SYMBOL_SIZE * STANDARD_WINDOW_SIZE;
const STANDARD_REELS_X = SYMBOL_SIZE * 2;
const BOOSTER_BELT_GAP = SYMBOL_SIZE / 2;
const BOOSTER_BELT_REELS_X =
  STANDARD_REELS_X + SYMBOL_SIZE * STANDARD_REEL_COUNT + BOOSTER_BELT_GAP;
/** Keep window 0 at y 0 after the extra park slots below windowIndex. */
const BELT_SYMBOLS_ROOT_Y = -SYMBOL_SIZE * (BELT_WINDOW_INDEX + 1);

const down: IReelDirectionMutator = { x: 0, y: 1 };

export const chompReelsProps: DeepPartial<IReelsProps> = {
  boosterBeltReels: {
    label: 'Chomp-Booster-Belt-Reels',
    x: BOOSTER_BELT_REELS_X,
    y: 0,
    reelsDefault: {
      anticipationAllowed: false,
      windowSize: BELT_WINDOW_SIZE,
      windowBleed: BELT_WINDOW_BLEED,
      windowIndex: BELT_WINDOW_INDEX,
      // landingSymbolStartIndex: BELT_WINDOW_BLEED,
      // landingSymbolEndInde:x: BELT_WINDOW_BLEED + BELT_WINDOW_SIZE,
      hiddenIncomingSymbolCount: 1,
      symbols: boosterBeltSymbols,
      beltMutations: Array.from({ length: BELT_SLOT_COUNT }, () => down),
      symbolsRoot: {
        x: 0,
        y: BELT_SYMBOLS_ROOT_Y,
      },
      // debugMask: true,
      mask: [
        {
          x: 0,
          y: 0,
          width: SYMBOL_SIZE,
          height: SYMBOL_SIZE * BELT_WINDOW_SIZE,
          color: 0xff0000,
          alpha: 0.6,
        },
      ],
    },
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
              moveBy: BELT_DECELERATE_MOVE_BY,
              ease: 'power1.out',
            },
            skip: {
              delay: 0,
              duration: 0.1,
              moveBy: BELT_DECELERATE_MOVE_BY,
              ease: 'power1.out',
            },
            turbo: {
              delay: 0,
              duration: 0.1,
              moveBy: BELT_DECELERATE_MOVE_BY,
              ease: 'power1.out',
            },
            superTurbo: {
              delay: 0,
              duration: 0.1,
              moveBy: BELT_DECELERATE_MOVE_BY,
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
    },
  },
  standardReels: {
    label: 'Chomp-Standard-Reels',
    x: STANDARD_REELS_X,
    y: 0,
    defaultReelStops: [14, 12, 6],
    reelsDefault: {
      anticipationAllowed: false,
      windowSize: STANDARD_WINDOW_SIZE,
      mask: [
        {
          x: 0,
          y: STANDARD_VISIBLE_TOP,
          width: SYMBOL_SIZE,
          height: STANDARD_VISIBLE_HEIGHT,
          color: 0x00ff00,
          alpha: 0.6,
        },
      ],
    },
    reels: Array.from({ length: STANDARD_REEL_COUNT }, (_, index) => ({
      index,
      label: `StandardReel-${index + 1}`,
      x: SYMBOL_SIZE * index,
    })),
  },
};

export const gameReelsProps: IReelsProps = deepMerge(
  {},
  defaultReelsProps,
  chompReelsProps,
) as IReelsProps;

// ReelsComponent deepMerges kumu defaults again. Those defaults include Jack
// (frame "Jack", missing from the atlas). Replace the belt catalog so merge
// cannot put paying symbols back on the BoosterBelt.
defaultReelsProps.boosterBeltReels.reelsDefault.symbols = boosterBeltSymbols;

gameReelsProps.boosterBeltReels.reelsDefault.symbols = boosterBeltSymbols;
gameReelsProps.standardReels.reelsDefault.symbols = standardSymbols;
gameReelsProps.boosterBeltReels.reels =
  gameReelsProps.boosterBeltReels.reels?.map((reel) => ({
    ...reel,
    symbols: boosterBeltSymbols,
  }));
gameReelsProps.standardReels.reels = gameReelsProps.standardReels.reels?.map(
  (reel) => ({
    ...reel,
    symbols: standardSymbols,
  }),
);
