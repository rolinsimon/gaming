import { ChompStates } from '@game/states/states';
import { FadeAction } from '@kumu/components/audio-track/actions/fade-action';
import { PlayMusicAction } from '@kumu/components/audio-track/actions/play-music-action';
import { PlaySfxAction } from '@kumu/components/audio-track/actions/play-sfx-action';
import { StopAction } from '@kumu/components/audio-track/actions/stop-action';
import { IAudioTrackData } from '@kumu/components/audio-track/audio-track-interfaces';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSpinStates, KumuStates } from '@kumu/core-enums';
import {
  AudioEvent,
  BaseReelEvent,
  KumuAudioVolume,
  SpinReelStatesEvent,
  StateServiceEvent,
  WinCeremonyEvent,
} from '@kumu/services/services-enums';
import { TikiMusics, TikiSFX } from './chomp-audio-enums';

export const audioTrackMap: Map<string, IAudioTrackData[]> = new Map([
  [
    TikiMusics.BIG_WIN as string,
    [
      {
        actionClass: PlayMusicAction,
        eventName: WinCeremonyEvent.onWinCeremonyStart,
        singleton: true,
        soundNotPlaying: 'sfx_atmosphere_bonus_game',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: WinCeremonyEvent.onWinCeremonyComplete,
      },
    ],
  ],
  [
    TikiMusics.BIG_WIN_STING as string,
    [
      {
        actionClass: PlayMusicAction,
        eventName: WinCeremonyEvent.onWinCeremonyComplete,
        singleton: true,
        soundNotPlaying: 'sfx_atmosphere_bonus_game',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiMusics.BW_BONUS as string,
    [
      {
        actionClass: PlayMusicAction,
        eventName: WinCeremonyEvent.onWinCeremonyStart,
        singleton: true,
        soundNotPlaying: 'sfx_atmosphere_main_game',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: WinCeremonyEvent.onWinCeremonyComplete,
      },
    ],
  ],
  [
    TikiMusics.BW_BONUS_STING as string,
    [
      {
        actionClass: PlayMusicAction,
        eventName: WinCeremonyEvent.onWinCeremonyComplete,
        singleton: true,
        soundNotPlaying: 'sfx_atmosphere_main_game',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiMusics.BONUS as string,
    [
      {
        actionClass: PlayMusicAction,
        eventName: StateServiceEvent.onEnterState,
        singleton: true,
        stateConditionName: KumuStates.FREE_SPINS_AWARD,
        props: { delay: 14.769, volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: FadeAction,
        eventName: WinCeremonyEvent.onWinCeremonyStart,
        props: { volumeTo: KumuAudioVolume.SILENT, duration: 0 },
      },
      {
        actionClass: FadeAction,
        eventName: WinCeremonyEvent.onWinCeremonyComplete,
        soundNotPlaying: 'sfx_atmosphere_main_game',
        props: { volumeTo: KumuAudioVolume.STANDARD, duration: 0 },
      },
      {
        actionClass: FadeAction,
        eventName: StateServiceEvent.onExitState,
        stateConditionName: 'Super_ChompFreeSpinsEndState',
        props: { volumeTo: KumuAudioVolume.SILENT, duration: 1 },
      },
      {
        actionClass: StopAction,
        eventName: StateServiceEvent.onExitState,
        stateConditionName: 'Super_ChompFreeSpinsEndState',
        props: { delay: 1 },
      },
    ],
  ],
  [
    TikiMusics.BONUS_INTRO as string,
    [
      {
        actionClass: PlayMusicAction,
        eventName: StateServiceEvent.onEnterState,
        singleton: true,
        stateConditionName: KumuStates.FREE_SPINS_AWARD,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiMusics.MAIN_GAME as string,
    [
      {
        actionClass: PlayMusicAction,
        eventName: StateServiceEvent.onExitState,
        stateConditionName: ChompStates.CHOMP_INIT,
        singleton: true,
        props: { volumeTo: KumuAudioVolume.SILENT },
      },
      {
        actionClass: FadeAction,
        eventName: StateServiceEvent.onEnterState,
        stateConditionName: KumuStates.IDLE,
        props: { volumeTo: KumuAudioVolume.STANDARD, duration: 2 },
      },
      {
        actionClass: FadeAction,
        eventName: WinCeremonyEvent.onWinCeremonyStart,
        props: { volumeTo: KumuAudioVolume.SILENT, duration: 1 },
      },
      {
        actionClass: FadeAction,
        eventName: StateServiceEvent.onEnterState,
        stateConditionName: KumuStates.FREE_SPINS_AWARD,
        props: { volumeTo: KumuAudioVolume.SILENT, duration: 2 },
      },
    ],
  ],
  [
    TikiMusics.INTRO as string,
    [
      {
        actionClass: PlayMusicAction,
        eventName: StateServiceEvent.onEnterState,
        stateConditionName: KumuStates.INTRO,
        singleton: true,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: StateServiceEvent.onExitState,
        stateConditionName: KumuStates.INTRO,
      },
    ],
  ],
  [
    TikiSFX.ANTICIPATION as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'startWheel',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'stopWheel',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'startGambleSpin',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'stopGambleWin',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'stopGambleLose',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.ATMOS_BONUS as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: StateServiceEvent.onExitState,
        singleton: true,
        stateConditionName: KumuStates.FREE_SPINS_AWARD,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: StateServiceEvent.onExitState,
        stateConditionName: 'Super_ChompFreeSpinsEndState',
      },
    ],
  ],
  [
    TikiSFX.ATMOS_MAIN as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: StateServiceEvent.onExitState,
        stateConditionName: ChompStates.CHOMP_INIT,
        singleton: true,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: PlaySfxAction,
        eventName: StateServiceEvent.onEnterState,
        stateConditionName: KumuStates.FREE_SPINS_END,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: StateServiceEvent.onExitState,
        stateConditionName: KumuStates.FREE_SPINS_AWARD,
      },
      {
        actionClass: PlaySfxAction,
        eventName: StateServiceEvent.onEnterState,
        stateConditionName: KumuStates.IDLE,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.BW_COIN_SHOWER as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: WinCeremonyEvent.onWinCeremonyStart,
        singleton: true,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: WinCeremonyEvent.onWinCeremonyComplete,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.GUAVA_HIGHLIGHT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlightSymbolEvent_3',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SPARKLER as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'symbolGoldenDustOn',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'symbolGoldenDustOff',
      },
    ],
  ],
  [
    TikiSFX.SPARKLER_EXTINGUISH as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'symbolGoldenDustOff',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.CHOMP_CHEW as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'chompChew',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.COCONUT_HIGHLIGHT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlightSymbolEvent_6',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.WIN_COIN_COUNTER as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: WinCeremonyEvent.onWinValueStart,
        singleton: true,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: WinCeremonyEvent.onWinValueComplete,
      },
    ],
  ],
  [
    TikiSFX.WIN_COIN_COUNTER_STOP as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: WinCeremonyEvent.onWinValueComplete,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.FS_POPUP_END as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'showFsBoardWinSummaryEvent',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.BONUS_SCENE_CHANGE as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'hideFsBoardWinSummaryEvent',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.FS_POPUP_START as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: StateServiceEvent.onEnterState,
        stateConditionName: KumuStates.FREE_SPINS_AWARD,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: PlaySfxAction,
        eventName: StateServiceEvent.onEnterState,
        stateConditionName: KumuStates.SHOW_GAMBLE,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: PlaySfxAction,
        eventName: StateServiceEvent.onEnterState,
        stateConditionName: KumuStates.SHOW_WHEEL,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.MULTIPLER_RISING as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'sceneApplyMultipliers',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.ROYALS_HIGHLIGHT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlight_A',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlight_K',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlight_Q',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.MACADEMIA_POWER_UP as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'goldenAppleScenario',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],

  [
    TikiSFX.SFX_WHEEL_SPIN as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'startWheel',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.JACKPOT_BELL as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'stopWheel',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.MONEY_BELT_SHUNT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: BaseReelEvent.onReelCascadeComplete,
        singleton: true,
        firstStringCondition: KumuReelType.BoosterBeltReel,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.MONEY_BELT_SPIN as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: SpinReelStatesEvent.onEnterState,
        singleton: true,
        spinStateConditionName: KumuSpinStates.ACCELLERATE,
        props: { delay: 0.15, volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: SpinReelStatesEvent.onEnterState,
        spinStateConditionName: KumuSpinStates.STOP,
      },
      {
        actionClass: PlaySfxAction,
        eventName: BaseReelEvent.onReelCascadeStarted,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
      {
        actionClass: StopAction,
        eventName: BaseReelEvent.onReelCascadeComplete,
      },
    ],
  ],
  [
    TikiSFX.ADDING_MULTIPLER as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'showMultiplier',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.PINEAPPLE_HIGHLIGHT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlight_5',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.DRAGONFRUIT_HIGHLIGHT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlight_2',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.PASSIONFRUIT_HIGHLIGHT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlight_1',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.REEL_LAND_STOP as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: SpinReelStatesEvent.onEnterState,
        spinStateConditionName: KumuSpinStates.STOP,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SCATTER_LAND_1 as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: BaseReelEvent.onReelSymbolLanding,
        symbolLandingCondition: {
          reelType: ['StandardReel'],
          reelIndex: [0],
          symbolId: ['S'],
          newSymbol: [true, false],
          wToIndex: [0, 1, 2],
          hasMoved: [true],
        },
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SCATTER_LAND_2 as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: BaseReelEvent.onReelSymbolLanding,
        symbolLandingCondition: {
          reelType: ['StandardReel'],
          reelIndex: [1],
          symbolId: ['S'],
          newSymbol: [true, false],
          wToIndex: [0, 1, 2],
          hasMoved: [true],
        },
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SCATTER_LAND_3 as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: BaseReelEvent.onReelSymbolLanding,
        symbolLandingCondition: {
          reelType: ['StandardReel'],
          reelIndex: [2],
          symbolId: ['S'],
          newSymbol: [true, false],
          wToIndex: [0, 1, 2],
          hasMoved: [true],
        },
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.UI_CLICK as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onButtonPressed,
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.CHOMP_SPIT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'chompSpit',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.BW_BIGWIN_TEXT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'bigWinLabelUpdateFirst',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.BW_OTHER_BIGWIN_TEXT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'bigWinLabelUpdate',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.EATING_CHILIS_SPICY as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'chilliScenario',
        props: { volumeTo: KumuAudioVolume.STANDARD, delay: 1 },
      },
    ],
  ],
  [
    TikiSFX.WATERMELON_HIGHLIGHT as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'highlight_4',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_TREBUCHET as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'catapultScenario',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.MASK_MMMM as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'ChompOpen',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_MASK_JAW_CLAP as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'ChokingEnd',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_MASK_LAUGH as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'Choking',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_MASK_CHILLY_FIRE as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'chilliStart',
        props: { volumeTo: KumuAudioVolume.MAX },
      },
    ],
  ],
  [
    TikiSFX.SFX_MASK_ANGRY as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'Angry',
        props: { volumeTo: KumuAudioVolume.MAX },
      },
    ],
  ],
  [
    TikiSFX.SFX_MASK_HAPPY_LAUGH as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'Happy',
        props: { volumeTo: KumuAudioVolume.MAX },
      },
    ],
  ],
  [
    TikiSFX.SFX_MASK_WINK as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'WinkLeft',
        props: { volumeTo: KumuAudioVolume.POURCENT_10, delay: 0.3 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'WinkRight',
        props: { volumeTo: KumuAudioVolume.POURCENT_10, delay: 0.2 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'Wink',
        props: { volumeTo: KumuAudioVolume.POURCENT_10, delay: 0.2 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'Wink',
        props: { volumeTo: KumuAudioVolume.POURCENT_10, delay: 0.6 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'Blink',
        props: { volumeTo: KumuAudioVolume.POURCENT_10, delay: 0.1 },
      },
    ],
  ],
  [
    TikiSFX.SFX_BLACKHOLE_SUCK as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'beltSuck',
        props: { volumeTo: KumuAudioVolume.POURCENT_40 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'symbolSuck',
        props: { volumeTo: KumuAudioVolume.POURCENT_40 },
      },
    ],
  ],
  [
    TikiSFX.SFX_BLACKHOLE as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'blackHoleStart',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_SCREAM_1 as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'fruitSuck_1',
        props: { volumeTo: KumuAudioVolume.POURCENT_20 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'fruitBurn_1',
        props: { volumeTo: KumuAudioVolume.POURCENT_20 },
      },
    ],
  ],
  [
    TikiSFX.SFX_SCREAM_2 as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'fruitSuck_2',
        props: { volumeTo: KumuAudioVolume.POURCENT_20 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'fruitBurn_2',
        props: { volumeTo: KumuAudioVolume.POURCENT_20 },
      },
    ],
  ],
  [
    TikiSFX.SFX_SCREAM_3 as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'fruitSuck_4',
        props: { volumeTo: KumuAudioVolume.POURCENT_20 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'fruitBurn_4',
        props: { volumeTo: KumuAudioVolume.POURCENT_20 },
      },
    ],
  ],
  [
    TikiSFX.SFX_SCREAM_4 as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'fruitSuck_5',
        props: { volumeTo: KumuAudioVolume.POURCENT_20 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        firstStringCondition: 'fruitBurn_5',
        props: { volumeTo: KumuAudioVolume.POURCENT_20 },
      },
    ],
  ],
  [
    TikiSFX.SYMBOL_REMOVE as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'removeRoyalScenario',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SPIT_ROYALS as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'blankScenario',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_CAMERA_WOOSH as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'startCameraMovement',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.THUNDERCLAP as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'lightning',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_TORCH as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'torchStart',
        props: { volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_TORCH_END as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'torchEnd',
        props: { delay: 0.3, volumeTo: KumuAudioVolume.POURCENT_10 },
      },
    ],
  ],
  [
    TikiSFX.SFX_VOLCANO_EXTINGUISH as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'puffSmoke',
        props: { delay: 0.3, volumeTo: KumuAudioVolume.POURCENT_30 },
      },
    ],
  ],
  [
    TikiSFX.SFX_VOLCANO_EXPLOSION as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'startVolcanoFirePS',
        props: { delay: 0.3, volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_VOLCANO_RUMBLING as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'Puff',
        props: { delay: 0.3, volumeTo: KumuAudioVolume.POURCENT_30 },
      },
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'Fire',
        props: { delay: 0.3, volumeTo: KumuAudioVolume.POURCENT_30 },
      },
    ],
  ],
  [
    TikiSFX.SFX_GAMBLE_SPIN as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'startGamble',
        props: { delay: 0.3, volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_GAMBLE_LOSE as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'stopGambleLose',
        props: { delay: 0.3, volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
  [
    TikiSFX.SFX_GAMBLE_WIN as string,
    [
      {
        actionClass: PlaySfxAction,
        eventName: AudioEvent.onAnimationPlayed,
        singleton: true,
        firstStringCondition: 'stopGambleWin',
        props: { delay: 0.3, volumeTo: KumuAudioVolume.STANDARD },
      },
    ],
  ],
]);
