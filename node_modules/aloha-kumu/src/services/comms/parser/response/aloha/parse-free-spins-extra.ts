import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuFreeSpinRetrigger } from '@kumu/services/comms/data/wins/kumu-free-spin-retrigger';
import { KumuWinData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';

export function parseFreeSpinsExtra(
  msgEventData: SC.MessageEventData
): KumuWinData[] {
  const wins: KumuWinData[] = [];

  const freeSpinRetrigger = new KumuFreeSpinRetrigger();
  freeSpinRetrigger.bonusGameId = 'free-spins-extra';
  freeSpinRetrigger.freeSpinsAwarded = parseInt(msgEventData.eventValue);
  freeSpinRetrigger.symbol = 'R';
  freeSpinRetrigger.positions = [
    {
      reelType: KumuReelType.BoosterBeltReel,
      reelIndex: 0,
      symbolIndex: -1,
    },
  ];

  wins.push(freeSpinRetrigger);

  return wins;
}
