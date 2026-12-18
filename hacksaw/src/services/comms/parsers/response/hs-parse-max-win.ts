import { KumuMaxWin } from '@kumu/services/comms/data/wins/kumu-max-win';
import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';

export const hsParseMaxWin = (event: HacksawCasino.Wager.Event): KumuMaxWin => {
  const maxWin = new KumuMaxWin();
  maxWin.payout = {
    groupCount: 0,
    multiplier: 1,
    amount: parseFloat(event.awa),
    rawPay: parseFloat(event.awa),
  };
  return maxWin;
};