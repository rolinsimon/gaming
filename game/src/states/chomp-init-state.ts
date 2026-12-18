import { applyChompNonWinningSymbols } from '@game/states/helpers/apply-chomp-non-winning-symbols';
import { InitState } from '@kumu/services/state/states/init';

export class ChompInitState extends InitState {
  protected applyNonWinningSymbols(): void {
    applyChompNonWinningSymbols();
  }
}
