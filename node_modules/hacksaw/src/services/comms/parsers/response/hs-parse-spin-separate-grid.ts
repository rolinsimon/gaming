import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import {
  KumuReelData,
  KumuSymbolPosition,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { randomRangeInt } from '@kumu/utils';
import { hsDecodeGrid } from './hs-decode-grid';
import { hsParseGrid } from './hs-parse-grid';
import DataEventType = HacksawCasino.Wager.DataEventType;

export const hsParseSpinSeparateGrid = (
  data: KumuWagerResponse,
  event: HacksawCasino.Wager.Event,
  SpinClass = KumuSpin,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
): void => {
  const kumuSpin = new SpinClass();

  const { grid, reelSet, stops, actions } = event.c;
  const gridSymbols = hsParseGrid(
    grid,
    actions,
    hacksawCasinoSymbolMap,
    symPosFromGridIndex,
  );

  actions.forEach((action: HacksawCasino.Wager.Action, indexAction) => {
    if (action.at === DataEventType.EVENT_SPIN_BELT) {
      const stopIndex = stops?.[indexAction] || randomRangeInt(0, 1000);

      const ids = hsDecodeGrid(action.data.g);

      const kumuIds: string[] = [];
      ids.forEach((id) => {
        kumuIds.push(hacksawCasinoSymbolMap[id]);
      });
      const kumuReel: KumuReelData = {
        reelType: KumuReelType.BoosterBeltReel,
        reelIndex: indexAction,
        reelSet,
        stopIndex: Number(stopIndex),
        symbols: kumuIds,
      };
      kumuSpin.reels.push(kumuReel);
    }
  });

  gridSymbols.forEach((symbols: string[], reelIndex: number) => {
    const reelType =
      reelIndex === 0
        ? KumuReelType.BoosterBeltReel
        : KumuReelType.StandardReel;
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
