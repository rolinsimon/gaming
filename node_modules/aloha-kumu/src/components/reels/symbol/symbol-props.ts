import type {
  BaseSymbolBehaviour,
  IBaseSymbolBehaviourProps,
} from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import type { ClassType } from '@kumu/global/types/class-type';

export interface IStandardSymbolVisualOptions {
  anchor?: {
    x: number;
    y: number;
  };
  offset?: {
    x: number;
    y: number;
  };
  scale?: {
    x: number;
    y: number;
  };
}

export interface IStandardSymbolStaticProps extends IStandardSymbolVisualOptions {
  atlas: string;
  frame: string;
}

export interface IStandardSymbolAnimProps extends IStandardSymbolVisualOptions {
  atlas: string;
  prefix: string;
  suffix: string;
  speed: number;
  loop?: boolean;
}

export enum KumuSymbolAnimation {
  IDLE = 'IDLE',
  WIN = 'WIN',
  HIGHLIGHT = 'HIGHLIGHT',
  CASCADE_OUT = 'CASCADE_OUT',
  CASCADE_IN = 'CASCADE_IN',
  REMOVE = 'REMOVE',
}

export type KumuSymbolAnimationName = keyof typeof KumuSymbolAnimation;

export enum KumuSymbolBehaviour {
  FADE_OUT = 'FADE_OUT',
  FADE_IN = 'FADE_IN',
  SCALE_DOWN = 'SCALE_DOWN',
  SCALE_UP = 'SCALE_UP',
  BREAK_APART = 'BREAK_APART',
  IDLE = 'IDLE',
  LAND = 'LAND',
  WIN = 'WIN',
  HIGHLIGHT = 'HIGHLIGHT',
  CASCADE_OUT = 'CASCADE_OUT',
  CASCADE_IN = 'CASCADE_IN',
  REMOVE = 'REMOVE',
  TRANSFORM = 'TRANSFORM',
}

export enum KumuSymbolBehaviourClass {
  FADE_OUT = 'FadeOutSymbolBehaviour',
  FADE_IN = 'FadeInSymbolBehaviour',
  SCALE_DOWN = 'ScaleDownSymbolBehaviour',
  SCALE_UP = 'ScaleUpSymbolBehaviour',
  BREAK_APART = 'BreakApartSymbolBehaviour',
  IDLE = 'IdleSymbolBehaviour',
  LAND = 'LandSymbolBehaviour',
  WIN = 'WinSymbolBehaviour',
  HIGHLIGHT = 'HighlightSymbolBehaviour',
  CASCADE_OUT = 'CascadeOutSymbolBehaviour',
  CASCADE_IN = 'CascadeInSymbolBehaviour',
  REMOVE = 'RemoveSymbolBehaviour',
  TRANSFORM = 'TransformSymbolBehaviour',
}

export type KumuSymbolBehaviourName = keyof typeof KumuSymbolBehaviour;

export interface IKumuSymbolBehaviourProps {
  behaviourClass: ClassType<BaseSymbolBehaviour>;
  props?: IBaseSymbolBehaviourProps;
}

export interface IStandardSymbolProps {
  label?: string;
  id: string;
  static: IStandardSymbolStaticProps;
  reelStripWeight?: number;
  animations?: {
    [key in KumuSymbolAnimationName]?: IStandardSymbolAnimProps;
  };
  behaviours?: {
    [key in KumuSymbolBehaviourName]?: IKumuSymbolBehaviourProps;
  };
}
