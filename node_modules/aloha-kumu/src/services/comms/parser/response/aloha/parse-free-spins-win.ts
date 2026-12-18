import { KumuFreeSpinWin } from '@kumu/services/comms/data/wins/kumu-free-spin-win';
import { KumuWinData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export function parseFreeSpinsWin(
  msgEventData: SC.MessageEventData,
  bonusName: string
): KumuWinData[] {
  const wins: KumuWinData[] = [];

  const freeSpinWin = new KumuFreeSpinWin();
  freeSpinWin.freeSpinsAwarded = parseInt(msgEventData.eventValue);
  freeSpinWin.bonusGameId = msgEventData.eventValue;
  freeSpinWin.bonusGameName = bonusName;
  wins.push(freeSpinWin);

  return wins;
}
