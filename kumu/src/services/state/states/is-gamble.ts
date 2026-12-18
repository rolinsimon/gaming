import { State } from '@kumu/services/state/state';

export class IsGambleState extends State {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    const bonusWin = wager.getCurrentWin();
    if (
      wager.gamble !== undefined &&
      ((wager.gamble.request !== undefined &&
        wager.gamble.request.choice !== undefined) ||
        bonusWin > 0)
    ) {
      // if (bonusWin > 0 || wager.gamble !== undefined) {
      this.complete();
    } else {
      this.alternate();
    }
  }
}
