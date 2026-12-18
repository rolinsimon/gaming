import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { registry } from '@kumu/registry/registry';
import { KumuSpinType } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuLinesWin } from '@kumu/services/comms/data/wins/kumu-lines-win';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { ChompActionEventType } from './chomp-hs-casino-wager-response-parser';

export const hsParseChompApplyMultiplier = (
  actions: HacksawCasino.Wager.Action[],
  lastSpin: KumuSpinType,
): void => {
  const financial = registry.getService(GameSettingsService).getFinancial();
  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== ChompActionEventType.APPLY_MULTIPLIER) {
      return;
    }
    const { winAmount, m, totalWinSum } = action.data;

    const winValue = financial.applyCoinValueOnWinnings(
      parseFloat(winAmount) / 100,
    );

    const fixedAct = (winValue ?? 0).toFixed(2);
    const actualWinAmount = parseFloat(fixedAct);

    const winValueSum = financial.applyCoinValueOnWinnings(
      parseFloat(totalWinSum) / 100,
    );

    const fixedActSum = (winValueSum ?? 0).toFixed(2);
    const actualWinAmountSum = parseFloat(fixedActSum);

    lastSpin.features.applyMultiplier = {
      totalWin: actualWinAmount,
      totalWinSum: actualWinAmountSum,
      multiplier: parseInt(m),
    };
    payMultipliedLineWins(lastSpin, parseInt(m), actualWinAmountSum);
  });
};

/**
 * `gridwin` amounts are unmultiplied; `totalWinSum` is what the server paid for
 * them. Spread it over the line wins so payout sums match the round total.
 */
const payMultipliedLineWins = (
  spin: KumuSpinType,
  multiplier: number,
  totalWinSum: number,
): void => {
  const lineWins = spin.wins.filter(
    (win): win is KumuLinesWin => win instanceof KumuLinesWin,
  );
  let paid = 0;
  lineWins.forEach((win, index) => {
    const amount =
      index === lineWins.length - 1
        ? totalWinSum - paid
        : win.payout.rawPay * multiplier;
    win.payout.amount = parseFloat(amount.toFixed(2));
    paid += win.payout.amount;
  });
};
