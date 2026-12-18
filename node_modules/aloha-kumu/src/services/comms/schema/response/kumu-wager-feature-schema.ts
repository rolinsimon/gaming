import { KumuReelType } from '@kumu/components/reels/reels-props';
import { KumuSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';

export interface KumuGlobalMultiplierData {
  previous: number;
  delta: number;
  current: number;
}

export interface KumuActivationEffect {
  kind: 'multiplierDelta' | 'symbolRemoval' | 'freeSpins' | 'wheel';
  amount?: number;
  symbol?: string;
}

export interface KumuActivationData {
  symbol: string;
  position: KumuSymbolPosition;
  mode: 'station' | 'allVisible';
  effects: KumuActivationEffect[];
}

export interface KumuCollectMeterData {
  symbol: string;
  collected: number;
  required?: number;
  awarded?: number;
  position?: KumuSymbolPosition[];
  previous?: number;
  current?: number;
}
export interface KumuApplyMultiplierData {
  totalWin: number;
  totalWinSum: number;
  multiplier: number;
}

export interface KumuWagerFeatureState {
  globalMultiplier?: KumuGlobalMultiplierData;
  removedSymbols?: string[];
  activations?: KumuActivationData[];
  collectMeter?: KumuCollectMeterData;
  applyMultiplier?: KumuApplyMultiplierData;
}

/** Studio prize wheel. `prizes` are bet multipliers, not trail. */
export interface KumuWheelData {
  sectorCount: number;
  resultIndex: number;
  prizeMultiplier: number;
  prizes: number[];
  isFirstSpin?: boolean;
}

/** Post-feature collect vs binary gamble. `outcome` is fixture-resolved. */
export interface KumuGambleData {
  request?: KumuGambleRequest;
  response?: KumuGambleResponse;
}
export interface KumuGambleRequest {
  choice: string;
  amountFrom?: number;
}
export interface KumuGambleResponse {
  amountFrom?: number;
  amountTo?: number;
  isGambleWin: boolean;
}

export interface KumuActivationStationConfig {
  reelType: KumuReelType;
  reelIndex: number;
  symbolIndex: number;
}
