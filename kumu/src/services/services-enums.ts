import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { AlohaCanvas, AlohaContainer } from '@kumu/core-enums';
import {
  IDefaultCanvasProps,
  IFullscreenCanvasProps,
  IHTMLCanvasProps,
  IOversizedCanvasProps,
} from '@kumu/services/services-interfaces';

/**
 * Scale for the assets quality
 */
export const enum AssetScale {
  LOW = 'sd',
  MED = 'md',
  HIGH = 'hd',
}

/**
 * Name of the svg sheets
 */
export const enum svgSheet {
  kumuUi = 'svg-kumu-ui-sheet.svg',
  kumuMenu = 'svg-kumu-menu-sheet.svg',
  debug = 'svg-debug-sheet.svg',
}

/**
 * Default value for assets service properties
 */
export enum assetServiceProps {
  assetPath = 'assets',
  atlasPath = 'atlas',
  spinePath = 'spine',
  imagePath = 'static',
  imageHtmlPath = 'html',
  fontPath = 'font',
  stylePath = 'css',
  cgiPath = 'cgi',
  i18nPath = 'i18n',
  audioPath = 'audio',
  videoPath = 'video',
  assetScale = 'md',
  videoScale = 'sd',
}

export const defaultCanvasProps: IDefaultCanvasProps = {
  mode: 'default',
  id: AlohaCanvas.canvasGame,
  headless: false,
  class: '',
  size: { width: 1920, height: 1080 },
  containerId: AlohaContainer.aloha2D,
  resize: {
    enabled: true,
    dynamic: false,
    center: true,
    middle: true,
  },
  canvasColor: 0x000000,
  canvasAlpha: 0,
};

export const defaultOversizedCanvasProps: IOversizedCanvasProps = {
  mode: 'oversized',
  id: AlohaCanvas.canvasGame,
  headless: false,
  class: '',
  size: { width: 1920, height: 1080 },
  containerId: AlohaContainer.aloha2D,
  oversize: {
    enabled: true,
    minimumBleed: 20,
    bounds: {
      width: 1024,
      height: 1024,
    },
  },
  canvasColor: 0x000000,
  canvasAlpha: 0,
  transparent: false,
};

export const defaultFullscreenCanvasProps: IFullscreenCanvasProps = {
  mode: 'fullscreen',
  id: AlohaCanvas.canvasGame,
  headless: false,
  class: '',
  size: { width: 1920, height: 1080 },
  containerId: AlohaContainer.aloha2D,
  canvasColor: 0x000000,
  canvasAlpha: 0,
  transparent: false,
};

export const defaultHtmlCanvasProps: IHTMLCanvasProps = {
  containerId: AlohaContainer.alohaHTML,
  id: AlohaCanvas.canvasHtml,
  class: '',
  size: { width: 960, height: 540 },
  resize: {
    enabled: true,
    dynamic: true,
    center: true,
    middle: true,
  },
};

export enum GameSettingCookiesName {
  audioMusicMute = 'audio_music_mute',
  audioSfxMute = 'audio_sfx_mute',
  language = 'language',
  turboMode = 'turbo_mode',
  superTurboMode = 'super_turbo_mode',
  betValue = 'bet_value',
  coinValue = 'coin_value',
  skipIntro = 'skip_intro',
  graphicQuality = 'graphic_quality',
  rememberScenario = 'remember_scenario',
}

/** Audio  Volume*/
export enum KumuAudioVolume {
  SILENT = '0',
  POURCENT_02 = '0.02',
  POURCENT_10 = '0.1',
  POURCENT_20 = '0.2',
  POURCENT_25 = '0.25',
  POURCENT_30 = '0.3',
  POURCENT_35 = '0.35',
  POURCENT_40 = '0.4',
  POURCENT_50 = '0.5',
  POURCENT_60 = '0.6',
  POURCENT_70 = '0.7',
  POURCENT_80 = '0.8',
  POURCENT_90 = '0.9',
  MAX = '1',
  STANDARD = '0.75',
}

