import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { registry } from '@kumu/registry/registry';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { CommsEvent, OutgoingVendorEvent } from '@kumu/services/services-enums';
import { CascadeReelsState } from '@kumu/services/state/states/cascade-reels';

export class ChompCascadeReelsState extends CascadeReelsState {
  public async onEnter(): Promise<void> {
    const reels: ReelsComponent = registry.getComponent(ReelsComponent);
    const wager = this.getCurrentWagerResponse();
    const currentSpin = this.getCurrentSpin();
    // const gridPositions =
    //   currentSpin.cascade?.positions ??
    //   currentSpin.wins
    //     .filter((win) => win.positions?.length > 0)
    //     .flatMap((win) => win.positions);
    // const activations = currentSpin.features?.activations ?? [];
    // const blackHoleCollectsBelt = activations.some(
    //   (activation) =>
    //     activation.symbol === 'BH' && activation.mode === 'allVisible',
    // );
    // const stationPositions = blackHoleCollectsBelt
    //   ? [0, 1, 2, 3, 4].map((symbolIndex) => ({
    //       reelType: KumuReelType.BoosterBeltReel,
    //       reelIndex: 0,
    //       symbolIndex,
    //     }))
    //   : activations.map((activation) => activation.position);
    // const positions = uniqueCascadePositions([
    //   ...gridPositions.filter(
    //     (position) => !isMainArrayFreeSpinSymbol(currentSpin, position),
    //   ),
    //   ...stationPositions,
    // ]);
    const positions = [
      ...currentSpin.features.activations.map((station) => {
        return station.position;
      }),
      ...currentSpin.removes.map((remove) => {
        return remove.position;
      }),
    ];

    const nextSpin = this.getNextSpin() || currentSpin;
    const removedSymbolIds = [
      ...(currentSpin.features?.removedSymbols ?? []),
      ...(nextSpin.features?.removedSymbols ?? []),
    ].filter((symbol, index, all) => symbol && all.indexOf(symbol) === index);
    if (removedSymbolIds.length > 0) {
      reels.getReelsArray().forEach((reel) => {
        reel.getReelStrip().disallow(...removedSymbolIds);
      });
    }
    const { duration } = this.getAnimProps();
    this.eventsService.router.emit(
      CommsEvent.onDataIn,
      this.commsService.gameSession().current().response,
    );

    if (wager.isInFreeSpins()) {
      const i18n = registry.getService(i18nService);
      const fsRemaining = wager.getFreeSpinsRemainingPreSpin();

      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureRoundStarted,
        {
          uistate: 'freespins',
          gameMode: wager.getCurrentFeatureId(),
        },
      );
      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureUpdateCounter,
        {
          counterValue: fsRemaining,
          counterLabel: i18n.get('free_spins_uc'),
        },
      );
    }
    await reels.cascadeSymbols(positions, nextSpin.reels, duration);

    this.complete();
  }
}

// function isMainArrayFreeSpinSymbol(
//   spin: {
//     reels: { reelType: string; reelIndex: number; symbols?: string[] }[];
//   },
//   position: { reelType: string; reelIndex: number; symbolIndex: number },
// ): boolean {
//   if (position.reelType !== KumuReelType.StandardReel) {
//     return false;
//   }
//   const reel = spin.reels.find(
//     (entry) =>
//       entry.reelType === KumuReelType.StandardReel &&
//       entry.reelIndex === position.reelIndex,
//   );
//   return reel?.symbols?.[position.symbolIndex] === 'S';
// }

// function uniqueCascadePositions(
//   positions: KumuSymbolPosition[],
// ): KumuSymbolPosition[] {
//   const seen = new Set<string>();
//   return positions.filter((position) => {
//     const key = `${position.reelType}:${position.reelIndex}:${position.symbolIndex}`;
//     if (seen.has(key)) {
//       return false;
//     }
//     seen.add(key);
//     return true;
//   });
// }
