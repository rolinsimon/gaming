import { KumuWheelWin } from '@kumu/services/comms/data/wins/kumu-wheel-win';
import { State } from '@kumu/services/state/state';

export class IsWheelState extends State {
  public async onEnter(): Promise<void> {
    const hasWheel = this.getCurrentSpin().hasWinsOfType(KumuWheelWin);
    if (hasWheel) {
      this.complete();
    } else {
      this.alternate();
    }
  }
}
