import { KumuActivationStationData } from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { registry } from '@kumu/registry/registry';
import { KumuSymbolRemovalWin } from '@kumu/services/comms/data/wins/kumu-symbol-removal-win';
import { KumuWaysWin } from '@kumu/services/comms/data/wins/kumu-ways-win';
import {
  KumuMultiplierSymbolPosition,
  KumuSymbolPosition,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { IAnimateActivationStationsStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class AnimateActivationStationsState extends State<IAnimateActivationStationsStateProps> {
  public async onEnter(): Promise<void> {
    const reels = registry.getComponent(ReelsComponent);

    const currentSpin = this.getCurrentSpin();
    const highlight: KumuMultiplierSymbolPosition[] = currentSpin.wins
      .filter((win) => win.positions !== undefined)
      .filter((win) => win instanceof KumuWaysWin)
      .flatMap((win) =>
        win.positions.map((position) => ({
          position,
          symbolId: win.symbol,
          multiplier: win.payout.multiplier,
        })),
      );

    const remove: KumuSymbolPosition[] = currentSpin.wins
      .filter((win) => win.positions !== undefined)
      .filter((win) => win instanceof KumuSymbolRemovalWin)
      .flatMap((win) => win.positions);

    /**
     * Bonus symbols
     */
    const activationStations: KumuActivationStationData[] =
      this.properties.positions.map((asPos) => {
        const symbolId = reels
          .getReel(asPos.reelType, asPos.reelIndex)
          .getSymbol(asPos.symbolIndex)
          .getId();

        const isWin =
          highlight.find(
            (pos) =>
              pos.position.reelType === asPos.reelType &&
              pos.position.reelIndex === asPos.reelIndex &&
              pos.position.symbolIndex === asPos.symbolIndex,
          ) !== undefined;

        const isRemove =
          remove.find(
            (pos) =>
              pos.reelType === asPos.reelType &&
              pos.reelIndex === asPos.reelIndex &&
              pos.symbolIndex === asPos.symbolIndex,
          ) !== undefined;

        return {
          symbolId,
          multiplier: 1,
          position: {
            reelType: KumuReelType.BoosterBeltReel,
            reelIndex: 0,
            symbolIndex: -1,
          },
          isWin,
          isRemove,
        };
      });

    await this.animationAdapter.animateActivationStations({
      activationStations,
    });

    this.complete();
  }
}