export const spinRecordPrefix = 'record-spin-';
export const historyRecordPrefix = 'record-history-spins';
export const scenarioRecordPrefix = 'record-scenario-';
export const audioTracksRecordPrefix = 'record-audio-track-';
export const audioTracksRecordAll = 'all-audio-track-records';
export const separatorAllTracks = '|';
export const separatorKeyValueTracks = '=';

export enum StateEventSuffix {
  onComplete = 'onComplete',
  onSkip = 'onSkip',
  onAlternate = 'onAlternate',
  onError = 'onError',
}

export enum ReelStateEventSuffix {
  onComplete = 'onComplete',
  onSkip = 'onSkip',
  onAlternate = 'onAlternate',
  onError = 'onError',
}

export enum ReelStateAnimationKeys {
  default = 'default',
  skip = 'skip',
  turbo = 'turbo',
  superTurbo = 'superTurbo',
}
/**
 * ENUM EVENTS
 */

export interface IBackgroundFitted {
  position: { x: number; y: number };
  scale: { x: number; y: number };
}

/** Emitted after the background view has been fitted to the viewport. */
export const BackgroundEvent = {
  onFitted: 'onBackgroundFitted',
} as const;

/** Events assets loader */
export const AssetLoaderEvent = {
  onLoadStart: 'onAssetLoaderLoadStart',
  onBundleProgress: 'onAssetLoaderBundleProgress',
  onBundleComplete: 'onAssetLoaderBundleComplete',
  onLoadProgress: 'onAssetLoaderLoadProgress',
  onLoadComplete: 'onAssetLoaderLoadComplete',
} as const;

/** Events audio  */
export const AudioEvent = {
  onButtonPressed: 'onButtonPressedAudioEvent',
  onAnimationPlayed: 'onAnimationPlayedAudioEvent',
  onMuteAudio: 'onMuteAudioEvent',
  onEnableAudio: 'onEnableAudioEvent',
  onMuteMusic: 'onMuteMusicAudioEvent',
  onEnableMusic: 'onEnableMusicAudioEvent',
} as const;

/** Events comms */
export const CommsEvent = {
  onDataOut: 'onCommsDataOut',
  onDataIn: 'onCommsDataIn',
  onInitDataIn: 'onCommsInitDataIn',
  onError: 'onCommsError',
  onCreateRecord: 'onCommsCreateRecord',
  onAddRecord: 'onCommsAddRecord',
} as const;

/** Events debug */
export const DebugToolEvent = {
  debugActionAdded: 'onDebugToolDebugActionAdded',
  forcersRegistered: 'onDebugToolForcersRegistere',
  addingForcer: 'onDebugToolAddingForcer',
  scenarioValidated: 'onDebugToolScenarioValidated',
  scenarioRenamed: 'onDebugToolScenarioRenamed',
  customScenarioResponse: 'onDebugToolCustomScenarioSaved',
  kmsMocksRegistered: 'onDebugToolKmsMocksRegistered',
  kmsMockSelected: 'onDebugToolKmsMockSelected',
  kmsMockCleared: 'onDebugToolKmsMockCleared',
  kmsMockSaved: 'onDebugToolKmsMockSaved',
} as const;

/** Events Freespin */
export const FreeSpinsEvent = {
  onStart: 'onFreeSpinsStart',
  onUpdate: 'onFreeSpinsUpdate',
  onEnd: 'onFreeSpinsEnd',
  onHideStartPopup: 'onFreeSpinsHideStartPopup',
  onstartAnimationEnded: 'onFreeSpinsStartAnimationEnded',
  onHideEndPopup: 'onFreeSpinsHideEndPopup',
} as const;

