import { KumuUiButton } from '@kumu/components/html/ui/ui-component-enums';
import { KumuStates } from '@kumu/core-enums';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { Autoplay } from '@kumu/services/game-settings/autoplay';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { SpinBehavior } from '@kumu/services/game-settings/spin-behavior';
import {
GameSettingsEvent,
IncomingVendorEvent,
} from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';

/**
 * Button that spin the reels, or stop autoplay
 */
export class UISpinButton extends HtmlDualButton {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  /** GameSettingsService {@link GameSettingsService} */
  protected gameSettingsService: GameSettingsService;
  /** Financial from GameSettingsService {@link Financial} */
  protected financial: Financial;
  /** Autoplay from GameSettingsService {@link Autoplay} */
  protected autoplay: Autoplay;
  /** spin behavior from GameSettingsService {@link SpinBehavior} */
  protected spinBehavior: SpinBehavior;
  /** HTML Div element to display the infinity SVG */
  protected infinitySvg: HTMLCollectionOf<HTMLDivElement>;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
    this.gameSettingsService = registry.getService(GameSettingsService);
    this.eventsService = registry.getService(EventsService);
    this.financial = this.gameSettingsService.getFinancial();
    this.autoplay = this.gameSettingsService.getAutoplay();
    this.spinBehavior = this.gameSettingsService.getSpinBehavior();
    this.infinitySvg = ui
      ? (ui.getElementsByClassName(
          KumuUiButton.AUTOPLAY_INFINITY_CLASS
        ) as HTMLCollectionOf<HTMLDivElement>)
      : ([] as any);  
    this.hideInfinity();
  }

  protected addEventListeners(): void {
    super.addEventListeners();
    this.gameSettingsService = registry.getService(GameSettingsService);
    this.events.router.on(
      GameSettingsEvent.onAutoplayStart,
      (autoplayRemaining: number) => {
        this.startAutoplay(autoplayRemaining);
      }
    );
    this.events.router.on(GameSettingsEvent.onAutoplayEnd, () => {
      this.endAutoplay();
    });
  }

  protected startAutoplay(autoplayRemaining: number): void {
    if (autoplayRemaining === Infinity) {
      this.showInfinity();
    }
  }

  protected endAutoplay(): void {
    this.hideInfinity();
  }

  protected showInfinity(): void {
    for (let i = 0; i < this.infinitySvg.length; i++) {
      this.infinitySvg[i].style.display = 'flex';
    }
  }

  protected hideInfinity(): void {
    for (let i = 0; i < this.infinitySvg.length; i++) {
      this.infinitySvg[i].style.display = 'none';
    }
  }

  protected onButtonPressHandler(): boolean {
    if (super.onButtonPressHandler() === false) {
      return false;
    }
    if (this.stateService.getCurrentState().name !== KumuStates.IDLE) {
      if (this.autoplay.hasAutoplay() === true) {
        this.autoplay.setNbAutoplay(0);
        this.changeImage('button_spin');
      }
      if (
        this.spinBehavior.isSkipAuthorised() &&
        this.spinBehavior.isSpinAccelerated() === false
      ) {
        this.events.router.emit(GameSettingsEvent.onSkipSpin);
        this.hide();
        Log.d(`[UISpinButton] skipSpin`);
      }
      return true;
    }
    if (this.financial.hasSufficientFunds()) {
      if (this.spinBehavior.isSkipAuthorised()) {
        this.spinBehavior.resetSpinSkipped();
      }
      this.eventsService.router.emit(IncomingVendorEvent.onRoundStarted);
      this.stateService.complete();
    } else {
      // TODO handle insufficient funds case
      Log.w(`[UISpinButton] Insufficient funds`);
    }
    return true;
  }
}
