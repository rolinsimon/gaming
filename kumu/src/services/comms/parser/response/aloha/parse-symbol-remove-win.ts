import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuSymbolRemovalWin } from '@kumu/services/comms/data/wins/kumu-symbol-removal-win';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export function parseSymbolRemoveWin(
  data: KumuWagerResponse,
  msgEventData: SC.MessageEventData
): void {
  if (data.wager.spin.length === 0) {
    return;
  }
  const spin = data.wager.spin[data.wager.spin.length - 1];
  const symbolRemovalWin = new KumuSymbolRemovalWin();
  symbolRemovalWin.direction = KumuWinDirection.LEFT_TO_RIGHT;
  symbolRemovalWin.symbol = msgEventData.eventValue;
  symbolRemovalWin.ofAKind = 1;
  symbolRemovalWin.payout = {
    multiplier: 1,
    amount: 0,
    rawPay: 0,
    groupCount: 0,
  };
  symbolRemovalWin.positions = [];
  const kumuReelPositions: {
    reelIndex: number;
    reelType: KumuReelType;
    symbols: string[];
  }[] = spin.reels.map((r) => ({
    reelIndex: r.reelIndex,
    reelType: r.reelType,
    symbols: r.symbols,
  }));
  const validIdxs = {
    BoosterBeltReel: [-6, -5, -4, -3, -2, -1, 0, 1, 2],
    StandardReel: [-1, 0, 1, 2],
  };
  kumuReelPositions.forEach((pos) => {
    pos.symbols.forEach((sym, i) => {
      if (sym === msgEventData.eventValue) {
        const symIdx =
          pos.reelType === KumuReelType.BoosterBeltReel ? i - 6 : i - 1;
        if (validIdxs[pos.reelType].includes(symIdx)) {
          symbolRemovalWin.positions.push({
            reelIndex: pos.reelIndex,
            reelType: pos.reelType,
            symbolIndex: symIdx,
          });
        }
      }
    });
  });
  spin.wins.push(symbolRemovalWin);
}
