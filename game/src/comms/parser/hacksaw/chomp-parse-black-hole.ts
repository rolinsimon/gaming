import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuActivationData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { ChompActionEventType } from './chomp-hs-casino-wager-response-parser';

export const hsParseChompBlackHole = (
  actions: HacksawCasino.Wager.Action[],
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
): { activations: KumuActivationData[] } => {
  const activations: KumuActivationData[] = [];

  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== ChompActionEventType.BLACK_HOLE_BOOSTER) {
      return;
    }
    const { p, i } = action.data;
    const symbolId = hacksawCasinoSymbolMap[parseInt(i as string)];
    const symbolPos = {
      reelType: KumuReelType.BoosterBeltReel,
      reelIndex: 0,
      symbolIndex: parseInt(p as string),
      symbolId: symbolId,
    };

    activations.push({
      symbol: symbolId,
      position: symbolPos,
      mode: 'station',
      effects: [],
    });
  });
  return { activations: activations };
};
