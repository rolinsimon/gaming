import { KumuAnimAdapterRemoveRoyalsData } from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { KumuSymbolBehaviour } from '@kumu/components/reels/symbol/symbol-props';
import { registry } from '@kumu/registry/registry';
import { KumuSymbolRemovalWin } from '@kumu/services/comms/data/wins/kumu-symbol-removal-win';
import { KumuMultiplierSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { IRemoveSymbolsStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { promiseSet } from '@kumu/utils';

export class RemoveSymbolsState extends State<IRemoveSymbolsStateProps> {
  public async onEnter(): Promise<void> {
    const reels = registry.getComponent(ReelsComponent);

    /**
     * Symbol removals (non-winning Royals being removed)
     */
    const currentSpin = this.getCurrentSpin();
    const removes = currentSpin.wins
      .filter((win) => win.positions !== undefined)
      .filter((win) => win instanceof KumuSymbolRemovalWin);

    const positions: KumuMultiplierSymbolPosition[] = removes.flatMap((win) =>
      win.positions.map((position) => ({
        position,
        symbolId: win.symbol,
        multiplier: win.payout.multiplier,
      })),
    );

    const symbolRemoves: (() => Promise<void>)[] = positions.map(
      (highlightPos: KumuMultiplierSymbolPosition) => () =>
        this.animationAdapter.symbolExecuteBehaviour(
          highlightPos,
          KumuSymbolBehaviour.REMOVE,
        ),
    );

    const sceneRemoveData: KumuAnimAdapterRemoveRoyalsData = {
      royals: removes.map((remove) => ({
        symbolId: remove.symbol,
        multiplier: remove.payout.multiplier,
      })),
    };

    await promiseSet([
      ...symbolRemoves,
      () => this.animationAdapter.sceneRemoveRoyals(sceneRemoveData),
    ]);

    reels.getReelsArray().forEach((reel) => {
      reel.getReelStrip().disallow(...removes.map((rem) => rem.symbol));
    });

    this.complete();
  }
}
