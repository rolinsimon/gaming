import { ChompSymbolId } from '@game/setup/hacksaw/chomp-hs-symbol-map';
import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuSpinType } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuActivationData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { Log } from '@kumu/utils';
import {
  ActivationsEffectsKindType,
  ChompActionEventType,
} from './chomp-hs-casino-wager-response-parser';

export const hsParseChompLowRemoves = (
  actions: HacksawCasino.Wager.Action[],
  lastSpin: KumuSpinType,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
): { activations: KumuActivationData[] } => {
  const activations: KumuActivationData[] = [];
  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== ChompActionEventType.LOW_REMOVE_BOOSTER) {
      return;
    }
    const { boosterPos, i: id } = action.data;

    const symbolId = hacksawCasinoSymbolMap[parseInt(id as string)];
    let removedSymbol;
    if (symbolId === ChompSymbolId.RemoveQueen) {
      removedSymbol = KumuSymbolId.Queen;
    } else if (symbolId === ChompSymbolId.RemoveKing) {
      removedSymbol = KumuSymbolId.King;
    } else if (symbolId === ChompSymbolId.RemoveAce) {
      removedSymbol = KumuSymbolId.Ace;
    } else {
      Log.throw('[hsParseChompLowRemoves] Unknowed id for low remove action');
    }
    const symbolPos = {
      reelType: KumuReelType.BoosterBeltReel,
      reelIndex: 0,
      symbolIndex: parseInt(boosterPos),
      symbolId: removedSymbol,
    };

    activations.push({
      symbol: symbolId,
      position: symbolPos,
      mode: 'station',
      effects: [
        {
          kind: ActivationsEffectsKindType.SYMBOL_REMOVAL,
          symbol: removedSymbol,
        },
      ],
    });
    if (!lastSpin.features.removedSymbols) {
      lastSpin.features.removedSymbols = [];
    }
    lastSpin.features.removedSymbols.push(removedSymbol);
  });
  return { activations: activations };
};
