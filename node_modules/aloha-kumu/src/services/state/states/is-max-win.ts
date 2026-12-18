import { KumuMaxWin } from '@kumu/services/comms/data/wins/kumu-max-win';
import { State } from '@kumu/services/state/state';

export class IsMaxWinState extends State {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    const isMaxWin = wager.getCurrentSpin().hasWinsOfType(KumuMaxWin);

    if (isMaxWin) {
      this.complete();
    } else {
      this.alternate();
    }
    Promise.resolve();
  }
}