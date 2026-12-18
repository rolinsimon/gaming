import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import { defaultPopupContentProps } from '@kumu/components/html/popup/html-popup-enums';
import { PopupContainerComponent } from '@kumu/components/html/popup/popup-container-component';
import { IKumuPopupPixiContentProps } from '@kumu/components/html/popup/popup-interfaces';
import { AlohaCanvas } from '@kumu/core-enums';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { deepMerge } from '@kumu/utils';
import { Container } from 'pixi.js';
import { defaultPixiPopupContentProps } from './pixi-popup-default-content';

/**
 * Class for the Default content of a popup
 */
export class PixiPopupContainerComponent extends PopupContainerComponent {
  /** i18nService {@link i18nService}*/
  protected i18nService: i18nService;

  constructor(
    props: DeepPartial<IKumuPopupPixiContentProps> = defaultPixiPopupContentProps,
  ) {
    super(new Container({ label: 'PopupContainer' }), props);
    this.i18nService = registry.getService(i18nService);
    this.eventsService = registry.getService(EventsService);
    this.properties = deepMerge(defaultPopupContentProps, props);

    // this.layers = this.layerService.getOrientationLayers();
    // if (
    //   this.layers.portrait === undefined ||
    //   this.layers.landscape === undefined
    // ) {
    //   this.layerService.addLayers(this.layers.portrait.label, {
    //     id: POPUP_LAYER,
    //   });
    //   this.layerService.addLayers(this.layers.landscape.label, {
    //     id: POPUP_LAYER,
    //   });
    // }
  }
  public async showOverlay(
    props?: DeepPartial<IKumuOverlayProps>,
  ): Promise<void> {
    this.overlay.move('beforebegin', AlohaCanvas.canvasGame);
    return super.showOverlay(props);
  }

  public removeChildren() {
    Object.values(this.getOrientationLayers()).forEach((layer) => {
      layer.removeChildren();
    });
  }
}