/** Events GameSetting */
export const GameSettingsEvent = {
  onBalanceUpdate: 'onGameSettingsBalanceUpdate',
  onWinUpdated: 'onGameSettingsWinUpdate',
  onTotalBetUpdated: 'onGameSettingsTotalBetUpdated',
  onAudioMusicMuted: 'onGameSettingsAudioMusicMuted',
  onAudioMusicUnmuted: 'onGameSettingsAudioMusicUnmuted',
  onAudioSFXMuted: 'onGameSettingsAudioSFXMuted',
  onAudioSFXUnmuted: 'onGameSettingsAudioSFXUnmuted',
  onAutoplayConsumed: 'onGameSettingsAutoplayConsumed',
  onAutoplayStart: 'onGameSettingsAutoplayStart',
  onAutoplayEnd: 'onGameSettingsAutoplayEnd',
  onSkipSpin: 'onGameSettingsSkipSpin',
  onPopupShowing: 'onGamePopupShowing',
  onIntroSkipSelection: 'onIntroSkipSelection',
  onFsStartShowHideOverlay: 'onFsStartShowHideOverlay',
  onFsEndShowHideOverlay: 'onFsEndShowHideOverlay',
  onIntroShowHideArrows: 'onIntroShowHideArrows',
  onIntroShowHideButtons: 'onIntroShowHideButtons',
  onTurboModeEnable: 'onTurboModeEnable',
  onTurboModeDisable: 'onTurboModeDisable',
  onSuperTurboModeEnable: 'onSuperTurboModeEnable',
  onSuperTurboModeDisable: 'onSuperTurboModeDisable',
  onSetJuridiction: 'onSetJuridiction',
  onRefreshPixiOversizeCanvas: 'onRefreshPixiOversizeCanvas',
  onRefreshPixiFullscreenCanvas: 'onRefreshPixiFullscreenCanvas',
  onRefreshOrientationLayer: 'onRefreshOrientationLayer',
} as const;

export const StateServiceEvent = {
  onStart: 'onStateServiceStart',
  onComplete: 'onStateServiceComplete',
  onEnd: 'onStateServiceEnd',
  onEnterState: 'onStateServiceEnterState',
  onExitState: 'onStateServiceExitState',
  onEnterStateBreakpoint: 'onStateServiceEnterStateBreakpoint',
  onExitStateBreakpoint: 'onStateServiceExitStateBreakpoint',
  onTransitionStart: 'onStateServiceTransitionStart',
  onTransitionComplete: 'onStateServiceTransitionComplete',
  onOverlayContinueClick: 'onStateServiceOverlayContinueClick',
} as const;

export const WinCeremonyEvent = {
  onWinValueStart: 'onWinCeremonyValueStart',
  onWinValueUpdate: 'onWinCeremonyValueUpdate',
  onWinValueComplete: 'onWinCeremonyValueComplete',
  onBigWinTierReached: 'onBigWinCeremonyTierReached',
  onWinCeremonyStart: 'onWinCeremonyEventStart',
  onWinCeremonyUpdate: 'onWinCeremonyUpdate',
  onWinCeremonyComplete: 'onWinCeremonyEventComplete',
} as const;

export const SpinReelStatesEvent = {
  onStarting: 'onSpinReelStatesStarting',
  onStarted: 'onSpinReelStatesStarted',
  onEnd: 'onSpinReelStatesEnd',
  onEnterState: 'onSpinReelStatesEnterState',
  onExitState: 'onSpinReelStatesExitState',
} as const;

export const SpinMachineEvent = {
  onSpinStarting: 'onSpinMachineSpinStarting',
  onSpinStarted: 'onSpinMachineSpinStarted',
  onSpinComplete: 'onSpinMachineSpinComplete',
} as const;

export const BaseReelEvent = {
  onReelStarting: 'onBaseReelStarting',
  onReelComplete: 'onBaseReelComplete',
  onReelCascadedSymbolOut: 'onBaseReelCascadedSymbolOut',
  onReelEnsureSymbol: 'onBaseReelEnsureSymbol',
  onReelSpliceSymbol: 'onBaseReelSpliceSymbol',
  onReelSplicedSymbols: 'onBaseReelSplicedSymbols',
  onReelSpinResponse: 'onBaseReelSpinResponse',
  onReelAnticipateStart: 'onBaseReelAnticipateStart',
  onReelAnticipateComplete: 'onBaseReelAnticipateComplete',
  onReelCascadeStarting: 'onBaseReelCascadeStarting',
  onReelCascadeStarted: 'onBaseReelCascadeStarted',
  onReelCascadeComplete: 'onBaseReelCascadeComplete',
  onReelSymbolModuloFactorUpdate: 'onBaseReelSymbolModuloFactorUpdate',
  onReelSymbolLanding: 'onBaseReelSymbolLanding',
} as const;

