import { ChompCascadeReelsState } from '@game/states/chomp-cascade-reels-state';
import { ChompFreeSpinsEndState } from '@game/states/chomp-free-spins-end-state';
import { ChompIdleState } from '@game/states/chomp-idle-state';
import { ChompInitState } from '@game/states/chomp-init-state';
import { ChompShowMaxWinState } from '@game/states/chomp-show-max-win-state';
import { ChompShowWaysWinsState } from '@game/states/chomp-show-ways-wins-state';
import { ChompShowWheelState } from '@game/states/chomp-show-wheel-state';
import { ChompShowWinCeremonyState } from '@game/states/chomp-show-win-ceremony-state';
import { ChompHacksawInitState } from '@game/states/hacksaw/chomp-hacksaw-init-state';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuStates } from '@kumu/core-enums';
import {
  ICascadeReelsStateProps,
  IShowWinsStateProps,
  IStartSpinStateProps,
  IStateProps,
  ISuperStateProps,
} from '@kumu/services/services-interfaces';
import { BuyBonusState } from '@kumu/services/state/states/buy-bonus';
import { ErrorState } from '@kumu/services/state/states/error';
import { FreeSpinsIntroState } from '@kumu/services/state/states/free-spins-intro';
import { HasMoreSpinsState } from '@kumu/services/state/states/has-more-spins';
import { HasWinsState } from '@kumu/services/state/states/has-wins';
import { IntroState } from '@kumu/services/state/states/intro';
import { IsFreeSpinsAwardedState } from '@kumu/services/state/states/is-free-spins-awarded';
import { IsFreeSpinsEndState } from '@kumu/services/state/states/is-free-spins-end';
import { IsGambleState } from '@kumu/services/state/states/is-gamble';
import { IsMaxWinState } from '@kumu/services/state/states/is-max-win';
import { IsNextFreeSpinState } from '@kumu/services/state/states/is-next-free-spin';
import { IsWheelState } from '@kumu/services/state/states/is-wheel';
import { MaxWinFreeSpinsExitState } from '@kumu/services/state/states/max-win-free-spins-exit';
import { ShowGambleState } from '@kumu/services/state/states/show-gamble';
import { SpinningState } from '@kumu/services/state/states/spinning';
import { StartSpinState } from '@kumu/services/state/states/start-spin';
import { SuperState } from '@kumu/services/state/super-state';
import { SuperHandleMaxWinState } from '@kumu/services/state/super-states/super-handle-max-win';
import { ChompFreeSpinsAwardState } from './chomp-fs-award-state';

export enum ChompStates {
  SUPER_FREE_SPINS_END = 'Super_ChompFreeSpinsEndState',
  CHOMP_INIT = 'ChompInitState',
}

const activationStation = {
  reelType: KumuReelType.BoosterBeltReel,
  reelIndex: 0,
  symbolIndex: 2,
};

