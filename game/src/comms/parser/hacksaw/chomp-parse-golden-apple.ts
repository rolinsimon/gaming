import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import {
  KumuSpinType,
  KumuWagerResponse,
} from '@kumu/services/comms/data/kumu-wager-response';
import { KumuFreeSpinRetrigger } from '@kumu/services/comms/data/wins/kumu-free-spin-retrigger';
import { KumuActivationData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { KumuWinData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import {
  ActivationsEffectsKindType,
  ChompActionEventType,
} from './chomp-hs-casino-wager-response-parser';

export const hsParseChompGoldenApple = (
  actions: HacksawCasino.Wager.Action[],
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  data: KumuWagerResponse,
): { wins: KumuWinData[]; activations: KumuActivationData[] } => {
  const wins: KumuWinData[] = [];
  const activations: KumuActivationData[] = [];
  const isInFs = data.wager.spin.some((spin: KumuSpinType) => {
    return spin instanceof KumuFreeSpin;
  });

  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== ChompActionEventType.GOLDEN_APPLE_BOOSTER) {
      return;
    }
    const freeSpinRetrigger = new KumuFreeSpinRetrigger();
    const { s: scatters, i: id, boosterPos } = action.data;

    freeSpinRetrigger.freeSpinsAwarded = isInFs ? parseInt(scatters) : 0;
    freeSpinRetrigger.symbol = hacksawCasinoSymbolMap[parseInt(id as string)];

    const symbolPos = {
      reelType: KumuReelType.BoosterBeltReel,
      reelIndex: 0,
      symbolIndex: parseInt(boosterPos),
      symbolId: freeSpinRetrigger.symbol,
    };
    freeSpinRetrigger.positions = [symbolPos];
    symbolPos.symbolId = freeSpinRetrigger.symbol;
    activations.push({
      symbol: 'GA',
      position: symbolPos,
      mode: 'station',
      effects: [
        {
          kind: ActivationsEffectsKindType.FREESPINS,
          amount: freeSpinRetrigger.freeSpinsAwarded,
        },
      ],
    });

    wins.push(freeSpinRetrigger);
  });

  return { wins: wins, activations: activations };
};
