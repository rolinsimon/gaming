import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { hsIndexToKumuPosition } from '@hacksaw/services/comms/parsers/response/hs-mask-to-kumu-symbol-positions';
import { KumuSymbolId } from '@kumu/core-enums';
import {
  KumuCardResult,
  KumuCardResultExtraSpin,
  KumuCardResultFruitMultiplier,
  KumuCardResultRoyalRemove,
  KumuCardResultStationMultiplier,
  KumuCardWin,
} from '@kumu/services/comms/data/wins/kumu-card-win';
import { KumuFreeSpinRetrigger } from '@kumu/services/comms/data/wins/kumu-free-spin-retrigger';
import { KumuPackLuckWin } from '@kumu/services/comms/data/wins/kumu-pack-luck-win';
import { KumuSymbolRemovalWin } from '@kumu/services/comms/data/wins/kumu-symbol-removal-win';
import {
  KumuSymbolPosition,
  KumuWinData,
  KumuWinDirection,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { hsDecodeGrid } from './hs-decode-grid';
import DataEventType = HacksawCasino.Wager.DataEventType;

export interface HsCardData {
  p: string;
  cardRarity: string;
  cardId: string;
  result: HsCardResult;
}
export interface HsCardResult {
  at: string;
  data: HsCardResultData;
}
export interface HsCardResultData {
  v?: string;
  prevLowestId?: string;
  newLowestId?: string;
  i?: string;
  p?: string | string[];
  s?: string;
  m?: string;
  t?: string;
  prevM?: string | string[];
  newM?: string;
}
export interface KumuCardResultMoHook extends KumuCardResult {
  value: string;
}
export interface KumuCardResultFishRemove extends KumuCardResult {
  prevLowestId: string;
  newLowestId: string;
}

export const hsParsePackLuck = (
  event: HacksawCasino.Wager.Event,
  symPosFromGridIndex: Record<number, KumuSymbolPosition>,
  mbRemap: Record<string, number>,
  hacksawCasinoSymbolMap: Record<string, KumuSymbolId>,
  i18nService: i18nService,
  packLuckTranslations: Record<string, string>
): KumuWinData[] => {
  const wins: KumuWinData[] = [];
  if (event.c.packName !== undefined) {
    const packLuck = new KumuPackLuckWin(
      event.c.packName,
      event.c.packSize,
      Number(event.c.cardCount)
    );
    wins.push(packLuck);
  }
  event.c.actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at === DataEventType.PACK_LUCK) {
      let symbolId: string, ids;
      const { p, cardRarity, cardId, result } = action.data as HsCardData;
      if (event.c.grid !== undefined) {
        ids = hsDecodeGrid(event.c.grid);
        symbolId = hacksawCasinoSymbolMap[ids[Number(p)]];
      }
      let kumuPosition: KumuSymbolPosition;
      if (p !== '-1') {
        kumuPosition = hsIndexToKumuPosition(
          Number(p),
          symPosFromGridIndex,
          mbRemap
        );
      }
      const resultData = result.data;
      let resultPosition;
      if (resultData.p && resultData.p !== '-1') {
        resultPosition = [...resultData.p].map((position: string) => {
          return hsIndexToKumuPosition(
            Number(position),
            symPosFromGridIndex,
            mbRemap
          );
        });
      }

      let kumuCardResult: KumuCardResult = {
        id: cardId,
        keyId: result.at,
        rarity: cardRarity,
        description: i18nService.get(packLuckTranslations[cardId]),
      };
      switch (result.at) {
        case 'maxMoHooks':
          kumuCardResult = {
            ...kumuCardResult,
            ...{ value: resultData.v },
          } as KumuCardResultMoHook;
          break;
        case 'lowRemove':
          kumuCardResult = {
            ...kumuCardResult,
            ...{ idRemove: hacksawCasinoSymbolMap[Number(resultData.i)] },
          } as KumuCardResultRoyalRemove;
          break;
        case 'extraSpins':
          kumuCardResult = {
            ...kumuCardResult,
            ...{ position: resultPosition },
          } as KumuCardResultExtraSpin;
          break;
        case 'highMultiplier':
          kumuCardResult = {
            ...kumuCardResult,
            ...{
              multiplier: resultData.m,
              prevMultiplier: resultData.prevM,
              newMultiplier: resultData.newM,
            },
          } as KumuCardResultFruitMultiplier;
          break;
        case 'stationMultipliers':
          kumuCardResult = {
            ...kumuCardResult,
            ...{
              position: resultPosition,
              multiplier: resultData.m,
              operation: resultData.t,
              prevMultiplier: resultData.prevM,
              newMultiplier: resultData.newM,
            },
          } as KumuCardResultStationMultiplier;
          break;
        case 'lowestFishUpgrade':
          kumuCardResult = {
            ...kumuCardResult,
            ...{
              prevLowestId:
                hacksawCasinoSymbolMap[Number(resultData.prevLowestId)],
              newLowestId:
                hacksawCasinoSymbolMap[Number(resultData.newLowestId)],
            },
          } as KumuCardResultFishRemove;
          break;
      }

      const card = new KumuCardWin(
        cardRarity,
        cardId,
        kumuCardResult,
        kumuPosition,
        symbolId
      );
      wins.push(card);

      if (result.at === 'extraSpins') {
        const freeSpinRetrigger = new KumuFreeSpinRetrigger();
        freeSpinRetrigger.freeSpinsAwarded = parseInt(resultData.s);
        freeSpinRetrigger.symbol = symbolId;

        if (resultData.p && resultData.p !== '-1') {
          freeSpinRetrigger.positions = [
            hsIndexToKumuPosition(
              Number(resultData.p),
              symPosFromGridIndex,
              mbRemap
            ),
          ];
          freeSpinRetrigger.positions.forEach(
            (position: KumuSymbolPosition) => {
              position.symbolId = symbolId;
            }
          );
        }

        wins.push(freeSpinRetrigger);
      }
      if (event.c.packName === undefined) {
        if (result.at === 'lowRemove') {
          ids.forEach((id, key) => {
            if (id === resultData.i) {
              const removal = new KumuSymbolRemovalWin();
              removal.direction = KumuWinDirection.NONE;
              removal.symbol = hacksawCasinoSymbolMap[Number(resultData.i)];
              removal.positions = [
                hsIndexToKumuPosition(key, symPosFromGridIndex, mbRemap),
              ];
              removal.ofAKind = 1;
              removal.ways = -1;
              removal.payout = {
                multiplier: 0,
                rawPay: 0,
                amount: 0,
                groupCount: 1,
              };
              wins.push(removal);
            }
          });
        }
      }
    }
  });

  return wins;
};
