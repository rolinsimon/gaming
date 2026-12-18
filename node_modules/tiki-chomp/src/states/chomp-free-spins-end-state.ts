import { registry } from '@kumu/registry/registry';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { FreeSpinsEndState } from '@kumu/services/state/states/free-spins-end';

/**
 * Free spins end board. After a gamble it shows the gamble result, including
 * a zero win on a loss.
 */
export class ChompFreeSpinsEndState extends FreeSpinsEndState {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    const gamble = wager.gamble;
    const gambled =
      gamble?.response !== undefined &&
      gamble.response.amountTo !== gamble.request?.amountFrom;
    if (!gambled) {
      await super.onEnter();
      return;
    }
    const localisation = registry.getService(LocalisationService);
    const totalWin = localisation.toMoney(gamble.response.amountTo);
    if (this.properties.skipPopup !== true) {
      await this.animationAdapter.freeSpinsEnd({
        awarded: wager.getFreeSpinsTotal(),
        totalWin,
      });
    }
    await this.animationAdapter.freeSpinsExit({ totalWin });
    this.complete();
  }
}
