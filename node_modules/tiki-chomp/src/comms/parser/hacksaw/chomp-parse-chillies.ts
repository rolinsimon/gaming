import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuSpinType } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuActivationData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import {
  ActivationsEffectsKindType,
  ChompActionEventType,
} from './chomp-hs-casino-wager-response-parser';

export const hsParseChompChillies = (
  actions: HacksawCasino.Wager.Action[],
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  lastSpin: KumuSpinType,
): { activations: KumuActivationData[] } => {
  const activations: KumuActivationData[] = [];
  const previousGM = lastSpin.features?.globalMultiplier ?? {
    previous: undefined,
    delta: 0,
    current: 1,
  };
  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== ChompActionEventType.CHILLI_BOOSTER) {
      return;
    }
    const {
      boosterPos,
      i: id,
      // rarity,
      oldGlobalM,
      newGlobalM,
      m,
    } = action.data;
    const oldM = parseInt(oldGlobalM);
    const newM = parseInt(newGlobalM);
    const multiplier = parseInt(m);

    const symbolId = hacksawCasinoSymbolMap[parseInt(id as string)];
    const symbolPos = {
      reelType: KumuReelType.BoosterBeltReel,
      reelIndex: 0,
      symbolIndex: parseInt(boosterPos),
      symbolId: symbolId,
    };

    activations.push({
      symbol: symbolId,
      position: symbolPos,
      mode: 'station',
      effects: [
        {
          kind: ActivationsEffectsKindType.MULTIPLIER_DELTA,
          amount: multiplier,
        },
      ],
    });
    const previous =
      previousGM.previous !== undefined
        ? Math.min(oldM, previousGM.previous)
        : oldM;
    const current = Math.max(newM, previousGM.current);

    lastSpin.features.globalMultiplier = {
      previous: previous,
      delta: current - previous,
      current: current,
    };
  });
  return { activations: activations };
};
