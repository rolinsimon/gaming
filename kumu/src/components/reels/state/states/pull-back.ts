import { ReelState } from '@kumu/components/reels/state/reel-state';
import { IPullBackReelStateProps } from '@kumu/components/reels/state/spin-machine-props';

export class PullBackReelState extends ReelState<IPullBackReelStateProps> {

  public async onEnter(): Promise<void> {
    await super.onEnter();

    const properties = this.getAnimProps();
    const { delay, moveBy, duration, ease } = properties;
    await this.abortGroup.delay(delay);
    await this.abortGroup.chain([
      () => this.reel.moveBy(moveBy, duration, ease),
    ]);
    this.complete();
  }
}
