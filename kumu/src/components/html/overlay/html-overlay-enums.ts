import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';

/**
 * Ids for the overlay
 */
export enum KumuOverlayIds {
  CONTAINER = 'html-overlay',
  BLACK = 'html-overlay-black',
  TO_CONTINUE = 'html-overlay-click-to-continue',
}

/**
 * Default value for the overlay's properties
 */
export const defaultOverlayProps: IKumuOverlayProps = {
  opacity: 1,
  duration: 1.5,
  delay: 0,
  continue: false,
};
