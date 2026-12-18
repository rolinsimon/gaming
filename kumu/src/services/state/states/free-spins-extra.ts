import { IFreespinsExtraStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class FreeSpinsExtraState extends State<IFreespinsExtraStateProps> {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    const awarded = wager.getFreeSpinsExtraAwarded();
    const remaining = wager.getFreeSpinsRemainingPreSpin();

    await this.animationAdapter.freeSpinsExtra({ awarded, remaining });

    this.complete();
  }
}
