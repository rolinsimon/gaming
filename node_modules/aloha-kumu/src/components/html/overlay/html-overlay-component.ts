import gsap from 'gsap';

import { BaseComponent } from '@kumu/components/base-component';
import {
  defaultOverlayProps,
  KumuOverlayIds,
} from '@kumu/components/html/overlay/html-overlay-enums';
import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import overlayTemplate from '@kumu/components/html/overlay/overlay.html.ejs';
import { AlohaCanvas, AlohaContainer } from '@kumu/core-enums';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import {
  IncomingVendorEvent,
  OutgoingVendorEvent,
  StateServiceEvent,
} from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import { renderTemplate } from '@kumu/utils';

/**
 * Overlay to blacken and blur the layer below
 */
export class HtmlOverlayComponent extends BaseComponent<IKumuOverlayProps> {
  /** i18nService {@link i18nService} */
  protected i18nService: i18nService;
  /** StateService {@link StateService} */
  protected stateService: StateService;
  /** HTML Canvas to contain this component  */
  protected container3D: HTMLDivElement;
  /** HTML Canvas to contain this component  */
  protected htmlParent: HTMLDivElement;
  /** HTML overlay contaning the overlay */
  protected htmlOverlay: HTMLDivElement;
  /** HTML div to blacken layers below */
  protected htmlBlackOverlay: HTMLDivElement;
  /** HTML div to click to continu layers below */
  protected htmlToContinueOverlay: HTMLDivElement;
  /** Tween to animation the black layer */
  private tweenInOut?: GSAPTween = null;
  /** Tween to animation the blur layer */
  private tweenBlurInOut?: GSAPTween = null;
  /** Tween to animation the to continue layer */
  private tweenToContinueInOut?: GSAPTween = null;
  /** Whether the user has clicked to continue */
  private readyToContinue: boolean = false;
  private callClickOnContinue: () => void;

  /**
   * Init function called by {@link BaseComponent }
   */
  public async init(): Promise<void> {
    this.container3D = document.getElementById(
      AlohaContainer.aloha3D,
    ) as HTMLDivElement;
    this.defaultProperties = defaultOverlayProps;
    this.i18nService = registry.getService(i18nService);
    this.stateService = registry.getService(StateService);
    this.updateProps(this.defaultProperties);
    this.create();

    if (this.htmlOverlay) this.htmlOverlay.style.display = 'none';
    if (this.htmlBlackOverlay) this.htmlBlackOverlay.style.opacity = '0';
    if (this.htmlToContinueOverlay) {
      this.htmlToContinueOverlay.style.opacity = '0';
      this.htmlToContinueOverlay.style.display = 'none';
      this.htmlToContinueOverlay.style.pointerEvents = 'none';
    }
  }

  /**
   * create and insert overlay into html body
   */
  public create(): void {
    const overlay: string = renderTemplate(overlayTemplate, {
      idOverlayDiv: KumuOverlayIds.CONTAINER,
      idBlackDiv: KumuOverlayIds.BLACK,
      idToContinuDiv: KumuOverlayIds.TO_CONTINUE,
      click_to_continu_text: this.i18nService.get('click_to_continue_uc'),
      opacity: this.properties.opacity,
    });
    this.htmlParent = registry
      .getService(CanvasService)
      .getHtmlStage(AlohaCanvas.canvasHtml);
    this.htmlParent.insertAdjacentHTML('beforeend', overlay);

    this.htmlOverlay = document.getElementById(
      KumuOverlayIds.CONTAINER,
    ) as HTMLDivElement;
    this.htmlBlackOverlay = document.getElementById(
      KumuOverlayIds.BLACK,
    ) as HTMLDivElement;
    this.htmlToContinueOverlay = document.getElementById(
      KumuOverlayIds.TO_CONTINUE,
    ) as HTMLDivElement;
    this.callClickOnContinue = () => this.onClickContinue();
  }

  /**
   * Move overlay between layers
   * @param position - type InsertPosition default 'beforeend'
   * @param parent - Id of the HTML div where it need to be moved to
   * @returns
   */
  public move(
    position: InsertPosition = 'beforeend',
    parent: string | HTMLDivElement = AlohaCanvas.canvasHtml,
  ): void {
    if (parent instanceof HTMLDivElement) {
      if (parent === this.htmlParent) {
        return;
      }
      this.htmlParent = parent;
    } else {
      if (parent === this.htmlParent.id) {
        return;
      }
      this.htmlParent = document.getElementById(parent) as HTMLDivElement;
    }
    this.htmlParent.insertAdjacentElement(position, this.htmlOverlay);
  }

