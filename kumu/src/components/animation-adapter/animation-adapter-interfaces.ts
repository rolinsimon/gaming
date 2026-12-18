import { KumuReelType } from "@kumu/components/reels/reels-props";
import { KumuBigWinTier } from "@kumu/components/win-ceremony/base/base-win-ceremony-interfaces";
import { KumuGlobalMultiplierData } from "@kumu/services/comms/schema/response/kumu-wager-feature-schema";
import {
  KumuMultiplierSymbolPosition,
  KumuSymbolPosition,
} from "@kumu/services/comms/schema/response/kumu-wager-response-data-schema";

export interface KumuAnimAdapterFreeSpinsData {
  featureName: string;
  awarded: number;
  remaining: number;
  totalWin: string;
  showMeter: boolean;
  collected?: number;
  required?: number;
}

export interface KumuAnimAdapterGambleChoiceData {}

/** Collect progress toward a free-spins award. Distinct from the remaining-spins meter. */
export interface KumuAnimAdapterFreeSpinsTrailData {
  collected: number;
  required?: number;
  awarded?: number;
  symbol?: string;
}

export interface KumuAnimAdapterAnticipationData {
  show: boolean;
  reelType: KumuReelType;
  reelIndex: number;
}

export interface KumuActivationStationData {
  symbolId: string;
  multiplier: number;
  position: KumuSymbolPosition;
  isWin: boolean;
  isRemove: boolean;
  reelSymbols?: KumuMultiplierSymbolPosition[];
  removeSymbols?: KumuSymbolPosition[];
}

export interface KumuAnimAdapterActivationStationsData {
  activationStations: KumuActivationStationData[];
  multiplier?: number;
}

export interface KumuAnimAdapterRemoveRoyalsData {
  royals: { symbolId: string; multiplier: number }[];
  activationStations?: KumuActivationStationData[];
}

export interface KumuAnimAdapterMultipliersData {
  baseWin?: number;
  totalWin?: number;
  delay?: number;
  duration?: number;
  multipliers: { symbolId?: string; multiplier: number }[];
  activationStations: KumuActivationStationData[];
  waitForApplyMultipliers?: boolean;
  trail?: KumuGlobalMultiplierData;
}

export interface KumuAnimAdapterMaxWinData {
  amount: string;
}

export interface KumuAnimAdapterGambleChoiceData {
  amountFrom: string;
  scenarioAlreadyGambled: boolean;
  continueFunction: () => void;
}

export interface KumuAnimAdapterWinValueData {
  show: boolean;
  duration: number;
  amountFrom: number;
  amountTo: number;
  animate: boolean;
  activationStations: KumuActivationStationData[];
}

export interface KumuAnimAdapterWinCeremonyShowData {
  show: boolean;
  duration?: number;
}

export interface KumuAnimAdapterWinCeremonyUpdateData {
  amountFrom: number;
  amountTo: number;
  duration?: number;
  tier: number;
}

export interface KumuAnimAdapterBigWinTierChangedData {
  tier: KumuBigWinTier;
}
