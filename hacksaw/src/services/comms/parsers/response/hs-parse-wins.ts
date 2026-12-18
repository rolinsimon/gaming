import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuSymbolId } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { KumuWaysWin } from '@kumu/services/comms/data/wins/kumu-ways-win';
import {
  KumuSymbolPosition,
  KumuWinData,
  KumuWinDirection,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { hsDecodeGrid } from './hs-decode-grid';
import { hsMaskToKumuPositions } from './hs-mask-to-kumu-symbol-positions';

export const hsParseWinsWays = (
  gridWinActions: HacksawCasino.Wager.Action[],
  encodedString: string,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
  mbRemap: Record<string, number>,
): KumuWinData[] => {
  const wins: KumuWinData[] = [];
  const ids = hsDecodeGrid(encodedString);
  gridWinActions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at === 'gridwin') {
      const {
        symbol,
        mask,
        count,
        ways,
        baseWinAmount,
        winAmount,
        winMultipliers,
      } = action.data;

      const financial = registry.getService(GameSettingsService).getFinancial();

      const winValue = financial.applyCoinValueOnWinnings(
        parseFloat(winAmount) / 100,
      );

      const fixedAct = (winValue ?? 0).toFixed(2);
      const actualWinAmount = parseFloat(fixedAct);

      const baseWinValue = financial.applyCoinValueOnWinnings(
        parseFloat(baseWinAmount) / 100,
      );
      const fixedbase = (baseWinValue ?? winValue ?? 0).toFixed(2);
      const actualBaseWinAmount = parseFloat(fixedbase);

      const waysWin = new KumuWaysWin();
      waysWin.direction = KumuWinDirection.LEFT_TO_RIGHT;
      waysWin.positions = hsMaskToKumuPositions(
        mask,
        ids,
        hacksawCasinoSymbolMap,
        symPosFromGridIndex,
        mbRemap,
      );
      waysWin.symbol = hacksawCasinoSymbolMap[symbol];
      waysWin.ofAKind = parseInt(count);
      waysWin.ways = parseInt(ways);
      waysWin.payout = {
        multiplier: parseInt((winMultipliers?.[0] as string) || '1'),
        amount: actualWinAmount,
        rawPay: actualBaseWinAmount ?? actualWinAmount,
        groupCount: parseInt(count),
      };
      wins.push(waysWin);
    }
  });
  return wins;
};
