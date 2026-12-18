import { registry } from '@kumu/registry/registry';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { EventsService } from '@kumu/services/events/events-service';
import { BuyBonus } from '@kumu/services/game-settings/buy-bonus';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { CommsEvent } from '@kumu/services/services-enums';
import { IStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class BuyBonusState<P extends IStateProps = IStateProps> extends State {
  protected financial: Financial;
  protected buyBonus: BuyBonus;

  constructor(props: P) {
    super(props);

    this.eventsService = registry.getService(EventsService);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.buyBonus = gameSettingsService.getBuyBonus();
    this.financial = gameSettingsService.getFinancial();
  }

  public async onEnter(): Promise<void> {
    await new Promise((resolve: (value?: void) => void) => {
      this.commsService.sendRequest({
        kumu: {
          action: KumuAction.buy,
          name: this.buyBonus.getCurrentFeatureInitName(),
        },
      });
      this.eventsService.router.once(CommsEvent.onDataIn, () => {
        this.financial.setWin(0);
        this.complete();
        resolve();
      });
    });
  }
}
