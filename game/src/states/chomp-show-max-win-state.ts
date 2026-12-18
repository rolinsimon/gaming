import { registry } from '@kumu/registry/registry';
import { KumuMaxWin } from '@kumu/services/comms/data/wins/kumu-max-win';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { ShowMaxWinState } from '@kumu/services/state/states/show-max-win';

export class ChompShowMaxWinState extends ShowMaxWinState {
  public async onEnter(): Promise<void> {
    if (!__KMS__) {
      await super.onEnter();
      return;
    }

    const localisation = registry.getService(LocalisationService);
    const wager = this.getCurrentWagerResponse();
    const maxWin = wager.getCurrentSpin().getWinsOfType(KumuMaxWin)[0];
    const amount = maxWin?.payout?.amount ?? wager.getCurrentWin();
    const totalWin = localisation.toMoney(amount);

    this.eventsService.router.emit(OutgoingVendorEvent.onHideUi);
    await this.animationAdapter.showMaxWin({ amount: totalWin });
    this.eventsService.router.emit(OutgoingVendorEvent.onShowMaxWin);
    this.eventsService.router.emit(OutgoingVendorEvent.onShowUi);
    this.complete();
  }
}
