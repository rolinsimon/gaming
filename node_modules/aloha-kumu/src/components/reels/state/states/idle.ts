import { ReelState } from '@kumu/components/reels/state/reel-state';
import { BaseReelEvent } from '@kumu/services/services-enums';

export class IdleReelState extends ReelState {
  protected pendingResolve: () => void;

  public async onEnter(): Promise<void> {
    void super.onEnter();
    await new Promise((resolve: (value?: unknown) => void) => {
      this.pendingResolve = resolve;
      this.reel.setSpinning(false);
      this.events.router.emit(BaseReelEvent.onReelComplete, { reel: this.reel });
      // Open-ended await
    });
  }

  public async onExit(): Promise<void> {
    this.pendingResolve();
    this.reel.setSpinning(true);
    this.events.router.emit(BaseReelEvent.onReelStarting, { reel: this.reel });
  }
}
