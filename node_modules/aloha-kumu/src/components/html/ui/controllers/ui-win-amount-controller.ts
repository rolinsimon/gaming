import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { registry } from '@kumu/registry/registry';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';

/**
 * Text that display the amount won during a spin
 */
export class UIWinAmountController extends HtmlDualDiv {
  protected localisation: LocalisationService;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
    this.localisation = registry.getService(LocalisationService);

    this.addEventListeners();
    this.updateWinAmount(0);
  }

  /**
   * Add actions on update win event
   */
  protected addEventListeners(): void {
    this.eventsService.router.on(
      GameSettingsEvent.onWinUpdated,
      (amount: number) => {
        this.updateWinAmount(amount);
      }
    );
  }

  /**
   * Update the amount display
   * @param amount - Amount won
   */
  public updateWinAmount(amount: number): void {
    const formattedWin = this.localisation.toCurrency(amount);
    this.changeDivText(formattedWin);
  }
}
