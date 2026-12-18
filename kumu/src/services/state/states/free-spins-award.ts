import { registry } from '@kumu/registry/registry';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { IFreespinsAwardStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class FreeSpinsAwardState extends State<IFreespinsAwardStateProps> {
  // protected popupInstance: PopupDefaultContent;

  public async onEnter(): Promise<void> {
    const i18n = registry.getService(i18nService);

    const wager = this.getCurrentWagerResponse();
    const awarded = wager.getFreeSpinsAwarded();

    this.eventsService.router.emit(OutgoingVendorEvent.onDisplayResult);

    this.eventsService.router.emit(OutgoingVendorEvent.onFeatureEnter, {
      featureName: wager.getCurrentFeatureId(),
    });
    this.eventsService.router.emit(OutgoingVendorEvent.onFeatureUpdateCounter, {
      counterValue: awarded,
      counterLabel: i18n.get('free_spins_uc'),
    });
    // const FsPopupClass = registry.getClass<PopupDefaultContent>(
    //   KumuPopups.START_FREE_SPINS,
    // );

    // this.popupInstance = new FsPopupClass();

    await this.animationAdapter.freeSpinsAward({
      awarded,
      featureName: wager.getCurrentFeatureName(),
    });

    if (wager.isInFreeSpins()) {
      this.alternate();
    } else {
      this.complete();
    }
  }

  // public getPopupInstance() {
  //   return this.popupInstance;
  // }
}
