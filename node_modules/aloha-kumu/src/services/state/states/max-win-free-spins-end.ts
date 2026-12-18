import { registry } from '@kumu/registry/registry';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { State } from '@kumu/services/state/state';

export class MaxWinFreeSpinsEndState extends State {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    if (wager.isFreeSpinsRound()) {
      const nTotalWin = wager.getTotalWin();
      const localisation = registry.getService(LocalisationService);
      const totalWin = localisation.toMoney(nTotalWin);

      await this.animationAdapter.freeSpinsExit({ totalWin });
    }

    this.complete();
  }
}
