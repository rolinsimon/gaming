import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import { IBaseSceneProps } from '@kumu/global/global-interfaces';
import type { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';
import type { ClassType } from '@kumu/global/types/class-type';
import { DeepPartial } from '@kumu/global/types/deep-partial';

/**
 * Properties for menu changes for the menu
 */
export interface IKumuMenuChangeContentProps {
  /** duration for the change between two content*/
  duration: number;
}

/**
 * Properties for the menu component
 */
export interface IKumuMenuProps {
  showOverlayProps: DeepPartial<IKumuOverlayProps>;
  hideOverlayProps: DeepPartial<IKumuOverlayProps>;
  changeContentProps: IKumuMenuChangeContentProps;
  transitionInClass: ClassType<BaseSceneTransition>;
  transitionOutClass: ClassType<BaseSceneTransition>;
  transitionInProps?: DeepPartial<IBaseSceneProps>;
  transitionOutProps?: DeepPartial<IBaseSceneProps>;
}
