import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuFreeSpinRetrigger } from '@kumu/services/comms/data/wins/kumu-free-spin-retrigger';
import {
  KumuSymbolPosition,
  KumuWinData,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { hsDecodeGrid } from './hs-decode-grid';
import { hsMaskToKumuPositions } from './hs-mask-to-kumu-symbol-positions';

export const hsParseFreeSpinsExtra = (
  actions: HacksawCasino.Wager.Action[],
  encodedString: string,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
  mbRemap: Record<string, number>
): KumuWinData[] => {
  const wins: KumuWinData[] = [];
  const ids = hsDecodeGrid(encodedString);

  actions.forEach((action: HacksawCasino.Wager.Action) => {
    const freeSpinRetrigger = new KumuFreeSpinRetrigger();
    freeSpinRetrigger.freeSpinsAwarded = parseInt(action.data.s);
    freeSpinRetrigger.symbol = 'R';

    freeSpinRetrigger.positions = hsMaskToKumuPositions(
      action.data.h,
      ids,
      hacksawCasinoSymbolMap,
      symPosFromGridIndex,
      mbRemap
    );
    freeSpinRetrigger.positions.forEach((position: KumuSymbolPosition) => {
      position.symbolId = 'R';
    });

    wins.push(freeSpinRetrigger);
  });

  return wins;
};
