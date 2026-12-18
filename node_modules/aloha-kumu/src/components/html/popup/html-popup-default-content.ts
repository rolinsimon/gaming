import defaultPopupContentTemplate from '@kumu/components/html/popup/default-popup-content.html.ejs';
import { HtmlPopupContainerComponent } from '@kumu/components/html/popup/html-popup-container-component';
import {
  DEFAULT_ID_POPUP_CONTAINER,
  defaultPopupContentProps,
} from '@kumu/components/html/popup/html-popup-enums';
import { IKumuPopupContentProps } from '@kumu/components/html/popup/popup-interfaces';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { GameSettingsEvent } from '@kumu/services/services-enums';
import { renderTemplate } from '@kumu/utils';
import { PopupDefaultContent } from './popup-default-content';

/**
 * Class for the Default content of a popup
 */
export class HtmlPopupDefaultContent extends PopupDefaultContent {
  declare protected properties: IKumuPopupContentProps;
  declare protected popupContainer: HtmlPopupContainerComponent;
  declare protected content: HTMLDivElement;

  constructor(
    idContent: string = DEFAULT_ID_POPUP_CONTAINER,
    props: DeepPartial<IKumuPopupContentProps> = defaultPopupContentProps,
  ) {
    const popupContainer = registry.getComponent(HtmlPopupContainerComponent);
    super(props, popupContainer);

    this.popupContainer.addContent('afterbegin', this.getContent(idContent));
    this.content = document.getElementById(idContent) as HTMLDivElement;
  }

  /**
   * Get the content of the popup
   * @param idContent - Id of the popup
   * @returns String to be inserted in the HTML body
   */
  protected getContent(idContent: string): string {
    return renderTemplate(defaultPopupContentTemplate, { id_popup: idContent });
  }

  /**
   * Action when the popup stop the IN animation
   */
  protected onShowComplete(): void {
    this.eventsService.router.emit(
      GameSettingsEvent.onPopupShowing,
      this.content,
    );
    const clickEvent = () => {
      this.content.removeEventListener('click', clickEvent);
      this.hide();
    };
    setTimeout(() => {
      this.content.addEventListener('click', clickEvent);

      if (__DEBUG__ || __STAGING__) {
        if (this.debugToolService?.isTestingRunning() === true) {
          clickEvent();
        }
      }
    }, this.properties.clickEventDelay);
  }

  /**
   * Call callback on hide complete
   */
  protected onHideComplete(): void {
    super.onHideComplete();
    this.content.remove();
  }
}
