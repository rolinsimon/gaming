import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { registry } from '@kumu/registry/registry';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';

/**
 * Text that display the current balance
 */
export class UIBalanceController extends HtmlDualDiv {
  protected localisation: LocalisationService;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
    this.localisation = registry.getService(LocalisationService);

    this.addEventListeners();
  }

  /**
   * Add actions on balance update events
   */
  protected addEventListeners(): void {
    this.eventsService.router.on(
      GameSettingsEvent.onBalanceUpdate,
      (balance: number) => {
        this.updateBalance(balance);
      }
    );
  }

  /**
   * Action when balance is updated
   * @param balance - new balance to display
   */
  public updateBalance(balance: number): void {
    const formattedBalance = this.localisation.toCurrency(balance);
    this.changeDivText(formattedBalance);
  }
}