export const ReelsComponentEvent = {
  onSpinStarting: 'onReelsComponentSpinStarting',
  onSpinStarted: 'onReelsComponentSpinStarted',
  onSpinComplete: 'onReelsComponentSpinComplete',
  onSpinResponse: 'onReelsComponentSpinResponse',
  onCascadeStart: 'onReelsComponentCascadeStart',
  onCascadeComplete: 'onReelsComponentCascadeComplete',
  onSymbolPositionUpdate: 'onReelsComponentSymbolPositionUpdate',
} as const;

export const IncomingVendorEvent = {
  onInitGame: 'onInitGame',
  onStartGame: 'onStartGame',
  onRoundStarted: 'onRoundStarted',
  onWagerAccepted: 'onWagerAccepted',
  onWagerDeclined: 'onWagerDeclined',
  onRoundEnded: 'onRoundEnded',
  onClickScreen: 'onClickScreen',
  onHideMaxWin: 'onHideMaxWin',
  showErrorDialog: 'showErrorDialog',
  betContinueAccepted: 'betContinueAccepted',
} as const;

export const OutgoingVendorEvent = {
  onGameReady: 'onGameReady',
  onPreloaderProgress: 'onPreloaderProgress',
  onGameLoaded: 'onGameLoaded',
  onGameStarted: 'onGameStarted',
  onIntroScreenShowing: 'onIntroScreenShowing',
  onWagerAcknowledged: 'onWagerAcknowledged',
  onGameRoundStarted: 'onGameRoundStarted',
  onDisplayResult: 'onDisplayResult',
  onGameRoundCompleted: 'onGameRoundCompleted',
  onFeatureEnter: 'onFeatureEnter',
  onFeatureExit: 'onFeatureExit',
  onFeatureRoundStarted: 'onFeatureRoundStarted',
  onFeatureRoundCompleted: 'onFeatureRoundCompleted',
  onFeatureUpdateCounter: 'onFeatureUpdateCounter',
  onFeatureUpdateTotalWin: 'onFeatureUpdateTotalWin',
  onShowMaxWin: 'onShowMaxWin',
  onShowUi: 'onShowUi',
  onHideUi: 'onHideUi',
  onBetContinue: 'onBetContinue',
} as const;

export const KumuEvent = {
  ...BackgroundEvent,
  ...AssetLoaderEvent,
  ...AudioEvent,
  ...CommsEvent,
  ...DebugToolEvent,
  ...FreeSpinsEvent,
  ...GameSettingsEvent,
  ...StateServiceEvent,
  ...WinCeremonyEvent,
  ...SpinReelStatesEvent,
  ...SpinMachineEvent,
  ...BaseReelEvent,
  ...ReelsComponentEvent,
  ...IncomingVendorEvent,
  ...OutgoingVendorEvent,
} as const;

export const KumuCategorisedEvents = {
  BackgroundEvent: BackgroundEvent,
  AssetLoaderEvent: AssetLoaderEvent,
  AudioEvent: AudioEvent,
  CommsEvent: CommsEvent,
  DebugToolEvent: DebugToolEvent,
  FreeSpinsEvent: FreeSpinsEvent,
  GameSettingsEvent: GameSettingsEvent,
  StateServiceEvent: StateServiceEvent,
  WinCeremonyEvent: WinCeremonyEvent,
  SpinReelStatesEvent: SpinReelStatesEvent,
  SpinMachineEvent: SpinMachineEvent,
  BaseReelEvent: BaseReelEvent,
  ReelsComponentEvent: ReelsComponentEvent,
  IncomingVendorEvent: IncomingVendorEvent,
  OutgoingVendorEvent: OutgoingVendorEvent,
};

