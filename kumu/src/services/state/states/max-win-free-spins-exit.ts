import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { State } from '@kumu/services/state/state';

export class MaxWinFreeSpinsExitState extends State {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    if (wager.isFreeSpinsRound()) {
      const spin = wager.getLastSpin();
      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureRoundCompleted,
        {
          winAmount: spin.getTotalWin(),
        }
      );
      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureUpdateTotalWin,
        {
          totalWin: wager.getCurrentWin(),
        }
      );
      this.eventsService.router.emit(OutgoingVendorEvent.onFeatureExit, {
        featureName: wager.getCurrentFeatureId(),
      });
    }

    this.complete();
  }
}
