import { Component } from '@kumu/components/component';
import { HtmlOverlayComponent } from '@kumu/components/html/overlay/html-overlay-component';
import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import { IKumuPopupContainer } from '@kumu/components/html/popup/popup-interfaces';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { Container } from 'pixi.js';

/**
 * Pixi popup host. Mounts a view and drives the shared HTML overlay.
 */
export class PopupContainerComponent<T = object>
  extends Component
  implements IKumuPopupContainer
{
  protected overlay: HtmlOverlayComponent;

  constructor(view: Container, props: DeepPartial<T>) {
    super(view, props);
  }

  public async init(): Promise<void> {
    super.init();
    this.overlay = registry.getComponent(HtmlOverlayComponent);
  }

  /**
   * Show the overlay making sure it at it's rigth place
   * @param props - Properties for the overlay show animation
   * @returns The promise resolving at the end of the show animation
   */
  public async showOverlay(
    props?: DeepPartial<IKumuOverlayProps>,
  ): Promise<void> {
    return this.overlay.show(props);
  }

  /**
   * Hide the overlay
   * @param props - Properties for the overlay shide animation
   * @returns The promise resolving at the end of the hide animation
   */
  public async hideOverlay(
    props?: DeepPartial<IKumuOverlayProps>,
    callbackComplete?: () => void,
  ): Promise<void> {
    if (!this.overlay) {
      return Promise.resolve();
    }
    return this.overlay.hide(props, callbackComplete);
  }
}
