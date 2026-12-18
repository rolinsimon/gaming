import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { hsDecodeGrid } from '@hacksaw/services/comms/parsers/response/hs-decode-grid';
import { hsMaskToKumuPositions } from '@hacksaw/services/comms/parsers/response/hs-mask-to-kumu-symbol-positions';
import { KumuSymbolId } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { KumuLinesWin } from '@kumu/services/comms/data/wins/kumu-lines-win';
import {
  KumuSymbolPosition,
  KumuWinData,
  KumuWinDirection,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';

export const chompParseWinsLines = (
  gridWinActions: HacksawCasino.Wager.Action[],
  encodedString: string,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
  mbRemap: Record<string, number>,
  currentMultiplier: number = 1,
): KumuWinData[] => {
  const wins: KumuWinData[] = [];
  const ids = hsDecodeGrid(encodedString);
  gridWinActions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at === 'gridwin' || action.at === 'npgw') {
      const { symbol, mask, count, winAmount } = action.data;

      const financial = registry.getService(GameSettingsService).getFinancial();

      const winValue = financial.applyCoinValueOnWinnings(
        (parseFloat(winAmount) * currentMultiplier) / 100,
      );

      const fixedAct = (winValue ?? 0).toFixed(2);
      const actualWinAmount = parseFloat(fixedAct);

      const baseWinValue = financial.applyCoinValueOnWinnings(
        parseFloat(winAmount) / 100,
      );
      const fixedbase = (baseWinValue ?? winValue ?? 0).toFixed(2);
      const actualBaseWinAmount = parseFloat(fixedbase);

      const linesWin = new KumuLinesWin();
      linesWin.direction = KumuWinDirection.LEFT_TO_RIGHT;
      linesWin.positions = hsMaskToKumuPositions(
        mask,
        ids,
        hacksawCasinoSymbolMap,
        symPosFromGridIndex,
        mbRemap,
      );
      linesWin.symbol = hacksawCasinoSymbolMap[symbol];
      linesWin.ofAKind = parseInt(count);
      linesWin.payout = {
        multiplier: currentMultiplier,
        amount: actualWinAmount,
        rawPay: actualBaseWinAmount,
        groupCount: parseInt(count),
      };
      wins.push(linesWin);
    }
  });
  return wins;
};
