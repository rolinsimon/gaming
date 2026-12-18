import { CoreProps } from '@kumu/core-interfaces';

export const enum KumuTransitions {
  ZOOM_IN = 'ZoomIn',
  ZOOM_OUT = 'ZoomOut',
  FADE_IN = 'FadeIn',
  FADE_OUT = 'FadeOut',
}

export const enum KumuReels {
  STANDARD = 'StandardReel',
  BOOSTER_BELT = 'BoosterBeltReel',
  STANDARD_SYMBOL = 'StandardSymbol',
}

export const enum KumuReelState {
  IDLE = 'IdleReelState',
  ACCELERATE = 'AccelerateReelState',
  WAIT_FOR_RESPONSE = 'WaitForResponseReelState',
  ANTICIPATE = 'AnticipateReelState',
  DECELERATE = 'DecelerateReelState',
  ERROR = 'ErrorReelState',
  PULL_BACK = 'PullBackReelState',
  STOP = 'StopReelState',
}

export const enum KumuSymbolId {
  Passionfruit = '1',
  Dragonfruit = '2',
  Guava = '3',
  Watermelon = '4',
  Pineapple = '5',
  Coconut = '6',
  Jack = 'J',
  Queen = 'Q',
  King = 'K',
  Ace = 'A',
  Scatter = 'S',
}

export type KumuSymbolIds = `${KumuSymbolId}`;
export type KumuSymbolNames = keyof typeof KumuSymbolId;

export const KumuSymbolName: Record<KumuSymbolId, KumuSymbolNames> = {
  [KumuSymbolId.Passionfruit]: 'Passionfruit',
  [KumuSymbolId.Dragonfruit]: 'Dragonfruit',
  [KumuSymbolId.Guava]: 'Guava',
  [KumuSymbolId.Watermelon]: 'Watermelon',
  [KumuSymbolId.Pineapple]: 'Pineapple',
  [KumuSymbolId.Coconut]: 'Coconut',
  [KumuSymbolId.Jack]: 'Jack',
  [KumuSymbolId.Queen]: 'Queen',
  [KumuSymbolId.King]: 'King',
  [KumuSymbolId.Ace]: 'Ace',
  [KumuSymbolId.Scatter]: 'Scatter',
};

/**
 * Enum for all the different services
 */
export enum KumuServices {
  DEVICE = 'Device',
  AUDIO = 'Audio',
  LOCALISATION = 'Localisation',
  ASSETS = 'Assets',
  COMMS = 'Comms',
  EVENTS = 'Events',
  JURIDICTION = 'Juridiction',
  LAYER = 'Layer',
  STATE = 'State',
  WINS = 'Wins',
  DIMENSION = 'Dimension',
  // PARTICLES = 'Particles',
  I18N = 'i18n',
  CANVAS = 'Canvas',
  GAME_SETTINGS = 'GameSettings',
  DEBUG_TOOL = 'DebugTool',
  FREE_SPINS = 'FreeSpins',
}

/**
 * Enum for all the different components
 */
export enum KumuComponents {
  OVERLAY = 'HtmlOverlay',
  POPUP = 'HtmlPopup',
  REELS = 'Reels',
  PRELOADER = 'Preloader',
  UI = 'UI',
  WIN_CEREMONY = 'WinCeremony',
  MENU = 'Rules',
  PAYTABLE = 'Paytable',
  DEBUG = 'Debug',
  ANIMATION_ADAPTER = 'AnimationAdapter',
  AUDIO = 'Audio',
}

export const defaultCoreProps: CoreProps = {
  headless: false,
};

export enum AlohaContainer {
  aloha2D = 'aloha-2d-canvas-container',
  aloha3D = 'aloha-3d-canvas-container',
  alohaHTML = 'aloha-html-canvas-container',
  loadingHTML = 'loading-container',
}

export enum AlohaCanvas {
  canvas3D = '3d-canvas',
  canvasUI = 'ui-canvas',
  canvasGame = 'game-canvas',
  canvasHtml = 'html-canvas',
}

/**
 * States
 */
