import { ChompWinCeremony } from '@game/components/chomp-win-ceremony';
import { ShowWinCeremonyState } from '@kumu/services/state/states/show-win-ceremony';

/**
 * Round-end win. A big win the drops already celebrated is not replayed; a
 * higher tier reached since then continues the board from where it stopped.
 * Wins added after the drops (wheel, gamble) can still reach the threshold here.
 * Free spins rounds skip it: the win component showed each spin's own win,
 * and the free spins end board shows the round total.
 */
export class ChompShowWinCeremonyState extends ShowWinCeremonyState {
  protected async playWin(totalWin: number): Promise<void> {
    const winCeremony = this.winCeremony as ChompWinCeremony;
    if (this.getCurrentWagerResponse().isFreeSpinsRound()) {
      return;
    }

    if (winCeremony.isBigWin(totalWin)) {
      await winCeremony.showCeremony(
        totalWin,
        undefined,
        undefined,
        winCeremony.hasCelebratedBigWin()
          ? winCeremony.getCelebratedValue()
          : 0,
      );
      return;
    }

    // if (winCeremony.hasCelebratedBigWin()) {
    //   return;
    // }

    // await winCeremony.showIndividualWin(totalWin);
  }
}
