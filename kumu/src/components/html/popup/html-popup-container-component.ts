import { BaseComponent } from '@kumu/components/base-component';
import { HtmlOverlayComponent } from '@kumu/components/html/overlay/html-overlay-component';
import { KumuOverlayIds } from '@kumu/components/html/overlay/html-overlay-enums';
import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import {
  defaultPopupContainerProps,
  ID_POPUP_CONTAINER,
} from '@kumu/components/html/popup/html-popup-enums';
import {
  IKumuPopupContainer,
  IKumuPopupProps,
} from '@kumu/components/html/popup/popup-interfaces';
import popupTemplate from '@kumu/components/html/popup/popup.html.ejs';
import { AlohaCanvas } from '@kumu/core-enums';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { renderTemplate } from '@kumu/utils';

/**
 * DOM popup host. Inserts the popup into the HTML stage and drives the overlay.
 */
export class HtmlPopupContainerComponent
  extends BaseComponent<IKumuPopupProps>
  implements IKumuPopupContainer
{
  /** Stage to display the popup */
  protected htmlStage: HTMLDivElement;
  /** Div containing the popup */
  protected popup: HTMLDivElement;
  /** Overlay between the popup and the main game */
  protected overlay: HtmlOverlayComponent;

  constructor() {
    super(defaultPopupContainerProps);
  }

  public async init(): Promise<void> {
    super.init();
    this.overlay = registry.getComponent(HtmlOverlayComponent);
    this.createPopupContainer();
  }

  /**
   * Create popup container
   * @param props - Properties for the popup
   */
  protected createPopupContainer(
    props: IKumuPopupProps = defaultPopupContainerProps,
  ): void {
    this.updateProps(props);
    const popup: string = renderTemplate(popupTemplate, {
      id_popup_container: ID_POPUP_CONTAINER,
    });

    this.htmlStage = registry
      .getService(CanvasService)
      .getHtmlStage(AlohaCanvas.canvasHtml);
    this.htmlStage.insertAdjacentHTML('beforeend', popup);

    this.popup = document.getElementById(ID_POPUP_CONTAINER) as HTMLDivElement;
  }

  /**
   * Insert content in the Div of the popup
   * @param position - Insert position
   * @param content - Content to be inserted
   */
  public addContent(position: InsertPosition, content: string): void {
    this.popup.insertAdjacentHTML(position, content);
  }

  /**
   * Show the overlay making sure it at it's rigth place
   * @param props - Properties for the overlay show animation
   * @returns The promise resolving at the end of the show animation
   */
  public async showOverlay(
    props?: DeepPartial<IKumuOverlayProps>,
  ): Promise<void> {
    if (this.popup.firstElementChild.id !== KumuOverlayIds.CONTAINER) {
      this.overlay.move('beforebegin', this.popup);
    }
    return this.overlay.show(props);
  }

  /**
   * Hide the overlay
   * @param props - Properties for the overlay hide animation
   * @param callbackComplete - Callback for the onComplete event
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
