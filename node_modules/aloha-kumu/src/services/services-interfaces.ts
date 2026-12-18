import { AlohaCanvas } from '@kumu/core-enums';
import type { ClassType } from '@kumu/global/types/class-type';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import type { State } from '@kumu/services/state/state';
import type { SuperState } from '@kumu/services/state/super-state';
import {
  ColorSource,
  Container,
  ContainerChild,
  ContainerOptions,
  Renderer,
  Size,
} from 'pixi.js';
import { ReelStateAnimationKeys, StateEventSuffix } from './services-enums';

/**
 * Properties for the assets service
 */
export interface IAssetServiceProps {
  assetPath: string;
  atlasPath: string;
  spinePath: string;
  imagePath: string;
  imageHtmlPath: string;
  fontPath: string;
  stylePath: string;
  cgiPath: string;
  i18nPath: string;
  audioPath: string;
  videoPath: string;
  assetScale: string;
  videoScale: string;
  svgSheet: string;
}

export interface IManualLoadBundle {
  name: string;
  progress: number;
  totalSteps: number;
  complete: boolean;
}

export interface AudioInfo {
  id: number;
  name: string;
  playing: boolean;
  loop: boolean;
  volume: number;
  previousVolume?: number;
  mutedVolume?: number;
  singleton: boolean;
}

export interface AudioSpriteData {
  audioSprite: Howl;
  spriteInfo: any;
}

export interface ICanvasPropsBase {
  id: AlohaCanvas;
  headless: boolean;
  size: Size;
  containerId: string;
  class: string;
  canvasColor: ColorSource;
  canvasAlpha: number;
  transparent?: boolean;
}

export interface IDefaultCanvasProps extends ICanvasPropsBase {
  mode: 'default';
  resize: {
    enabled?: boolean;
    dynamic?: boolean;
    center?: boolean;
    middle?: boolean;
  };
}

export interface IOversizedCanvasProps extends ICanvasPropsBase {
  mode: 'oversized';
  oversize: {
    enabled: boolean;
    minimumBleed?: number;
    bounds?: {
      width: number;
      height: number;
    };
  };
  canvasColor: ColorSource;
  canvasAlpha: number;
  transparent: boolean;
}

export interface IFullscreenCanvasProps extends ICanvasPropsBase {
  mode: 'fullscreen';
}

export type ICanvasProps =
  IDefaultCanvasProps | IOversizedCanvasProps | IFullscreenCanvasProps;

export interface IHTMLCanvasProps {
  containerId: string;
  id: AlohaCanvas;
  class: string;
  size: Size;
  resize: {
    enabled?: boolean;
    dynamic?: boolean;
    center?: boolean;
    middle?: boolean;
  };
}

export interface ICanvasRenderTargetBase {
  type: 'CanvasTarget';
  id: string;
  headless: boolean;
  class: string;
  containerId: string;
  container: HTMLDivElement;
  canvas: HTMLCanvasElement;
  canvasColor: ColorSource;
  canvasAlpha: number;
  renderer: Renderer;
  stage: Container;
  ratio: number;
  size: Size;
  scale: Size;
  transparent?: boolean;
}

export interface IDefaultCanvasRenderTarget extends ICanvasRenderTargetBase {
  mode: 'default';
  resize: {
    enabled: boolean;
    dynamic?: boolean;
    center?: boolean;
    middle?: boolean;
  };
}

export interface IOversizedCanvasRenderTarget extends ICanvasRenderTargetBase {
  mode: 'oversized';
  oversize: {
    enabled: boolean;
    minimumBleed: number;
    bounds: {
      width: number;
      height: number;
    };
  };
  renderer: Renderer;
  stage: Container;
  ratio: number;
  size: Size;
  scale: Size;
  transparent?: boolean;
}

export interface IFullscreenCanvasRenderTarget extends ICanvasRenderTargetBase {
  mode: 'fullscreen';
  resizeListeners: ((size: Size) => void)[];
  windowResizeHandler: (() => void) | null;
}

export type ICanvasRenderTarget =
  | IDefaultCanvasRenderTarget
  | IOversizedCanvasRenderTarget
  | IFullscreenCanvasRenderTarget;

export interface IHTMLCanvasRenderTarget {
  type: 'HTMLTarget';
  id: string;
  class: string;
  containerId: string;
  container: HTMLDivElement;
  stage: HTMLDivElement;
  resize: {
    enabled: boolean;
    dynamic?: boolean;
    center?: boolean;
    middle?: boolean;
  };
  ratio: number;
  size: Size;
  scale: Size;
}

/**
 * Data of forcer scenario
 */
export interface IForcerScenariosData {
  sequenceID: string;
  tags: string[];
  dataEvent?: IHsEventData[];
}
/**
 * List of Data of forcer scenario at init
 */
export interface IListForcerScenarios {
  [name: string]: IForcerScenariosData;
}
export interface IHsEventData {
  et: number;
  etn: string;
  en: string;
  ba: string;
  bc: string;
  wa: string;
  wc: string;
  awa: string;
  awc: string;
  c: any;
}

export interface BuyBonusFeature {
  name: string;
  description: string;
  price: number;
  initNameResponse: string;
  image?: string;
  html_img?: string;
  texture_name?: string;
  atlas?: string;
  bonusGameId?: string;
  volatility?: string;
  betCostMultiplier?: string;
}

export interface ILayerProps {
  id: string;
  index?: number;
  pixiOptions?: ContainerOptions<ContainerChild>;
}

export interface ISuperStateProps extends IStateProps {
  stateClass: ClassType<SuperState>;
  children: IStateProps[];
  sequential?: boolean;
}

export interface ISuperShowWinsStateProps extends ISuperStateProps {
  countupDuration: number;
}

export interface IStateAnimationProps {
  delay?: number;
  duration?: number;
  baseWinDelay?: number;
  baseWinDuration?: number;
  totalWinDelay?: number;
  totalWinDuration?: number;
}

export interface IStateProps {
  name: string;
  stateClass: ClassType<State>;
  end?: boolean;
  isChild?: boolean;
  superState?: SuperState;
  transitions: Partial<{
    [key in keyof typeof StateEventSuffix]: string;
  }>;
  animProps?: {
    [key in ReelStateAnimationKeys]?: IStateAnimationProps;
  };
}

export interface IFreespinsAwardStateProps extends IStateProps {
  // ..
}

export interface IFreespinsExtraStateProps extends IStateProps {
  // ..
}

export interface IFreeSpinsIntroStateProps extends IStateProps {
  // ..
}

export interface ICascadeReelsStateProps extends IStateProps {
  // ..
}

export interface IShowWinsStateProps extends IStateProps {
  bonusSymbolPositions: KumuSymbolPosition[];
}

export interface IShowGambleStateProps extends IStateProps {}

export interface IHighlightSymbolsStateProps extends IStateProps {
  // ..
}

export interface IRemoveSymbolsStateProps extends IStateProps {
  // ..
}

export interface IShowMultipliersStateProps extends IStateProps {
  // ..
}

export interface IShowBaseWinsAndMultiplyStateProps extends IStateProps {
  // ..
}

export interface IAnimateActivationStationsStateProps extends IStateProps {
  positions: KumuSymbolPosition[];
}

export interface IStartSpinStateProps extends IStateProps {
  freeSpin: boolean;
  bonusBuy: boolean;
}
