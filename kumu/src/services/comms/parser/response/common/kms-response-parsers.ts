import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuBuyBonus } from '@kumu/services/comms/data/kumu-buy-bonus';
import { KumuCascade } from '@kumu/services/comms/data/kumu-cascade';
import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import { KumuReSpin } from '@kumu/services/comms/data/kumu-re-spin';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuCardWin } from '@kumu/services/comms/data/wins/kumu-card-win';
import { KumuFreeSpinRetrigger } from '@kumu/services/comms/data/wins/kumu-free-spin-retrigger';
import { KumuFreeSpinWin } from '@kumu/services/comms/data/wins/kumu-free-spin-win';
import { KumuLinesWin } from '@kumu/services/comms/data/wins/kumu-lines-win';
import { KumuMaxWin } from '@kumu/services/comms/data/wins/kumu-max-win';
import { KumuMultiplierWin } from '@kumu/services/comms/data/wins/kumu-multiplier-win';
import { KumuPackLuckWin } from '@kumu/services/comms/data/wins/kumu-pack-luck-win';
import { KumuSpecialWin } from '@kumu/services/comms/data/wins/kumu-special-win';
import { KumuSymbolRemovalTransform } from '@kumu/services/comms/data/wins/kumu-symbol-removal-transform';
import { KumuSymbolRemovalWin } from '@kumu/services/comms/data/wins/kumu-symbol-removal-win';
import { KumuSymbolRewriteTransform } from '@kumu/services/comms/data/wins/kumu-symbol-rewrite-transform';
import { KumuWaysWin } from '@kumu/services/comms/data/wins/kumu-ways-win';
import { KumuWheelWin } from '@kumu/services/comms/data/wins/kumu-wheel-win';
import {
  isKmsRawResponseData,
  KmsRawRemoveData,
  KmsRawResponseData,
  KmsRawSpinData,
  KmsRawTransformData,
  KmsRawWinData,
} from '@kumu/services/comms/schema/raw/kms/kms-raw-response-schema';
import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import {
  KumuGambleData,
  KumuWagerFeatureState,
  KumuWheelData,
} from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import {
  KumuCascadeData,
  KumuRemoveData,
  KumuTransformData,
  KumuWinData,
  KumuWinDirection,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { CommsResponseParser } from '../../comms-parser';

type KmsResponseParser<ResponseDataType> = CommsResponseParser<
  ResponseDataType,
  KmsRawResponseData
>;

function ensureWagerResponse<ResponseDataType>(
  data: ResponseDataType,
  response: KmsRawResponseData,
): KumuWagerResponse {
  const current = data as KumuWagerResponse;
  const wagerResponse =
    current instanceof KumuWagerResponse ? current : new KumuWagerResponse();

  if (current?.wager !== undefined) {
    wagerResponse.wager.financial = current.wager.financial;
    wagerResponse.wager.spin = current.wager.spin;
    wagerResponse.wager.spinIndex = current.wager.spinIndex;
  }

  if (current?.gamble !== undefined) {
    wagerResponse.gamble = current.gamble;
  }

  wagerResponse.status = response.status;
  wagerResponse.message = response.message;
  return wagerResponse;
}

function cloneWheel(wheel: KumuWheelData): KumuWheelData {
  return {
    ...wheel,
    prizes: [...wheel.prizes],
  };
}

function cloneFeatures(features: KumuWagerFeatureState): KumuWagerFeatureState {
  return {
    ...features,
    globalMultiplier: features.globalMultiplier
      ? { ...features.globalMultiplier }
      : undefined,
    removedSymbols: features.removedSymbols
      ? [...features.removedSymbols]
      : undefined,
    activations: features.activations?.map((activation) => ({
      ...activation,
      position: { ...activation.position },
      effects: activation.effects.map((effect) => ({ ...effect })),
    })),
    collectMeter: features.collectMeter
      ? { ...features.collectMeter }
      : undefined,
  };
}

function cloneCascade(cascade: KumuCascadeData): KumuCascadeData {
  return {
    positions: cascade.positions.map((position) => ({ ...position })),
    clearMode: cascade.clearMode,
  };
}

function cloneGamble(gamble: KumuGambleData): KumuGambleData {
  return { ...gamble };
}

function getSpin(
  data: KumuWagerResponse,
  spinIndex: number,
): KumuSpin | undefined {
  return data.wager.spin[spinIndex];
}

function getDirection(direction?: KumuWinDirection): KumuWinDirection {
  return direction ?? KumuWinDirection.NONE;
}

function parseWin(rawWin: KmsRawWinData): KumuWinData {
  let win: KumuWinData;

  switch (rawWin.type) {
    case 'ways':
    case 'KumuWaysWin':
      win = new KumuWaysWin();
      (win as KumuWaysWin).ways = rawWin.ways ?? rawWin.positions?.length ?? 0;
      break;
    case 'lines':
    case 'KumuLinesWin':
      win = new KumuLinesWin();
      (win as KumuLinesWin).index = rawWin.lineIndex ?? 0;
      break;
    case 'scatter':
    case 'KumuFreeSpinWin':
      win = new KumuFreeSpinWin();
      (win as KumuFreeSpinWin).bonusGameId = rawWin.bonusGameId;
      (win as KumuFreeSpinWin).bonusGameName = rawWin.bonusGameName;
      (win as KumuFreeSpinWin).freeSpinsAwarded = rawWin.freeSpinsAwarded ?? 0;
      break;
    case 'retrigger':
    case 'KumuFreeSpinRetrigger':
      win = new KumuFreeSpinRetrigger();
      (win as KumuFreeSpinRetrigger).bonusGameId = rawWin.bonusGameId;
      (win as KumuFreeSpinRetrigger).bonusGameName = rawWin.bonusGameName;
      (win as KumuFreeSpinRetrigger).freeSpinsAwarded =
        rawWin.freeSpinsAwarded ?? 0;
      break;
    case 'maxWin':
    case 'KumuMaxWin':
      win = new KumuMaxWin();
      break;
    case 'wheel':
    case 'KumuWheelWin':
      win = new KumuWheelWin();
      if (rawWin.wheel !== undefined) {
        (win as KumuWheelWin).wheel = cloneWheel(rawWin.wheel);
      }
      break;
    case 'multiplier':
    case 'KumuMultiplierWin':
      win = new KumuMultiplierWin();
      break;
    case 'symbolRemoval':
    case 'KumuSymbolRemovalWin':
      win = new KumuSymbolRemovalWin();
      break;
    case 'packLuck':
    case 'KumuPackLuckWin':
      win = new KumuPackLuckWin(rawWin.name, rawWin.size, rawWin.cardsCount);
      break;
    case 'cardWin':
    case 'KumuCardWin':
      win = new KumuCardWin(
        rawWin.cardRarity,
        rawWin.cardId,
        rawWin.result,
        rawWin.positions ? rawWin.positions[0] : undefined,
        rawWin.positions ? rawWin.positions[0].symbolId : undefined,
      );
      break;
    case 'special':
    default:
      win = new KumuSpecialWin();
      break;
  }

  win.direction = getDirection(rawWin.direction as KumuWinDirection);
  win.symbol = rawWin.symbol ?? '';
  win.positions = rawWin.positions ?? [];
  win.ofAKind = rawWin.ofAKind ?? win.positions.length;
  win.payout = rawWin.payout ?? {
    multiplier: 0,
    rawPay: 0,
    amount: 0,
    groupCount: 0,
  };

  if (rawWin.linkedWins !== undefined) {
    win.linkedWins = rawWin.linkedWins.map(parseWin);
  }

  return win;
}

function parseRemove(rawRemove: KmsRawRemoveData): KumuRemoveData {
  const remove: KumuRemoveData = new KumuSymbolRemovalTransform();
  remove.symbol = rawRemove.symbol;
  remove.position = rawRemove.position;
  return remove;
}

function parseTransform(rawTransform: KmsRawTransformData): KumuTransformData {
  const transform: KumuTransformData = new KumuSymbolRewriteTransform();
  transform.symbolFrom = rawTransform.symbolFrom;
  transform.symbolTo = rawTransform.symbolTo;
  transform.position = rawTransform.position;
  transform.feature = rawTransform.feature;
  return transform;
}

function createSpin(rawSpin: KmsRawSpinData): KumuSpin {
  let spin: KumuSpin;

  switch (rawSpin.type as string) {
    case 'cascade':
    case 'KumuCascade':
      spin = new KumuCascade();
      break;
    case 'freeSpin':
    case 'KumuFreeSpin':
      spin = new KumuFreeSpin();
      break;
    case 'reSpin':
    case 'KumuReSpin':
      spin = new KumuReSpin();
      break;
    case 'buyBonus':
    case 'KumuBuyBonus':
      spin = new KumuBuyBonus();
      break;
    case 'spin':
    case 'KumuSpin':
    default:
      spin = new KumuSpin();
      break;
  }

  if (rawSpin.features !== undefined) {
    spin.features = cloneFeatures(rawSpin.features);
  }

  if (rawSpin.cascade !== undefined) {
    spin.cascade = cloneCascade(rawSpin.cascade);
  }

  if (rawSpin.freeSpins !== undefined) {
    spin.freeSpins = {
      total: rawSpin.freeSpins.total,
      played: rawSpin.freeSpins.played,
      awarded: rawSpin.freeSpins.awarded,
      remaining: rawSpin.freeSpins.remaining,
      index: rawSpin.freeSpins.index,
    };
  }

  return spin;
}

abstract class KmsCommonResponseParser<
  ResponseDataType,
> extends CommsResponseParser<ResponseDataType, KmsRawResponseData> {
  public validate(
    data: ResponseDataType,
    response: KmsRawResponseData,
    kumuData: KumuActionData,
  ): boolean {
    void data;
    void kumuData;
    return isKmsRawResponseData(response);
  }
}

export class KmsStatusResponseParser<
  ResponseDataType extends KumuResponseDataSchema = KumuResponseDataSchema,
> extends KmsCommonResponseParser<ResponseDataType> {
  public parse(
    data: ResponseDataType,
    response: KmsRawResponseData,
  ): ResponseDataType {
    if (response.wager !== undefined) {
      const wagerResponse = ensureWagerResponse(data, response);
      if (response.gamble !== undefined) {
        wagerResponse.gamble = cloneGamble(response.gamble);
      }
      return wagerResponse as unknown as ResponseDataType;
    }

    return {
      ...data,
      status: response.status,
      message: response.message,
      initData: response.initData,
    } as ResponseDataType;
  }
}

export class KmsFinancialResponseParser<
  ResponseDataType extends KumuResponseDataSchema = KumuResponseDataSchema,
> extends KmsCommonResponseParser<ResponseDataType> {
  public parse(
    data: ResponseDataType,
    response: KmsRawResponseData,
  ): ResponseDataType {
    if (response.wager === undefined) {
      return data;
    }

    const wagerResponse = ensureWagerResponse(data, response);
    wagerResponse.wager.financial = {
      totalBet: response.wager.financial.totalBet,
      totalWin: response.wager.financial.totalWin,
      balance: {
        start: response.wager.financial.balance.start,
        end: response.wager.financial.balance.end,
      },
    };

    return wagerResponse as unknown as ResponseDataType;
  }
}

export class KmsSpinResponseParser<
  ResponseDataType extends KumuResponseDataSchema = KumuResponseDataSchema,
> extends KmsCommonResponseParser<ResponseDataType> {
  public parse(
    data: ResponseDataType,
    response: KmsRawResponseData,
  ): ResponseDataType {
    if (response.wager === undefined) {
      return data;
    }

    const wagerResponse = ensureWagerResponse(data, response);
    wagerResponse.wager.spin = response.wager.spin.map(createSpin);
    wagerResponse.wager.spinIndex = response.wager.spinIndex ?? 0;

    return wagerResponse as unknown as ResponseDataType;
  }
}

export class KmsReelResponseParser<
  ResponseDataType extends KumuResponseDataSchema = KumuResponseDataSchema,
> extends KmsCommonResponseParser<ResponseDataType> {
  public parse(
    data: ResponseDataType,
    response: KmsRawResponseData,
  ): ResponseDataType {
    if (response.wager === undefined) {
      return data;
    }

    const wagerResponse = ensureWagerResponse(data, response);
    response.wager.spin.forEach((rawSpin, spinIndex) => {
      const spin = getSpin(wagerResponse, spinIndex);
      if (spin !== undefined) {
        spin.reels = rawSpin.reels.map((reel) => ({
          reelType: reel.reelType as KumuReelType,
          reelIndex: reel.reelIndex,
          reelSet: reel.reelSet,
          stopIndex: reel.stopIndex,
          symbols: reel.symbols,
        }));
      }
    });

    return wagerResponse as unknown as ResponseDataType;
  }
}

export class KmsWinResponseParser<
  ResponseDataType extends KumuResponseDataSchema = KumuResponseDataSchema,
> extends KmsCommonResponseParser<ResponseDataType> {
  public parse(
    data: ResponseDataType,
    response: KmsRawResponseData,
  ): ResponseDataType {
    if (response.wager === undefined) {
      return data;
    }

    const wagerResponse = ensureWagerResponse(data, response);
    response.wager.spin.forEach((rawSpin, spinIndex) => {
      const spin = getSpin(wagerResponse, spinIndex);
      if (spin !== undefined) {
        spin.wins = rawSpin.wins?.map(parseWin) ?? [];
        spin.removes = rawSpin.removes?.map(parseRemove) ?? [];
        spin.transforms = rawSpin.transforms?.map(parseTransform) ?? [];
      }
    });

    return wagerResponse as unknown as ResponseDataType;
  }
}

export class KmsMutationResponseParser<
  ResponseDataType extends KumuResponseDataSchema = KumuResponseDataSchema,
> extends KmsCommonResponseParser<ResponseDataType> {
  public parse(
    data: ResponseDataType,
    response: KmsRawResponseData,
  ): ResponseDataType {
    if (response.wager === undefined) {
      return data;
    }

    const wagerResponse = ensureWagerResponse(data, response);
    response.wager.spin.forEach((rawSpin, spinIndex) => {
      const spin = getSpin(wagerResponse, spinIndex);
      if (spin === undefined) {
        return;
      }

      spin.removes =
        rawSpin.removes?.map((remove) => {
          const transform = new KumuSymbolRemovalTransform();
          transform.symbol = remove.symbol;
          transform.position = remove.position;
          return transform;
        }) ?? [];

      spin.transforms =
        rawSpin.transforms?.map((rawTransform) => {
          const transform = new KumuSymbolRewriteTransform();
          transform.symbolFrom = rawTransform.symbolFrom;
          transform.symbolTo = rawTransform.symbolTo;
          transform.position = rawTransform.position;
          transform.feature = rawTransform.feature;
          return transform;
        }) ?? [];
    });

    return wagerResponse as unknown as ResponseDataType;
  }
}

export class KmsFreeSpinResponseParser<
  ResponseDataType extends KumuResponseDataSchema = KumuResponseDataSchema,
> extends KmsCommonResponseParser<ResponseDataType> {
  public parse(
    data: ResponseDataType,
    response: KmsRawResponseData,
  ): ResponseDataType {
    if (response.wager === undefined) {
      return data;
    }

    const wagerResponse = ensureWagerResponse(data, response);
    response.wager.spin.forEach((rawSpin, spinIndex) => {
      const spin = getSpin(wagerResponse, spinIndex);
      if (spin !== undefined && rawSpin.freeSpins !== undefined) {
        spin.freeSpins = {
          total: rawSpin.freeSpins.total,
          played: rawSpin.freeSpins.played,
          awarded: rawSpin.freeSpins.awarded,
          remaining: rawSpin.freeSpins.remaining,
          index: rawSpin.freeSpins.index,
        };
      }
    });

    return wagerResponse as unknown as ResponseDataType;
  }
}

export function createCommonKmsResponseParsers<
  ResponseDataType extends KumuResponseDataSchema = KumuResponseDataSchema,
>(): KmsResponseParser<ResponseDataType>[] {
  return [
    new KmsStatusResponseParser<ResponseDataType>(),
    new KmsFinancialResponseParser<ResponseDataType>(),
    new KmsSpinResponseParser<ResponseDataType>(),
    new KmsReelResponseParser<ResponseDataType>(),
    new KmsWinResponseParser<ResponseDataType>(),
    new KmsMutationResponseParser<ResponseDataType>(),
    new KmsFreeSpinResponseParser<ResponseDataType>(),
  ];
}
