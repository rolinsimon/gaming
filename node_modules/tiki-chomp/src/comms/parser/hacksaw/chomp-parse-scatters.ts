import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { hsDecodeGrid } from '@hacksaw/services/comms/parsers/response/hs-decode-grid';
import { hsMaskToKumuPositions } from '@hacksaw/services/comms/parsers/response/hs-mask-to-kumu-symbol-positions';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuSpinType } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { ChompActionEventType } from './chomp-hs-casino-wager-response-parser';

export const hsParseChompCollectScatter = (
  actions: HacksawCasino.Wager.Action[],
  lastSpin: KumuSpinType,
  encodedString: string,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
  mbRemap: Record<string, number>,
): void => {
  const ids = hsDecodeGrid(encodedString);
  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== ChompActionEventType.COLLECT_SCATTERS) {
      return;
    }
    const { h, v, oldCount, newCount } = action.data;

    const positions = hsMaskToKumuPositions(
      h,
      ids,
      hacksawCasinoSymbolMap,
      symPosFromGridIndex,
      mbRemap,
    );

    lastSpin.features.collectMeter = {
      symbol: positions[0].symbolId,
      position: positions,
      collected: parseInt(v),
      previous: parseInt(oldCount),
      current: parseInt(newCount),
    };
  });
};
