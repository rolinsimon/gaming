import {
  IKumuPopupContentProps,
  IKumuPopupProps,
} from '@kumu/components/html/popup/popup-interfaces';
import { ZoomIn } from '@kumu/global/scenes/transitions/zoom-in';
import { ZoomOut } from '@kumu/global/scenes/transitions/zoom-out';

/** ID for popup container */
export const ID_POPUP_CONTAINER: string = 'html-popup';

/**
 * Default value for the properties of the container
 */
export const defaultPopupContainerProps: IKumuPopupProps = {};

/**
 * Default ID forpopup container
 */
export const DEFAULT_ID_POPUP_CONTAINER: string = 'default_id';

/**
 * Default value for the properties of the popup content
 */
export const defaultPopupContentProps: IKumuPopupContentProps = {
  autoShow: false,
  showOverlayProps: {
    opacity: 0.8,
    duration: 2,
    delay: 0,
  },
  hideOverlayProps: {
    duration: 2,
    delay: 0,
  },
  clickEventDelay: 1000,
  transitionInClass: ZoomIn || null,
  transitionOutClass: ZoomOut || null,
  transitionInProps: {
    delay: 0,
    duration: 1,
    scaleFrom: {
      x: 0,
      y: 0,
    },
    scaleTo: {
      x: 1,
      y: 1,
    },
    ease: 'bounce.out',
  },
  transitionOutProps: {
    delay: 0,
    duration: 1,
    scaleFrom: {
      x: 1,
      y: 1,
    },
    scaleTo: {
      x: 0,
      y: 0,
    },
    ease: 'bounce.in',
  },
  freeSpinsProps: {
    total: 3,
    awarded: 3,
    played: 0,
    remaining: 3,
  },
  payoutProps: {
    amount: 0,
    multiplier: 1,
    rawPay: 0,
    groupCount: 0,
  },
};
