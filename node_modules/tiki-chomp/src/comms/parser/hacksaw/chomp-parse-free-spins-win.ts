import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { registry } from '@kumu/registry/registry';
import { KumuSpinType } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuFreeSpinWin } from '@kumu/services/comms/data/wins/kumu-free-spin-win';
import { KumuWinData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';

export const chompParseFreeSpinsWin = (
  event: HacksawCasino.Wager.Event,
  lastSpin: KumuSpinType,
): KumuWinData[] => {
  const previousGM = lastSpin.features?.globalMultiplier ?? {
    previous: 1,
    delta: 0,
    current: 0,
  };
  const wins: KumuWinData[] = [];

  const i18n = registry.getService(i18nService);
  const bonuses = registry
    .getService(GameSettingsService)
    .getBuyBonus()
    .getBonuses();
  const index = bonuses.findIndex(
    (bonus) => bonus.bonusGameId === event.c.bonusFeatureWon,
  );
  if (['fs_3', 'fs_4'].includes(event.c.bonusFeatureWon)) {
    const previous = previousGM.previous;
    const current = 5;

    lastSpin.features.globalMultiplier = {
      previous: previous,
      delta: current - previous,
      current: current,
    };
  }

  const freeSpinWin = new KumuFreeSpinWin();
  freeSpinWin.freeSpinsAwarded = parseInt(event.c.bonusFeatureCount);
  freeSpinWin.bonusGameId = event.c.bonusFeatureWon;
  freeSpinWin.bonusGameName = i18n.get(bonuses[index].name);
  wins.push(freeSpinWin);

  return wins;
};