export enum KumuStates {
  INTRO = 'IntroState',
  INIT = 'InitState',
  ERROR = 'ErrorState',
  IDLE = 'IdleState',
  BUY_BONUS = 'BuyBonusState',
  START_SPINS = 'StartSpinState',
  SPINNING = 'SpinningState',
  HAS_WINS = 'HasWinsState',
  SHOW_WINS = 'ShowWinsState',
  SUPER_SHOW_WINS = 'SuperShowWinsState',
  SUPER_HANDLE_MAX_WIN = 'SuperHandleMaxWinState',
  HIGHLIGHT_SYMBOLS = 'HighlightSymbolsState',
  REMOVE_SYMBOLS = 'RemoveSymbolsState',
  ANIMATE_ACTIVATION_STATIONS = 'AnimateActivationStationsState',
  HAS_MORE_SPINS = 'HasMoreSpinsState',
  IS_MAX_WIN = 'IsMaxWinState',
  SHOW_MAX_WIN = 'ShowMaxWinState',
  IS_WHEEL = 'IsWheelState',
  SHOW_WHEEL = 'ShowWheelState',
  IS_GAMBLE = 'IsGambleState',
  SHOW_GAMBLE = 'ShowGambleState',
  START_FREE_SPINS = 'StartFreeSpinState',
  START_BONUS_BUY_SPINS = 'StartBonusBuySpinState',
  IS_FREE_SPINS_AWARDED = 'IsFreeSpinsAwardedState',
  IS_FREE_SPINS_EXTRA = 'IsFreeSpinsExtraState',
  IS_FREE_SPINS_END = 'IsFreeSpinsEndState',
  FREE_SPINS_INTRO = 'FreeSpinsIntroState',
  FREE_SPINS_AWARD = 'FreeSpinsAwardState',
  FREE_SPINS_EXTRA = 'FreeSpinsExtraState',
  FREE_SPINS_END = 'FreeSpinsEndState',
  SHOW_WIN_CEREMONY = 'ShowWinCeremonyState',
  MAX_WIN_FREE_SPINS_EXIT = 'MaxWinFreeSpinsExitState',
  MAX_WIN_FREE_SPINS_END = 'MaxWinFreeSpinsEndState',
  IS_NEXT_FREE_SPIN = 'IsNextFreeSpinState',
  CASCADE_REELS = 'CascadeReelsState',
  SET_NON_WINNING_REELS = 'SetNonWinningReelsState',
  PACK_LUCK = 'PackLuck',
  CARD_LUCK = 'CardLuck',
}

/**
 * States
 */
export enum KumuSpinStates {
  IDLE = 'IdleSpinState',
  PULLBACK = 'PullBackSpinState',
  ACCELLERATE = 'AccellerateSpinState',
  WAIT_FOR_RESPONSE = 'WaitForResponseSpinState',
  ANTICIPATE = 'AnticipateSpinState',
  DECELLERATE = 'DecellerateSpinState',
  STOP = 'StopSpinState',
  ERROR = 'ErrorSpinState',
}

/**
 * Classes
 */

export enum KumuMenuContents {
  BUTTONS = 'Buttons',
  RULES = 'Rules',
  SETTINGS = 'Settings',
  AUTOPLAY = 'Autoplay',
  BUY_BONUS = 'BuyBonus',
  PAYTABLE = 'Paytable',
}
export enum KumuPopups {
  INTRO = 'IntroPopup',
  START_FREE_SPINS = 'StartFreeSpins',
  END_FREE_SPINS = 'EndFreeSpins',
  EXTRA_FREE_SPINS = 'ExtraFreeSpins',
  GAMBLE_CHOICE = 'GambleChoice',
  MAX_WIN = 'MaxWin',
  MAX_WHEEL_WIN = 'MaxWheelWin',
}
export enum KumuDebugContents {
  KMS = 'KMS',
  COMMS = 'Comms',
  FORCE = 'Force',
  ANIMS = 'Anims',
  STATES = 'States',
  TESTING = 'Testing',
  AUDIO = 'Audio',
  INFO = 'Info',
  CHEAT_TOOL = 'CheatTool',
  KMS_MOCK_FACTORY = 'KmsmockFactory',
  MATH = 'Math',
}

export const GameProvider = {
  aloha: 'aloha',
  hacksaw: 'hacksaw',
};

export const urlParamNames = {
  ui: 'ui-template',
  debugEvents: 'debugEvents',
  debugSounds: 'debugSounds',
  debugLoading: 'debugLoading',
  jurisdiction: 'jurisdiction',
  gameId: 'gameid',
  gameSpeed: 'gameSpeed',
};
