import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuCardResult } from '@kumu/services/comms/data/wins/kumu-card-win';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { RawResponse } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import {
  KumuGambleData,
  KumuWagerFeatureState,
  KumuWheelData,
} from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import {
  KumuCascadeData,
  KumuSymbolPosition,
  KumuWinDirection,
} from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export type KmsRawResponseKind = 'init' | 'wager';

export type KmsRawSpinType =
  'spin' | 'cascade' | 'freeSpin' | 'reSpin' | 'buyBonus';

export type KmsRawWinType =
  | 'ways'
  | 'lines'
  | 'scatter'
  | 'retrigger'
  | 'special'
  | 'multiplier'
  | 'symbolRemoval'
  | 'special'
  | 'maxWin'
  | 'cluster'
  | 'freeSpin'
  | 'packLuck'
  | 'cardWin'
  | 'wheel';

export interface KmsRawFinancialData {
  totalBet: number;
  totalWin: number;
  balance: {
    start: number;
    end: number;
  };
}

export interface KmsRawReelData {
  reelType: KumuReelType | keyof typeof KumuReelType;
  reelIndex: number;
  reelSet: string;
  stopIndex: number;
  symbols: string[];
}

export interface KmsRawWinPayoutData {
  multiplier: number;
  rawPay: number;
  amount: number;
  groupCount: number;
}

export interface KmsRawWinData {
  type: KmsRawWinType | string;
  direction?: KumuWinDirection | keyof typeof KumuWinDirection;
  symbol?: string;
  positions?: KumuSymbolPosition[];
  ofAKind?: number;
  payout?: KmsRawWinPayoutData;
  ways?: number;
  lineIndex?: number;
  bonusGameId?: string;
  bonusGameName?: string;
  freeSpinsAwarded?: number;
  linkedWins?: KmsRawWinData[];
  name?: string;
  size?: string;
  cardsCount?: number;
  cardRarity?: string;
  cardId?: string;
  result?: KumuCardResult;
  wheel?: KumuWheelData;
}

export interface KmsRawRemoveData {
  symbol: string;
  position: KumuSymbolPosition;
}

export interface KmsRawTransformData {
  symbolFrom: string;
  symbolTo: string;
  position: KumuSymbolPosition;
  feature?: string;
}

export interface KmsRawFreeSpinsData {
  total: number;
  awarded: number;
  played: number;
  remaining: number;
  index?: number;
}

export interface KmsRawSpinData {
  type: KmsRawSpinType;
  reels: KmsRawReelData[];
  wins?: KmsRawWinData[];
  removes?: KmsRawRemoveData[];
  transforms?: KmsRawTransformData[];
  freeSpins?: KmsRawFreeSpinsData;
  features?: KumuWagerFeatureState;
  cascade?: KumuCascadeData;
}

export interface KmsRawWagerData {
  financial: KmsRawFinancialData;
  spin: KmsRawSpinData[];
  spinIndex?: number;
}

export interface KmsRawResponseData extends RawResponse {
  kind: KmsRawResponseKind;
  status: string;
  message: string;
  action?: KumuAction;
  wager?: KmsRawWagerData;
  initData?: Record<string, unknown>;
  features?: Record<string, unknown>;
  gamble?: KumuGambleData;
}

export function isKmsRawResponseData(
  response: unknown,
): response is KmsRawResponseData {
  const packet = response as Partial<KmsRawResponseData>;
  return (
    packet !== null &&
    typeof packet === 'object' &&
    typeof packet.kind === 'string' &&
    typeof packet.status === 'string' &&
    typeof packet.message === 'string'
  );
}
