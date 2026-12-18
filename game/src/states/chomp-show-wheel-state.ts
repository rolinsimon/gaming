import { ChompAnimationAdapter } from '@game/components/chomp-animation-adapter';
import { chompWinCeremonyProps } from '@game/setup/props/chomp-win-ceremony-props';
import { payChompWin } from '@game/states/helpers/pay-chomp-win';
import { KumuWheelWin } from '@kumu/services/comms/data/wins/kumu-wheel-win';
import { ShowWheelState } from '@kumu/services/state/states/show-wheel';
import { promiseChain } from '@kumu/utils';

/**
 * Spins the max win wheel, then counts its prize up (with the board from a
 * big-win tier) while the view is still at the wheel, then returns to the mask.
 */
export class ChompShowWheelState extends ShowWheelState {
  declare animationAdapter: ChompAnimationAdapter;

  public async onEnter(): Promise<void> {
    const wins = this.getCurrentSpin().getWinsOfType(KumuWheelWin);
    await this.animationAdapter.showWheelPopup();
    await promiseChain(
      wins.map((win, index) => {
        if (win?.wheel !== undefined) {
          win.wheel.isFirstSpin = index === 0;
          return () => this.spinTheWheel(win);
        }
      }),
    );
    await this.animationAdapter.returnToMask();
    this.complete();
  }

  public async spinTheWheel(win: KumuWheelWin): Promise<void> {
    await this.animationAdapter.showWheel(win.wheel);
    const amount = win.payout?.amount ?? 0;
    if (amount > 0) {
      await payChompWin(
        this.getCurrentWagerResponse(),
        amount,
        undefined,
        chompWinCeremonyProps.finalDelay,
        false,
      );
    }
  }
}
