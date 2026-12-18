import { registry } from '@kumu/registry/registry';
import { KumuMaxWin } from '@kumu/services/comms/data/wins/kumu-max-win';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import {
  IncomingVendorEvent,
  OutgoingVendorEvent,
} from '@kumu/services/services-enums';
import { State } from '@kumu/services/state/state';

export class ShowMaxWinState extends State {
  // protected popupInstance: HtmlPopupDefaultContent;

  public async onEnter(): Promise<void> {
    const localisation = registry.getService(LocalisationService);
    const wager = this.getCurrentWagerResponse();
    const prevSpin = wager.getPreviousSpin();
    const maxWin = prevSpin.getWinsOfType(KumuMaxWin)[0];
    const maxWinAmount = maxWin.payout.amount / 100;
    const totalWin = localisation.toMoney(maxWinAmount);

    // const FsPopupClass = registry.getClass<HtmlPopupDefaultContent>(
    //   KumuPopups.END_FREE_SPINS
    // );

    // this.popupInstance = new FsPopupClass('FsEndPopup');

    this.eventsService.router.emit(OutgoingVendorEvent.onHideUi);
    await this.animationAdapter.showMaxWin({ amount: totalWin });

    this.eventsService.router.emit(OutgoingVendorEvent.onShowMaxWin);
    this.eventsService.router.once(
      IncomingVendorEvent.onHideMaxWin,
      async () => {
        this.eventsService.router.emit(OutgoingVendorEvent.onShowUi);
        this.complete();
      },
    );
  }

  // public getPopupInstance() {
  //   return this.popupInstance;
  // }
}
