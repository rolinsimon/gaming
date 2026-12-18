import { registry } from '@kumu/registry/registry';
import { KumuInitResponse } from '@kumu/services/comms/data/kumu-init-response';
import { CommsResponseParser } from '@kumu/services/comms/parser/comms-parser';
import {
  KumuAction,
  KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { SC } from '@kumu/services/comms/schema/slot-clarity/sc-aloha-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { BuyBonusFeature } from '@kumu/services/services-interfaces';
import { AxiosResponse } from 'axios';

export class AlohaInitResponseParser
  implements
    CommsResponseParser<
      KumuInitResponse,
      AxiosResponse<SC.InitPacket, KumuRequestDataSchema>
    >
{
  public validate(
    data: KumuInitResponse,
    response: AxiosResponse<SC.InitPacket, KumuRequestDataSchema>,
    kumuData: KumuActionData
  ): boolean {
    return kumuData.action === KumuAction.init;
  }

  public parse(
    data: KumuInitResponse,
    response: AxiosResponse<SC.InitPacket, KumuRequestDataSchema>
  ): KumuInitResponse {
    const {
      gameID: gameId,
      gameName,
      betProfiles,
      reelSets: scReelSets,
      paytable,
      symbolBank,
    } = response.data.initData;

    this.updateReelSets(scReelSets);

    data.initData = {
      gameId,
      gameName,
      gameVersion: ``,
      buyBonus: betProfiles
        .filter((profile: SC.BetProfile) => profile.betCategory === 'Bonus')
        .map((profile: SC.BetProfile) => ({
          name: profile.name,
          price: profile.coinAmount,
          initNameResponse: profile.name,
          description: profile.description,
        })),
      reelSets: scReelSets.map((reelSet) => ({
        name: reelSet.name,
        reels: reelSet.defaultReels.map((el: string) => el.split(',')),
      })),
      paytable,
      symbolBank,
    };

    this.parseBuyBonus(data.initData.buyBonus);

    return data;
  }

  protected parseBuyBonus(buyBonusData: BuyBonusFeature[]): void {
    const gameSettings = registry.getService(GameSettingsService);
    const buyBonus = gameSettings.getBuyBonus();
    buyBonus.initPriceFromData(buyBonusData);
  }

  protected updateReelSets(
    scReelSets: SC.ReelSet[] // eslint-disable-line @typescript-eslint/no-unused-vars
  ): void {}
}
