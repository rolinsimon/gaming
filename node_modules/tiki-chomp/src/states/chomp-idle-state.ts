import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { IdleState } from '@kumu/services/state/states/idle';

export class ChompIdleState extends IdleState {
  public async onExit(): Promise<void> {
    this.animationAdapter.sceneClearFreeSpinsTrail();
    await super.onExit();
  }

  public async onEnter(): Promise<void> {
    this.eventsService.router.emit(
      OutgoingVendorEvent.onFeatureUpdateTotalWin,
      {
        totalWin: 0,
      },
    );
    super.onEnter();
  }
}
