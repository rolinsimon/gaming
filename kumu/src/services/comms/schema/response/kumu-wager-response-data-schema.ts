import { KumuActivationStationData } from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSpin } from '@kumu/services/comms/data/kumu-spin';
import { KumuFinancialData } from '@kumu/services/comms/schema/response/kumu-financial-data';
import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import {
  KumuGambleData,
  KumuWagerFeatureState,
} from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';

export interface KumuReelData {
  reelType: KumuReelType;
  reelIndex: number;
  reelSet: string;
  stopIndex: number;
  symbols?: string[];
}

export interface KumuSymbolPosition {
  reelType: KumuReelType;
  reelIndex: number;
  symbolIndex: number;
  symbolId?: string;
}

export interface KumuMultiplierSymbolPosition {
  symbolId: string;
  multiplier: number;
  position: KumuSymbolPosition;
  activationStations?: KumuActivationStationData[];
}

export enum KumuWinDirection {
  NONE = 'NONE',
  LEFT_TO_RIGHT = 'LEFT_TO_RIGHT',
  RIGHT_TO_LEFT = 'RIGHT_TO_LEFT',
}

export interface KumuWinPayoutData {
  multiplier: number;
  rawPay: number;
  amount: number;
  groupCount: number;
}

export interface KumuWinData {
  readonly type: string;
  direction?: KumuWinDirection;
  symbol?: string;
  positions?: KumuSymbolPosition[];
  ofAKind?: number;
  payout?: KumuWinPayoutData;
  linkedWins?: KumuWinData[];
}

export interface KumuRemoveData {
  symbol: string;
  position: KumuSymbolPosition;
}

export interface KumuTransformData {
  symbolFrom: string;
  symbolTo: string;
  position: KumuSymbolPosition;
  feature?: string;
}

export interface KumuWaysWinData extends KumuWinData {
  ways: number;
}

export interface KumuLinesWinData extends KumuWinData {
  index: number;
}

export interface KumuScatterWinData extends KumuWinData {
  bonusGameId: string;
  bonusGameName: string;
}

export type KumuCascadeClearMode = 'winning' | 'allVisible';

export interface KumuCascadeData {
  positions: KumuSymbolPosition[];
  clearMode?: KumuCascadeClearMode;
}

export interface KumuSpinData {
  type?: string;
  reels: KumuReelData[];
  wins?: KumuWinData[];
  transforms?: KumuTransformData[];
  removes?: KumuRemoveData[];
  features?: KumuWagerFeatureState;
  cascade?: KumuCascadeData;
}

export interface KumuWagerResponseDataSchema extends KumuResponseDataSchema {
  gamble?: KumuGambleData;
  wager: {
    financial: KumuFinancialData;
    spin: KumuSpin[];
  };
}
