import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { registry } from '@kumu/registry/registry';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';

/**
 * Text that display the amount of the selected bet
 */
export class UITotalBetController extends HtmlDualDiv {
  private localisationService: LocalisationService;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
    this.localisationService = registry.getService(LocalisationService);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.addEventListeners();
    this.updateTotalBet(gameSettingsService.getFinancial().getTotalBet());
  }

  /**
   * Add actions on update TotalBet event
   */
  protected addEventListeners(): void {
    this.eventsService.router.on(
      GameSettingsEvent.onTotalBetUpdated,
      (totalBet) => {
        this.updateTotalBet(totalBet);
      }
    );
  }

  /**
   * Update the amount display
   * @param amount - Amount to bet
   */
  public updateTotalBet(amount: number): void {
    this.changeDivText(this.localisationService.toCurrency(amount));
  }
}