export const chompStates: (IStateProps | ISuperStateProps)[] = [
  {
    name: ChompStates.CHOMP_INIT,
    stateClass: __KMS__ ? ChompInitState : ChompHacksawInitState,
    transitions: {
      onComplete: KumuStates.INTRO,
      onSkip: KumuStates.IDLE,
    },
  },
  {
    name: KumuStates.INTRO,
    stateClass: IntroState,
    transitions: {
      onComplete: KumuStates.IDLE,
    },
  },
  {
    name: KumuStates.ERROR,
    stateClass: ErrorState,
    transitions: {},
  },
  {
    name: KumuStates.IDLE,
    stateClass: ChompIdleState,
    end: true,
    transitions: {
      onComplete: KumuStates.START_SPINS,
      onSkip: KumuStates.BUY_BONUS,
    },
  },
  {
    name: KumuStates.BUY_BONUS,
    stateClass: BuyBonusState,
    transitions: {
      onComplete: KumuStates.START_BONUS_BUY_SPINS,
    },
  },
  {
    name: KumuStates.START_SPINS,
    stateClass: StartSpinState,
    transitions: {
      onComplete: KumuStates.SPINNING,
      onError: KumuStates.ERROR,
    },
  } as unknown as IStartSpinStateProps,
  {
    name: KumuStates.START_BONUS_BUY_SPINS,
    stateClass: StartSpinState,
    bonusBuy: true,
    transitions: {
      onComplete: KumuStates.SPINNING,
      onError: KumuStates.ERROR,
    },
  } as unknown as IStartSpinStateProps,
  {
    name: KumuStates.START_FREE_SPINS,
    stateClass: StartSpinState,
    freeSpin: true,
    transitions: {
      onComplete: KumuStates.SPINNING,
      onError: KumuStates.ERROR,
    },
  } as unknown as IStartSpinStateProps,
  {
    name: KumuStates.SPINNING,
    stateClass: SpinningState,
    transitions: {
      onComplete: KumuStates.HAS_WINS,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.HAS_WINS,
    stateClass: HasWinsState,
    transitions: {
      onComplete: KumuStates.SHOW_WINS,
      onAlternate: KumuStates.HAS_MORE_SPINS,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.IS_FREE_SPINS_AWARDED,
    stateClass: IsFreeSpinsAwardedState,
    transitions: {
      onComplete: KumuStates.FREE_SPINS_AWARD,
      onAlternate: KumuStates.HAS_MORE_SPINS,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.FREE_SPINS_AWARD,
    stateClass: ChompFreeSpinsAwardState,
    transitions: {
      onComplete: KumuStates.FREE_SPINS_INTRO,
      onAlternate: KumuStates.HAS_MORE_SPINS,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.SHOW_WINS,
    stateClass: ChompShowWaysWinsState,
    bonusSymbolPositions: [activationStation],
    animProps: {
      default: { duration: 0.15 },
      skip: { duration: 0.1 },
      turbo: { duration: 0.1 },
      superTurbo: { duration: 0.08 },
    },
    transitions: {
      onComplete: KumuStates.IS_WHEEL,
      onError: KumuStates.ERROR,
    },
  } as unknown as IShowWinsStateProps,
  {
    name: KumuStates.IS_WHEEL,
    stateClass: IsWheelState,
    transitions: {
      onComplete: KumuStates.SHOW_WHEEL,
      onAlternate: KumuStates.IS_MAX_WIN,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.SHOW_WHEEL,
    stateClass: ChompShowWheelState,
    transitions: {
      onComplete: KumuStates.IS_MAX_WIN,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.FREE_SPINS_INTRO,
    stateClass: FreeSpinsIntroState,
    transitions: {
      onComplete: KumuStates.HAS_MORE_SPINS,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.IS_MAX_WIN,
    stateClass: IsMaxWinState,
    transitions: {
      onComplete: KumuStates.SUPER_HANDLE_MAX_WIN,
      onAlternate: KumuStates.IS_FREE_SPINS_AWARDED,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.SUPER_HANDLE_MAX_WIN,
    stateClass: SuperHandleMaxWinState,
    sequential: true,
    children: [
      {
        name: KumuStates.MAX_WIN_FREE_SPINS_EXIT,
        stateClass: MaxWinFreeSpinsExitState,
      },
      {
        name: KumuStates.SHOW_WIN_CEREMONY,
        stateClass: ChompShowWinCeremonyState,
      },
      {
        name: KumuStates.SHOW_MAX_WIN,
        stateClass: ChompShowMaxWinState,
      },
    ],
    transitions: {
      onComplete: KumuStates.IS_FREE_SPINS_AWARDED,
    },
  } as unknown as ISuperStateProps,
  {
    name: KumuStates.HAS_MORE_SPINS,
    stateClass: HasMoreSpinsState,
    transitions: {
      onComplete: KumuStates.IS_NEXT_FREE_SPIN,
      onAlternate: KumuStates.IS_GAMBLE, //KumuStates.IS_FREE_SPINS_END,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.IS_FREE_SPINS_END,
    stateClass: IsFreeSpinsEndState,
    transitions: {
      onComplete: ChompStates.SUPER_FREE_SPINS_END,
      onAlternate: KumuStates.SHOW_WIN_CEREMONY,
    },
  },
  {
    name: KumuStates.IS_GAMBLE,
    stateClass: IsGambleState,
    transitions: {
      onComplete: KumuStates.SHOW_GAMBLE,
      onAlternate: KumuStates.IS_FREE_SPINS_END, //KumuStates.IDLE,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: KumuStates.SHOW_GAMBLE,
    stateClass: ShowGambleState,
    transitions: {
      onComplete: KumuStates.IS_FREE_SPINS_END, //KumuStates.IDLE,
      onError: KumuStates.ERROR,
    },
  },
  {
    name: ChompStates.SUPER_FREE_SPINS_END,
    stateClass: SuperState,
    sequential: true,
    children: [
      {
        name: KumuStates.SHOW_WIN_CEREMONY,
        stateClass: ChompShowWinCeremonyState,
      },
      {
        name: KumuStates.FREE_SPINS_END,
        stateClass: ChompFreeSpinsEndState,
      },
    ],
    transitions: {
      onComplete: KumuStates.IDLE, //KumuStates.IS_GAMBLE,
    },
  } as unknown as ISuperStateProps,
  {
    name: KumuStates.SHOW_WIN_CEREMONY,
    stateClass: ChompShowWinCeremonyState,
    transitions: {
      onComplete: KumuStates.IDLE,
      onAlternate: KumuStates.START_SPINS,
    },
  },
  {
    name: KumuStates.IS_NEXT_FREE_SPIN,
    stateClass: IsNextFreeSpinState,
    transitions: {
      onComplete: KumuStates.START_FREE_SPINS,
      onAlternate: KumuStates.CASCADE_REELS,
    },
  },
  {
    name: KumuStates.CASCADE_REELS,
    stateClass: ChompCascadeReelsState,
    transitions: {
      onComplete: KumuStates.HAS_WINS,
      onError: KumuStates.ERROR,
    },
    animProps: {
      default: {
        duration: 0.25,
      },
      skip: {
        duration: 0.15,
      },
      turbo: {
        duration: 0.15,
      },
      superTurbo: {
        duration: 0.1,
      },
    },
  } as unknown as ICascadeReelsStateProps,
];
