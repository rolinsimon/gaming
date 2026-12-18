import { State } from '@kumu/services/state/state';

export class IsFreeSpinsExtraState extends State {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    if (wager.isInFreeSpins() && wager.getFreeSpinsExtraAwarded() > 0) {
      this.complete();
    } else {
      this.alternate();
    }
  }
}
