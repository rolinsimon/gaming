import { KumuSymbolBehaviour } from '@kumu/components/reels/symbol/symbol-props';
import { KumuWaysWin } from '@kumu/services/comms/data/wins/kumu-ways-win';
import { KumuMultiplierSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { IHighlightSymbolsStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { promiseChain, promiseSet } from '@kumu/utils';

export class HighlightSymbolsState extends State<IHighlightSymbolsStateProps> {
  public async onEnter(): Promise<void> {
    const currentSpin = this.getCurrentSpin();

    /**
     * Win highlights (Royals or Fruits part of a Ways Win)
     */
    const applicableWins = currentSpin.wins
      .filter((win) => win.positions !== undefined)
      .filter((win) => win instanceof KumuWaysWin);

    const chainFuncs: (() => Promise<void>)[] = [];

    applicableWins.forEach((win) => {
      const highlight: KumuMultiplierSymbolPosition[] = win.positions.map(
        (position) => ({
          position,
          symbolId: win.symbol,
          multiplier: win.payout.multiplier,
        }),
      );

      const setFuncs: (() => Promise<void>)[] = highlight.map(
        (highlightPos: KumuMultiplierSymbolPosition) => () =>
          this.animationAdapter.symbolExecuteBehaviour(
            highlightPos,
            KumuSymbolBehaviour.HIGHLIGHT,
          ),
      );

      chainFuncs.push(() => promiseSet(setFuncs));
    });

    await promiseChain(chainFuncs);

    this.complete();
  }
}
