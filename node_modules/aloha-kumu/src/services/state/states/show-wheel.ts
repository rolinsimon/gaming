import { KumuWheelWin } from '@kumu/services/comms/data/wins/kumu-wheel-win';
import { State } from '@kumu/services/state/state';

export class ShowWheelState extends State {
  public async onEnter(): Promise<void> {
    const win = this.getCurrentSpin().getWinsOfType(KumuWheelWin)[0];
    if (win?.wheel !== undefined) {
      await this.animationAdapter.showWheelPopup();

      await this.animationAdapter.showWheel(win.wheel);
    }
    this.complete();
  }
}
