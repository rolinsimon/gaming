import { KumuStates } from '@kumu/core-enums';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { registry } from '@kumu/registry/registry';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';

/**
 * Button to reduce the amount of TotalBet
 */
export class UIStakeDownButton extends HtmlDualButton {
  /** Financial from GameSettingsService {@link Financial} */
  protected financial: Financial;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.financial = gameSettingsService.getFinancial();
  }

  protected onButtonPressHandler(): boolean {
    if (super.onButtonPressHandler() === false) {
      return false;
    }
    if (this.stateService.getCurrentState().name !== KumuStates.IDLE) {
      return true;
    }
    this.financial.setPreviousBet();
    return true;
  }
}
