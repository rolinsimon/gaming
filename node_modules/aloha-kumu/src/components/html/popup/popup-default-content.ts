import { defaultPopupContentProps } from '@kumu/components/html/popup/html-popup-enums';
import {
  IKumuPopupContainer,
  IKumuPopupContentProps,
  IKumuPopupPixiContentProps,
} from '@kumu/components/html/popup/popup-interfaces';
import { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { EventsService } from '@kumu/services/events/events-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { deepMerge } from '@kumu/utils';
import { Container } from 'pixi.js';
import { PopupContainerComponent } from './popup-container-component';

/**
 * Class for the Default content of a popup
 */
export abstract class PopupDefaultContent {
  /** Debug tool service {@link DebugToolService} */
  protected debugToolService: DebugToolService;
  /** i18nService {@link i18nService}*/
  protected i18nService: i18nService;
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  /** Popup container that shows and hides the overlay */
  protected popupContainer: IKumuPopupContainer;
  /** Content of the popup */
  protected content: HTMLDivElement | Container;
  /** Properties for this popup */
  protected properties: IKumuPopupContentProps | IKumuPopupPixiContentProps;
  /** Transition IN for the display */
  protected transitionIn: BaseSceneTransition;
  /** Transition OUT for the display */
  protected transitionOut: BaseSceneTransition;
  /** Callback to hide the popup */
  protected onHideCallback: () => void;

  constructor(
    props: DeepPartial<
      IKumuPopupContentProps | IKumuPopupPixiContentProps
    > = defaultPopupContentProps,
    popupContainer?: IKumuPopupContainer,
  ) {
    this.i18nService = registry.getService(i18nService);
    this.eventsService = registry.getService(EventsService);
    this.popupContainer =
      popupContainer ?? registry.getComponent(PopupContainerComponent);
    if (__DEBUG__) {
      this.debugToolService = registry.getService(DebugToolService);
    }
    this.properties = deepMerge(defaultPopupContentProps, props);
  }

  public init(
    props: DeepPartial<IKumuPopupContentProps | IKumuPopupPixiContentProps>,
  ) {
    this.properties = deepMerge(this.properties, props);

    if (this.properties.transitionInClass !== null) {
      this.initInAnimation();
    }
    if (this.properties.transitionOutClass !== null) {
      this.initOutAnimation();
    }
    if (this.properties.autoShow) {
      this.show();
    }
  }

  /**
   * Initiate animation IN
   */
  protected initInAnimation(): void {
    const { transitionInClass: InClass } = this.properties;
    this.transitionIn = new InClass(this.content);
    this.transitionIn.setProps(
      Object.assign(this.properties.transitionInProps, {
        onCompleteCallback: () => this.onShowComplete(),
      }),
    );
  }

  /**
   * Initiate animation OUT
   */
  protected initOutAnimation(): void {
    const { transitionOutClass: OutClass } = this.properties ?? {
      transitionOutClass: BaseSceneTransition,
    };
    this.transitionOut = new OutClass(this.content);
    this.transitionOut.setProps(
      Object.assign(this.properties.transitionOutProps, {
        onCompleteCallback: () => this.onHideComplete(),
      }),
    );
  }

  /**
   * Show the popup and the overlay
   * @param onHideCallback - callback when hiding the popup
   * @returns Preomise resolving after the animation
   */
  public async show(
    onHideCallback: () => void = () => {},
    props?: DeepPartial<IKumuPopupContentProps | IKumuPopupPixiContentProps>,
  ): Promise<void> {
    this.init(props ?? {});
    this.onHideCallback = onHideCallback;
    return this.transitionIn?.play() ?? Promise.resolve();
  }

  /**
   * Action when the popup stop the IN animation
   */
  protected onShowComplete(): void {
    this.popupContainer.showOverlay(this.properties.showOverlayProps);
  }

  /**
   * Hide the popup and the overlay
   * @returns Preomise resolving after the animation
   */
  public async hide(): Promise<void> {
    this.popupContainer.hideOverlay(this.properties.hideOverlayProps);
    return this.transitionOut?.play() ?? Promise.resolve();
  }

  /**
   * Call callback on hide complete
   */
  protected onHideComplete(): void {
    this.onHideCallback();
  }
}
