import {
  KumuInitResponseDataSchema,
  IInitPaytableEntity,
  IReelSet,
} from '@kumu/services/comms/schema/response/kumu-init-response-data-schema';
import { BuyBonusFeature } from '@kumu/services/services-interfaces';

export class KumuInitResponse implements KumuInitResponseDataSchema {
  status: string;
  message: string;
  initData: {
    gameVersion: string;
    gameId: string;
    gameName: string;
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
  };
}
