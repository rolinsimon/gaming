import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { State } from '@kumu/services/state/state';

export class IsFreeSpinsEndState extends State {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    if (wager.isInFreeSpins() && wager.getFreeSpinsRemainingPostSpin() === 0) {
      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureRoundCompleted,
        {
          winAmount: wager.getCurrentSpin().getTotalWin(),
        },
      );

      this.eventsService.router.emit(OutgoingVendorEvent.onFeatureExit, {
        featureName: wager.getCurrentFeatureId(),
      });

      this.complete();
    } else {
      this.alternate();
    }
  }
}
