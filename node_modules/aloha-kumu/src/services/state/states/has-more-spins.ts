import { State } from '@kumu/services/state/state';

export class HasMoreSpinsState extends State {
  public async onEnter(): Promise<void> {
    if (this.hasMoreSpins()) {
      this.complete();
    } else {
      this.alternate();
    }
  }
}
