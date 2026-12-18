import { ContainerChild, ContainerOptions } from 'pixi.js';
import type { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';
import type { ClassType } from '@kumu/global/types/class-type';

export interface ValueUnit {
  value: number;
  unit: string;
}

export interface IBaseSceneProps {
  // ..
}

export interface IFadeInProps extends IBaseSceneProps {
  delay: number;
  duration: number;
  alphaFrom: number;
  alphaTo: number;
  ease?: string;
  onCompleteCallback?: () => void;
}

export interface IFadeOutProps extends IBaseSceneProps {
  delay: number;
  duration: number;
  alphaFrom: number;
  alphaTo: number;
  ease?: string;
  onCompleteCallback?: () => void;
}
export interface IZoomInProps extends IBaseSceneProps {
  delay: number;
  duration: number;
  scaleFrom: {
    x: number;
    y: number;
  };
  scaleTo: {
    x: number;
    y: number;
  };
  ease?: string;
  onCompleteCallback?: () => void;
}

export interface IZoomOutProps extends IBaseSceneProps {
  delay: number;
  duration: number;
  scaleFrom: {
    x: number;
    y: number;
  };
  scaleTo: {
    x: number;
    y: number;
  };
  ease?: string;
  onCompleteCallback?: () => void;
}

export interface IKumuSceneTransitionProps {
  in?: { transitionClass: ClassType<BaseSceneTransition>; props: IBaseSceneProps };
  out?: { transitionClass: ClassType<BaseSceneTransition>; props: IBaseSceneProps };
}

export interface IKumuSceneProps extends ContainerOptions<ContainerChild> {
  transitions: IKumuSceneTransitionProps;
}

export interface IHTMLDualElement {
  getDiv: (index: number) => HTMLElement;
}
