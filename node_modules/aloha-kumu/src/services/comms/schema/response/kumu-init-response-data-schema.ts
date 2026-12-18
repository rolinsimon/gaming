import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { KumuActivationStationConfig } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { BuyBonusFeature } from '@kumu/services/services-interfaces';

export interface IInitPaytableEntity {
  symbolChar: string;
  pairs: {
    lookup: number;
    pay: number;
  }[];
}

export interface IReelSet {
  name: string;
  reelStopIndexes?: number[];
  reels: string[][];
}

export type KumuInitResponseDataSchema = KumuResponseDataSchema & {
  initData: {
    gameId: string;
    gameName: string;
    gameVersion: string;
    buyBonus: BuyBonusFeature[];
    symbolBank: {
      symbols: {
        character: string;
        stringName: string;
        identifier: number;
        charsApplicableTo: string;
      }[];
    };
    paytable: {
      winTypeTag: string;
      paytableEntities: IInitPaytableEntity[];
    };
    reelSets: IReelSet[];
    activationStation?: KumuActivationStationConfig;
  };
};