export type KumuCategorisedEventsType =
  | typeof BackgroundEvent
  | typeof AssetLoaderEvent
  | typeof AudioEvent
  | typeof CommsEvent
  | typeof DebugToolEvent
  | typeof FreeSpinsEvent
  | typeof GameSettingsEvent
  | typeof StateServiceEvent
  | typeof WinCeremonyEvent
  | typeof SpinReelStatesEvent
  | typeof SpinMachineEvent
  | typeof BaseReelEvent
  | typeof ReelsComponentEvent
  | typeof IncomingVendorEvent
  | typeof OutgoingVendorEvent;

export type KumuEventType = {
  [BackgroundEvent.onFitted]: (fitted: IBackgroundFitted) => void;
  [AssetLoaderEvent.onLoadStart]: (...args: any[]) => void;
  [AssetLoaderEvent.onBundleProgress]: (...args: any[]) => void;
  [AssetLoaderEvent.onBundleComplete]: (...args: any[]) => void;
  [AssetLoaderEvent.onLoadProgress]: (percentage: number) => void;
  [AssetLoaderEvent.onLoadComplete]: (...args: any[]) => void;
  [AudioEvent.onButtonPressed]: (...args: any[]) => void;
  [AudioEvent.onAnimationPlayed]: (...args: any[]) => void;
  [AudioEvent.onMuteAudio]: () => void;
  [AudioEvent.onEnableAudio]: (...args: any[]) => void;
  [AudioEvent.onMuteMusic]: (...args: any[]) => void;
  [AudioEvent.onEnableMusic]: (...args: any[]) => void;
  [CommsEvent.onDataOut]: (...args: any[]) => void;
  [CommsEvent.onDataIn]: (...args: any[]) => void;
  [CommsEvent.onInitDataIn]: (...args: any[]) => void;
  [CommsEvent.onError]: (...args: any[]) => void;
  [CommsEvent.onCreateRecord]: (...args: any[]) => void;
  [CommsEvent.onAddRecord]: (...args: any[]) => void;
  [DebugToolEvent.debugActionAdded]: (...args: any[]) => void;
  [DebugToolEvent.forcersRegistered]: (...args: any[]) => void;
  [DebugToolEvent.addingForcer]: (...args: any[]) => void;
  [DebugToolEvent.scenarioValidated]: (...args: any[]) => void;
  [DebugToolEvent.scenarioRenamed]: (...args: any[]) => void;
  [DebugToolEvent.customScenarioResponse]: (...args: any[]) => void;
  [DebugToolEvent.kmsMocksRegistered]: (...args: any[]) => void;
  [DebugToolEvent.kmsMockSelected]: (...args: any[]) => void;
  [DebugToolEvent.kmsMockCleared]: (...args: any[]) => void;
  [DebugToolEvent.kmsMockSaved]: (...args: any[]) => void;
  [FreeSpinsEvent.onStart]: (...args: any[]) => void;
  [FreeSpinsEvent.onUpdate]: (...args: any[]) => void;
  [FreeSpinsEvent.onEnd]: (...args: any[]) => void;
  [FreeSpinsEvent.onHideStartPopup]: (...args: any[]) => void;
  [FreeSpinsEvent.onstartAnimationEnded]: (...args: any[]) => void;
  [FreeSpinsEvent.onHideEndPopup]: (...args: any[]) => void;
  [GameSettingsEvent.onBalanceUpdate]: (...args: any[]) => void;
  [GameSettingsEvent.onWinUpdated]: (...args: any[]) => void;
  [GameSettingsEvent.onTotalBetUpdated]: (...args: any[]) => void;
  [GameSettingsEvent.onAudioMusicMuted]: (...args: any[]) => void;
  [GameSettingsEvent.onAudioMusicUnmuted]: (...args: any[]) => void;
  [GameSettingsEvent.onAudioSFXMuted]: (...args: any[]) => void;
  [GameSettingsEvent.onAudioSFXUnmuted]: (...args: any[]) => void;
  [GameSettingsEvent.onAutoplayConsumed]: (...args: any[]) => void;
  [GameSettingsEvent.onAutoplayStart]: (...args: any[]) => void;
  [GameSettingsEvent.onAutoplayEnd]: (...args: any[]) => void;
  [GameSettingsEvent.onSkipSpin]: (...args: any[]) => void;
  [GameSettingsEvent.onPopupShowing]: (...args: any[]) => void;
  [GameSettingsEvent.onIntroSkipSelection]: (...args: any[]) => void;
  [GameSettingsEvent.onIntroShowHideButtons]: (...args: any[]) => void;
  [GameSettingsEvent.onIntroShowHideArrows]: (...args: any[]) => void;
  [GameSettingsEvent.onFsStartShowHideOverlay]: (...args: any[]) => void;
  [GameSettingsEvent.onFsEndShowHideOverlay]: (...args: any[]) => void;
  [GameSettingsEvent.onTurboModeEnable]: (...args: any[]) => void;
  [GameSettingsEvent.onTurboModeDisable]: (...args: any[]) => void;
  [GameSettingsEvent.onSuperTurboModeEnable]: (...args: any[]) => void;
  [GameSettingsEvent.onSuperTurboModeDisable]: (...args: any[]) => void;
  [GameSettingsEvent.onSetJuridiction]: (...args: any[]) => void;
  [GameSettingsEvent.onRefreshPixiOversizeCanvas]: (...args: any[]) => void;
  [GameSettingsEvent.onRefreshPixiFullscreenCanvas]: (...args: any[]) => void;
  [GameSettingsEvent.onRefreshOrientationLayer]: (...args: any[]) => void;
  [StateServiceEvent.onStart]: (...args: any[]) => void;
  [StateServiceEvent.onComplete]: (...args: any[]) => void;
  [StateServiceEvent.onEnd]: (...args: any[]) => void;
  [StateServiceEvent.onEnterState]: (...args: any[]) => void;
  [StateServiceEvent.onExitState]: (...args: any[]) => void;
  [StateServiceEvent.onEnterStateBreakpoint]: (...args: any[]) => void;
  [StateServiceEvent.onExitStateBreakpoint]: (...args: any[]) => void;
  [StateServiceEvent.onTransitionStart]: (...args: any[]) => void;
  [StateServiceEvent.onTransitionComplete]: (...args: any[]) => void;
  [StateServiceEvent.onOverlayContinueClick]: (...args: any[]) => void;
  [WinCeremonyEvent.onWinValueStart]: (...args: any[]) => void;
  [WinCeremonyEvent.onWinValueUpdate]: (...args: any[]) => void;
  [WinCeremonyEvent.onWinValueComplete]: (...args: any[]) => void;
  [WinCeremonyEvent.onBigWinTierReached]: (...args: any[]) => void;
  [WinCeremonyEvent.onWinCeremonyStart]: (...args: any[]) => void;
  [WinCeremonyEvent.onWinCeremonyUpdate]: (...args: any[]) => void;
  [WinCeremonyEvent.onWinCeremonyComplete]: (...args: any[]) => void;
  [SpinReelStatesEvent.onStarting]: (...args: any[]) => void;
  [SpinReelStatesEvent.onStarted]: (...args: any[]) => void;
  [SpinReelStatesEvent.onEnd]: (...args: any[]) => void;
  [SpinReelStatesEvent.onEnterState]: (...args: any[]) => void;
  [SpinReelStatesEvent.onExitState]: (...args: any[]) => void;
  [SpinMachineEvent.onSpinStarting]: (...args: any[]) => void;
  [SpinMachineEvent.onSpinStarted]: (...args: any[]) => void;
  [SpinMachineEvent.onSpinComplete]: (...args: any[]) => void;
  [BaseReelEvent.onReelStarting]: (data: { reel: BaseReel }) => void;
  [BaseReelEvent.onReelComplete]: (data: { reel: BaseReel }) => void;
  [BaseReelEvent.onReelCascadedSymbolOut]: (data: {
    type: string;
    reelIndex: number;
    symbolIndex: number;
    uid: number;
    symbolId: string;
  }) => void;
  [BaseReelEvent.onReelEnsureSymbol]: (data: {
    type: string;
    reelIndex: number;
    symbolIndex: number;
    uid: number;
    symbolId: string;
  }) => void;
  [BaseReelEvent.onReelSpliceSymbol]: (data: {
    reel: BaseReel;
    uid: number;
    symbolId: string;
  }) => void;
  [BaseReelEvent.onReelSplicedSymbols]: (data: {
    reel: BaseReel;
    totalSplices: number;
  }) => void;
  [BaseReelEvent.onReelSpinResponse]: (...args: any[]) => void;
  [BaseReelEvent.onReelAnticipateStart]: (...args: any[]) => void;
  [BaseReelEvent.onReelAnticipateComplete]: (...args: any[]) => void;
  [BaseReelEvent.onReelCascadeStarting]: (...args: any[]) => void;
  [BaseReelEvent.onReelCascadeStarted]: (...args: any[]) => void;
  [BaseReelEvent.onReelCascadeComplete]: (...args: any[]) => void;
  [BaseReelEvent.onReelSymbolModuloFactorUpdate]: (...args: any[]) => void;
  [BaseReelEvent.onReelSymbolLanding]: (...args: any[]) => void;
  [ReelsComponentEvent.onSpinStarting]: (...args: any[]) => void;
  [ReelsComponentEvent.onSpinStarted]: (...args: any[]) => void;
  [ReelsComponentEvent.onSpinComplete]: (...args: any[]) => void;
  [ReelsComponentEvent.onSpinResponse]: (...args: any[]) => void;
  [ReelsComponentEvent.onCascadeStart]: (...args: any[]) => void;
  [ReelsComponentEvent.onCascadeComplete]: (...args: any[]) => void;
  [ReelsComponentEvent.onSymbolPositionUpdate]: (...args: any[]) => void;
  [IncomingVendorEvent.onInitGame]: (...args: any[]) => void;
  [IncomingVendorEvent.onStartGame]: (...args: any[]) => void;
  [IncomingVendorEvent.onRoundStarted]: (...args: any[]) => void;
  [IncomingVendorEvent.onWagerAccepted]: (...args: any[]) => void;
  [IncomingVendorEvent.onWagerDeclined]: (...args: any[]) => void;
  [IncomingVendorEvent.onRoundEnded]: (...args: any[]) => void;
  [IncomingVendorEvent.onClickScreen]: (...args: any[]) => void;
  [IncomingVendorEvent.onHideMaxWin]: (...args: any[]) => void;
  [IncomingVendorEvent.showErrorDialog]: (...args: any[]) => void;
  [IncomingVendorEvent.betContinueAccepted]: (...args: any[]) => void;
  [OutgoingVendorEvent.onGameReady]: (...args: any[]) => void;
  [OutgoingVendorEvent.onPreloaderProgress]: (...args: any[]) => void;
  [OutgoingVendorEvent.onGameLoaded]: (...args: any[]) => void;
  [OutgoingVendorEvent.onGameStarted]: (...args: any[]) => void;
  [OutgoingVendorEvent.onIntroScreenShowing]: (...args: any[]) => void;
  [OutgoingVendorEvent.onWagerAcknowledged]: (...args: any[]) => void;
  [OutgoingVendorEvent.onGameRoundStarted]: (...args: any[]) => void;
  [OutgoingVendorEvent.onDisplayResult]: (...args: any[]) => void;
  [OutgoingVendorEvent.onGameRoundCompleted]: (...args: any[]) => void;
  [OutgoingVendorEvent.onFeatureEnter]: (...args: any[]) => void;
  [OutgoingVendorEvent.onFeatureExit]: (...args: any[]) => void;
  [OutgoingVendorEvent.onFeatureRoundStarted]: (...args: any[]) => void;
  [OutgoingVendorEvent.onFeatureRoundCompleted]: (...args: any[]) => void;
  [OutgoingVendorEvent.onFeatureUpdateCounter]: (...args: any[]) => void;
  [OutgoingVendorEvent.onFeatureUpdateTotalWin]: (...args: any[]) => void;
  [OutgoingVendorEvent.onShowMaxWin]: (...args: any[]) => void;
  [OutgoingVendorEvent.onShowUi]: (...args: any[]) => void;
  [OutgoingVendorEvent.onHideUi]: (...args: any[]) => void;
  [OutgoingVendorEvent.onBetContinue]: (...args: any[]) => void;
};
