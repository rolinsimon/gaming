import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuMultiplierWin } from '@kumu/services/comms/data/wins/kumu-multiplier-win';
import { KumuWinDirection } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export function parseMultiplierWin(
  data: KumuWagerResponse,
  multiplierUpdate: SC.MultiplierUpdate
): void {
  const wins = data.wager.spin[data.wager.spin.length - 1].wins;

  Object.entries(multiplierUpdate).forEach(([symbol, multiplier]) => {
    const multiplierWin = new KumuMultiplierWin();
    multiplierWin.direction = KumuWinDirection.LEFT_TO_RIGHT;
    multiplierWin.symbol = symbol;
    multiplierWin.ofAKind = 1;
    multiplierWin.payout = {
      multiplier,
      amount: 0,
      rawPay: 0,
      groupCount: 0,
    };
    multiplierWin.positions = [
      {
        reelType: KumuReelType.BoosterBeltReel,
        reelIndex: 0,
        symbolIndex: -1,
      },
    ];
    wins.push(multiplierWin);
  });
}
