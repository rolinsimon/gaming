import { registry } from '@kumu/registry/registry';
import { KumuFreeSpinWin } from '@kumu/services/comms/data/wins/kumu-free-spin-win';
import { KumuWinData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';

export const hsParseFreeSpinsWin = (
  event: HacksawCasino.Wager.Event
): KumuWinData[] => {
  const wins: KumuWinData[] = [];

  const i18n = registry.getService(i18nService);
  const bonuses = registry
    .getService(GameSettingsService)
    .getBuyBonus()
    .getBonuses();
  const index = bonuses.findIndex(
    (bonus) => bonus.bonusGameId === event.c.bonusFeatureWon
  );

  const freeSpinWin = new KumuFreeSpinWin();
  freeSpinWin.freeSpinsAwarded = parseInt(event.c.bonusFeatureCount);
  freeSpinWin.bonusGameId = event.c.bonusFeatureWon;
  freeSpinWin.bonusGameName = i18n.get(bonuses[index].name);
  wins.push(freeSpinWin);

  return wins;
};
