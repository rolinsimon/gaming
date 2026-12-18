import { Chomp3DAnimationAdapter } from '@3d/components/chomp-3d-animation-adapter';
import { FreeSpinsAwardState } from '@kumu/services/state/states/free-spins-award';

export class ChompFreeSpinsAwardState extends FreeSpinsAwardState {
  public async onExit(): Promise<void> {
    const spin = this.getCurrentWagerResponse().getCurrentSpin();
    const currentMultiplier = spin.features.globalMultiplier?.current ?? 1;
    if (currentMultiplier !== 1) {
      (this.animationAdapter as Chomp3DAnimationAdapter).applyMultipliers(
        currentMultiplier,
      );
    }
  }
}
