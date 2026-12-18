import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { registry } from '@kumu/registry/registry';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import DataEventType = HacksawCasino.Wager.DataEventType;

export const hsParsePayout = (
  actions: HacksawCasino.Wager.Action[],
  data: KumuWagerResponse,
): void => {
  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== DataEventType.ACTION_PAYOUT) {
      return;
    }

    const financial = registry.getService(GameSettingsService).getFinancial();
    const winValue = financial.applyCoinValueOnWinnings(
      parseFloat(action.data.winAmount) / 100,
    );
    const fixedAct = (winValue ?? 0).toFixed(2);
    const actualWinAmount = parseFloat(fixedAct);

    data.gamble.response = {
      amountTo: actualWinAmount,
      isGambleWin: action.data.winAmount !== '0',
    };
  });
};
