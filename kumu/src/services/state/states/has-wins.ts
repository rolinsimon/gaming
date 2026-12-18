import { State } from '@kumu/services/state/state';

export class HasWinsState extends State {
  public async onEnter(): Promise<void> {
    const currentSpin = this.getCurrentSpin();
    if (currentSpin.hasWinsTransformsOrRemoves()) {
      this.complete();
    } else {
      this.alternate();
    }
  }
}
