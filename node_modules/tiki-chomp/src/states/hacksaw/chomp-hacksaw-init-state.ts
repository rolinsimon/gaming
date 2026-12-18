import { applyChompNonWinningSymbols } from '@game/states/helpers/apply-chomp-non-winning-symbols';
import { HacksawInitState } from '@hacksaw/states/hs-init';

export class ChompHacksawInitState extends HacksawInitState {
  protected applyNonWinningSymbols(): void {
    applyChompNonWinningSymbols();
  }
}
