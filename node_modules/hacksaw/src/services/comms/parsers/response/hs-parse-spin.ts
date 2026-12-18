import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import {
  KumuReelData,
  KumuSymbolPosition,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { randomRangeInt } from '@kumu/utils';
import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { hsParseGrid } from './hs-parse-grid';

export const hsParseSpin = (
  data: KumuWagerResponse,
  event: HacksawCasino.Wager.Event,
  SpinClass = KumuSpin,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>
): void => {
  const kumuSpin = new SpinClass();

  // if (SpinClass === KumuFreeSpin) {
  //   const fsSpin = kumuSpin as KumuFreeSpin;
  //   const fsIndex = data.wager.spin.filter(
  //     (spin) => spin instanceof KumuFreeSpin
  //   ).length;

  //   const fsWins = data.wager.spin
  //     .map((spin) =>
  //       spin.wins.filter(
  //         (win) =>
  //           win instanceof KumuFreeSpinWin ||
  //           win instanceof KumuFreeSpinRetrigger
  //       )
  //     )
  //     .flat();

  //   const fsAwarded = fsWins.reduce(
  //     (prev: number, curr: KumuFreeSpinWin) => prev + curr.freeSpinsAwarded,
  //     0
  //   );

  //   fsSpin.freeSpins.index = fsIndex;
  //   fsSpin.freeSpins.total = fsAwarded;
  //   fsSpin.freeSpins.remaining = fsAwarded - fsIndex - 1;
  // }

  const { grid, reelSet, stops, actions } = event.c;
  const gridSymbols = hsParseGrid(
    grid,
    actions,
    hacksawCasinoSymbolMap,
    symPosFromGridIndex
  );

  gridSymbols.forEach((symbols: string[], reelIndex: number) => {
    const reelType =
      reelIndex === 0 ? KumuReelType.BoosterBeltReel : KumuReelType.StandardReel;
    const stopIndex = stops?.[reelIndex] || randomRangeInt(0, 1000);
    reelIndex =
      reelType === KumuReelType.BoosterBeltReel ? reelIndex : reelIndex - 1;

    const kumuReel: KumuReelData = {
      reelType,
      reelIndex,
      reelSet,
      stopIndex: Number(stopIndex),
      symbols,
    };
    kumuSpin.reels.push(kumuReel);
  });

  data.wager.spin.push(kumuSpin);
};
