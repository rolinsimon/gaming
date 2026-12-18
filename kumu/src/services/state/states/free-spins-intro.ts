import { IFreeSpinsIntroStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class FreeSpinsIntroState extends State<IFreeSpinsIntroStateProps> {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    const awarded = wager.getFreeSpinsAwarded();
    const remaining = wager.getFreeSpinsRemainingPreSpin();

    await this.animationAdapter.freeSpinsIntro({ awarded, remaining });

    this.complete();
  }
}