  /**
   * Hide overlay with fading animation
   * @param props - Property of the animation
   * @param callbackComplete - Callback for the onComplete Event
   * @returns Promise revolve at the end of the annimation
   */
  public async hide(
    props?: DeepPartial<IKumuOverlayProps>,
    callbackComplete?: () => void,
  ): Promise<void> {
    if (this.container3D) {
      this.container3D.style.pointerEvents = 'auto';
    }
    this.updateProps(props);
    if (this.tweenInOut !== null) {
      this.tweenInOut.kill();
    }
    if (this.tweenBlurInOut !== null) {
      this.tweenBlurInOut.kill();
    }
    if (this.tweenToContinueInOut !== null) {
      this.tweenToContinueInOut.kill();
    }

    return new Promise((resolve: (value?: void) => void) => {
      this.tweenInOut = gsap.to(this.htmlBlackOverlay.style, {
        opacity: 0,
        duration: this.properties.duration * gsap.globalTimeline.timeScale(),
        delay: this.properties.delay,
        onComplete: () => {
          this.htmlOverlay.style.display = 'none';
          this.htmlBlackOverlay.style.pointerEvents = 'auto';
          this.tweenInOut = null;
          this.updateProps({
            opacity: 0,
            continue: false,
          });
          if (typeof callbackComplete === 'function') {
            callbackComplete();
          }
          resolve();
        },
      });

      if ('continue' in this.properties && this.properties.continue === true) {
        this.tweenToContinueInOut = gsap.to(this.htmlToContinueOverlay, {
          opacity: 0,
          duration: this.properties.duration * gsap.globalTimeline.timeScale(),
          delay: this.properties.delay,
          onComplete: () => {
            resolve();
            this.tweenToContinueInOut = null;
            this.htmlToContinueOverlay.style.display = 'none';
            this.htmlToContinueOverlay.style.pointerEvents = 'none';
            this.eventsService.router.emit(OutgoingVendorEvent.onShowUi);
          },
        });
      }
    });
  }

  /**
   * Show overlay with fading animation
   * @param props - Property of the animation
   * @returns Promise revolve at the end of the annimation
   */
  public async show(props?: DeepPartial<IKumuOverlayProps>): Promise<void> {
    this.container3D.style.pointerEvents = 'none';
    this.readyToContinue = false;
    this.updateProps(props);
    if (this.tweenInOut !== null) {
      this.tweenInOut.kill();
    }
    if (this.tweenBlurInOut !== null) {
      this.tweenBlurInOut.kill();
    }
    if (this.tweenToContinueInOut !== null) {
      this.tweenToContinueInOut.kill();
    }

    return new Promise((resolve: (value?: void) => void) => {
      this.htmlOverlay.style.display = 'block';
      const canContinue =
        'continue' in this.properties && this.properties.continue === true;
      this.htmlBlackOverlay.style.pointerEvents = canContinue ? 'none' : 'auto';

      const { duration, delay, opacity } = this.properties;
      this.tweenInOut = gsap.to(this.htmlBlackOverlay, {
        opacity,
        duration,
        delay,
        onComplete: () => {
          resolve();
          this.tweenInOut = null;
        },
      });

      if (canContinue) {
        const continuePointerEvents =
          __PROVIDER__ === 'hacksaw' ? 'none' : 'auto';

        this.htmlToContinueOverlay.style.opacity = '0';
        this.htmlToContinueOverlay.style.display = 'block';
        this.htmlToContinueOverlay.style.pointerEvents = continuePointerEvents;

        if (__PROVIDER__ === 'hacksaw') {
          this.eventsService.router.once(
            IncomingVendorEvent.onClickScreen,
            this.callClickOnContinue,
          );
        } else {
          this.htmlToContinueOverlay.removeEventListener(
            'click',
            this.callClickOnContinue,
          );
          this.htmlToContinueOverlay.addEventListener(
            'click',
            this.callClickOnContinue,
          );
        }

        const { duration, delay } = this.properties;
        this.eventsService.router.emit(OutgoingVendorEvent.onHideUi);
        this.tweenToContinueInOut = gsap.to(this.htmlToContinueOverlay, {
          opacity: 1,
          duration,
          delay,
          onComplete: () => {
            this.htmlToContinueOverlay.style.pointerEvents =
              continuePointerEvents;
            this.tweenToContinueInOut = null;
            if (this.readyToContinue === true) {
              this.onContinue();
            }
            resolve();
          },
        });
      } else {
        this.htmlToContinueOverlay.style.display = 'none';
        this.htmlToContinueOverlay.style.pointerEvents = 'none';
      }
    });
  }

  /**
   * TODO fix these issues with the continue overlay
   */
  protected onClickContinue(): void {
    if (this.tweenToContinueInOut) {
      // clicked early, set ready to continue
      this.readyToContinue = true;
    } else {
      // clicked late, hide and emit event
      this.onContinue();
    }
  }

  protected onContinue(): void {
    this.htmlToContinueOverlay.removeEventListener(
      'click',
      this.callClickOnContinue,
    );
    this.eventsService.router.off(
      IncomingVendorEvent.onClickScreen,
      this.callClickOnContinue,
    );
    this.readyToContinue = false;
    this.eventsService.router.emit(StateServiceEvent.onOverlayContinueClick);
    this.hide();
  }
}
