import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { registry } from '@kumu/registry/registry';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { CommsEvent, OutgoingVendorEvent } from '@kumu/services/services-enums';
import { ICascadeReelsStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class CascadeReelsState extends State<ICascadeReelsStateProps> {
  public async onEnter(): Promise<void> {
    const reels: ReelsComponent = registry.getComponent(ReelsComponent);
    const wager = this.getCurrentWagerResponse();
    const currentSpin = this.getCurrentSpin();
    const wins = currentSpin.wins.filter((win) => win.positions?.length > 0);
    const winPositions = wins.map((win) => win.positions).flat();
    const removePositions = currentSpin.removes
      ?.map((remove) => remove.position)
      .flat();

    const positions = winPositions.concat(removePositions);

    const nextSpin = this.getNextSpin() || currentSpin;

    const { duration } = this.getAnimProps();
    this.eventsService.router.emit(
      CommsEvent.onDataIn,
      this.commsService.gameSession().current().response
    );

    if (wager.isInFreeSpins()) {
      const i18n = registry.getService(i18nService);
      const fsRemaining = wager.getFreeSpinsRemainingPreSpin();

      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureRoundStarted,
        {
          uistate: 'freespins',
          gameMode: wager.getCurrentFeatureId(),
        }
      );
      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureUpdateCounter,
        {
          counterValue: fsRemaining,
          counterLabel: i18n.get('free_spins_uc'),
        }
      );
    }

    await reels.cascadeSymbols(positions, nextSpin.reels, duration);

    this.complete();
  }
}
