import { KumuReelType } from '@kumu/components/reels/reels-props';
import {
  KmsRawFinancialData,
  KmsRawFreeSpinsData,
  KmsRawReelData,
  KmsRawRemoveData,
  KmsRawResponseData,
  KmsRawSpinType,
  KmsRawTransformData,
  KmsRawWinData,
  KmsRawWinType,
} from '@kumu/services/comms/schema/raw/kms/kms-raw-response-schema';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuFreeSpinsData } from '../../data/kumu-free-spin';
import {
  KumuGambleData,
  KumuWagerFeatureState,
} from '../../schema/response/kumu-wager-feature-schema';

export interface IKmsMockResponse {
  id: string;
  label: string;
  tags: string[];
  actions: KumuAction[];
  raw: KmsRawResponseData;
  notes?: string;
}

export interface IKmsMockLibrary {
  version: number;
  gameId?: string;
  provider?: string;
  mocks: IKmsMockResponse[];
}

export interface IKmsSelection {
  mockId: string;
  sticky: boolean;
  action?: KumuAction;
}

export interface IKmsMockExport {
  name: string;
  mock: IKmsMockResponse;
}

export interface IKmsFixtureSpin {
  type?: KmsRawSpinType;
  reels: KmsRawReelData[];
  wins?: KmsRawWinData[];
  freeSpins?: KmsRawFreeSpinsData;
  removes?: KmsRawRemoveData[];
  transforms?: KmsRawTransformData[];
  features?: KumuWagerFeatureState;
}

export interface IKmsFixtureWagerResponse {
  status?: string;
  message?: string;
  gamble?: KumuGambleData;
  wager: {
    financial: KmsRawFinancialData;
    spin: IKmsFixtureSpin[];
    spinIndex?: number;
  };
}

export interface IKmsFixtureMockDefinition {
  id: string;
  label: string;
  tags: string[];
  actions: KumuAction[];
  message: string;
  response?: IKmsFixtureWagerResponse;
  fixture?: FixtureMock[];
}

export interface FixtureMock {
  type: KmsRawSpinType;
  belt: string[];
  reels: string[][];
  removes?: RemoveFixtureMock[];
  transforms?: TransformFixtureMock[];
  wins: WinFixtureMockType[];
  freeSpins?: KumuFreeSpinsData;
}

export type WinFixtureMockType =
  | LineWinFixtureMock
  | WayWinFixtureMock
  | FreeSpinWinFixtureMock
  | PackLuckWinFixtureMock
  | CardWinFixtureMock;

export interface WinFixtureMock {
  type: KmsRawWinType;
}

export interface LineWinFixtureMock extends WinFixtureMock {
  id: string;
  lineIndex: number;
  positions: WinPositionFixtureMock[];
  winValue: number;
}
export interface WayWinFixtureMock extends WinFixtureMock {
  id: string;
  positions: WinPositionFixtureMock[];
  winValue: number;
}
export interface FreeSpinWinFixtureMock extends WinFixtureMock {
  bonusGameId: string;
  bonusGameName: string;
  freeSpinsAwarded: number;
}
export interface PackLuckWinFixtureMock extends WinFixtureMock {
  name: string;
  size: string;
  cardsCount: number;
}
export interface CardWinFixtureMock extends WinFixtureMock {
  cardId: string;
  position?: WinPositionFixtureMock;
}

export interface WinPositionFixtureMock {
  type: KumuReelType;
  reel: number;
  pos: number;
  symbolId?: string;
}

export interface RemoveFixtureMock {
  id: string;
  position: WinPositionFixtureMock;
}

export interface TransformFixtureMock {
  from: string;
  to: string;
  position: WinPositionFixtureMock;
  feature?: string;
}
