import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { hsDecodeGrid } from '@hacksaw/services/comms/parsers/response/hs-decode-grid';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolId } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { KumuWheelWin } from '@kumu/services/comms/data/wins/kumu-wheel-win';
import { KumuActivationData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { KumuWinData } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { ChompKumuInitResponse } from './chomp-hs-casino-init-response-parser';
import {
  ActivationsEffectsKindType,
  ChompActionEventType,
} from './chomp-hs-casino-wager-response-parser';

export const hsParseChompMaxWinWheel = (
  actions: HacksawCasino.Wager.Action[],
  wheelWinAction: HacksawCasino.Wager.Action,
  beltGrid: string,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
): { wins: KumuWinData[]; activations: KumuActivationData[] } => {
  const wins: KumuWinData[] = [];
  const activations: KumuActivationData[] = [];
  const ids = hsDecodeGrid(beltGrid);

  const financial = registry.getService(GameSettingsService).getFinancial();

  const comms = registry.getService(CommsService);
  const response = comms.gameSession().initRecord()
    ?.response as ChompKumuInitResponse;
  const wheels = response.wheels;

  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== ChompActionEventType.MAXWIN_WHEEL_BOOSTER) {
      return;
    }
    const { boosterPos, wheelResult } = action.data;
    const kumuPos = parseInt(boosterPos as string);
    const symbolId = hacksawCasinoSymbolMap[ids[kumuPos]];
    const symbolPos = {
      reelType: KumuReelType.BoosterBeltReel,
      reelIndex: 0,
      symbolIndex: kumuPos,
      symbolId: symbolId,
    };

    activations.push({
      symbol: symbolId,
      position: symbolPos,
      mode: 'station',
      effects: [{ kind: ActivationsEffectsKindType.WHEEL }],
    });

    const wheelWin = new KumuWheelWin();
    const currentWheel = wheels.find((wheel) => {
      return wheel.name === wheelResult.data.name;
    });
    const prizes = currentWheel.wheel.map((sector) => {
      return parseInt(sector.data.value);
    });

    wheelWin.wheel = {
      prizeMultiplier: parseInt(wheelResult.data.result.value),
      prizes: prizes,
      resultIndex: parseInt(wheelResult.data.stop),
      sectorCount: prizes.length,
    };

    const winValue = financial.applyCoinValueOnWinnings(
      parseFloat(wheelResult.data.result.value),
    );

    const fixedAct = (winValue ?? 0).toFixed(2);
    const actualWinAmount = parseFloat(fixedAct);
    wheelWin.payout = {
      multiplier: 1,
      amount: actualWinAmount,
      rawPay: actualWinAmount,
      groupCount: 1,
    };
    wins.push(wheelWin);
  });
  return { wins: wins, activations: activations };
};
