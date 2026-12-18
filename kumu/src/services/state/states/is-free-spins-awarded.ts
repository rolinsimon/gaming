import { State } from '@kumu/services/state/state';

export class IsFreeSpinsAwardedState extends State {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    if (!wager.isInFreeSpins() && wager.getFreeSpinsAwarded()) {
      this.complete();
    } else {
      this.alternate();
    }
  }
}
