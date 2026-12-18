import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { registry } from '@kumu/registry/registry';
import { ReelsComponentEvent } from '@kumu/services/services-enums';
import { State } from '@kumu/services/state/state';

export class SpinningState extends State {
  public async onEnter(): Promise<void> {
    this.eventsService.router.once(
      ReelsComponentEvent.onSpinComplete,
      this.onSpinComplete,
      this
    );
  }

  protected onSpinComplete(): void {
    const reels = registry.getComponent(ReelsComponent);
    const currentSpin = this.getCurrentSpin();
    const symbols: string[][] = currentSpin.reels.map((reel) => reel.symbols);
    reels.setSymbols(symbols);
    this.complete();
  }
}
