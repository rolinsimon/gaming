import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import { IStandardSymbolStaticProps } from '@kumu/components/reels/symbol/symbol-props';
import { IBaseSceneProps } from '@kumu/global/global-interfaces';
import { LayoutBounds, ResponsiveLayout } from '@kumu/global/responsive-layout';
import type { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';
import type { ClassType } from '@kumu/global/types/class-type';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { KumuFreeSpinsData } from '@kumu/services/comms/data/kumu-free-spin';
import { KumuWinPayoutData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { Container, TextStyle, TextStyleOptions } from 'pixi.js';

/**
 * Properties for the container of popups
 */
export interface IKumuPopupProps {}

/**
 * Popup host that can show and hide the shared HTML overlay.
 */
export interface IKumuPopupContainer {
  /**
   * Show the overlay
   * @param props - Properties for the overlay show animation
   * @returns The promise resolving at the end of the show animation
   */
  showOverlay(props?: DeepPartial<IKumuOverlayProps>): Promise<void>;

  /**
   * Hide the overlay
   * @param props - Properties for the overlay hide animation
   * @param callbackComplete - Callback for the onComplete event
   * @returns The promise resolving at the end of the hide animation
   */
  hideOverlay(
    props?: DeepPartial<IKumuOverlayProps>,
    callbackComplete?: () => void,
  ): Promise<void>;
}

/**
 * Properties for the content of a popup
 */
export interface IKumuPopupContentProps {
  showOverlayProps: DeepPartial<IKumuOverlayProps>;
  hideOverlayProps: DeepPartial<IKumuOverlayProps>;
  clickEventDelay: number;
  transitionInClass: ClassType<BaseSceneTransition>;
  transitionOutClass: ClassType<BaseSceneTransition>;
  transitionInProps?: DeepPartial<IBaseSceneProps>;
  transitionOutProps?: DeepPartial<IBaseSceneProps>;
  freeSpinsProps?: KumuFreeSpinsData;
  payoutProps?: KumuWinPayoutData;
  autoShow: boolean;
}

/**
 * Properties for the content of a popup
 */
export interface IKumuPopupPixiContentProps {
  showOverlayProps: DeepPartial<IKumuOverlayProps>;
  hideOverlayProps: DeepPartial<IKumuOverlayProps>;

  defaultTextStyle: TextStyle | TextStyleOptions;
  portrait: IPixiPopupsOrientationProps;
  landscape: IPixiPopupsOrientationProps;
  transitionInClass: ClassType<BaseSceneTransition>;
  transitionOutClass: ClassType<BaseSceneTransition>;
  transitionInProps?: DeepPartial<IBaseSceneProps>;
  transitionOutProps?: DeepPartial<IBaseSceneProps>;
  autoShow: boolean;
  hasOrientation: boolean;
  layerName: string;
  layout?: ResponsiveLayout;
}
export interface IKumuPopupPixiCarouselContentProps extends IKumuPopupPixiContentProps {
  carousel: {
    durationTransition: number;
    durationShowing: number;
    delay: number;
    positionsProps: ICarouselPositionsProps[];
  };
}

export interface IKumuPopupSpineContentProps extends IKumuPopupPixiContentProps {}

export interface ICarouselPositionsProps {
  position?: {
    x?: number;
    y?: number;
    duration?: number;
    ease?: string;
    delay?: number;
  };
  scale?: {
    x?: number;
    y?: number;
    duration?: number;
    ease?: string;
    delay?: number;
  };
  alpha?: {
    value: number;
    duration?: number;
    ease?: string;
    delay?: number;
  };
}

export type TPixiObject = 'container' | 'sprite' | 'text' | 'spine';
export interface IPixiOrientationLayerProps {
  portrait: Container;
  landscape: Container;
}
export interface IPixiPopupsOrientationProps {
  mainContainer: IPixiPopupsContainerProps;
  statics: IPixiPopupsContainerProps[];
}

export interface IPixiPopupsTransitionProps {
  transitionIn: BaseSceneTransition;
  transitionOut: BaseSceneTransition;
}

export interface ISpineText {
  slotName: string;
  text?: string;
  style?: TextStyle;
  textArea?: ITextArea;
  keyI18?: string;
  replacementsI18?: Record<string, string>;
}
export interface ISpineButton {
  slotName: string;
  callback: string;
  hitArea?: ITextArea;
}

export interface ITextArea {
  show?: boolean;
  x?: number;
  y?: number;
  width: number;
  height: number;
}
export interface IPixiPopupsContainerProps extends IStandardSymbolStaticProps {
  type: TPixiObject;
  label: string;
  labelsReplacement: Record<string, string> | string[];
  statics?: IPixiPopupsContainerProps[];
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
  pivot?: {
    x: number;
    y: number;
  };
  dimension: LayoutBounds;
  angle: number;
  textArea?: ITextArea;
  textStyle?: TextStyle | TextStyleOptions;
  spineProps: {
    skeletonName: string;
    atlasName: string;
    animations: {
      in: string;
      idle: string;
      out: string;
      buttonIn: string;
      buttonIdle: string;
      buttonOut: string;
    };
    verticalBleed: number;
    texts: ISpineText[];
    buttons?: ISpineButton[];
  };
}
