import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuSymbolId } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { KumuInitResponse } from '@kumu/services/comms/data/kumu-init-response';
import { CommsResponseParser } from '@kumu/services/comms/parser/comms-parser';
import {
  KumuAction,
  KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuInitResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-init-response-data-schema';
import { RawResponse } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { Log } from '@kumu/utils';

export class HacksawCasinoInitResponseParser extends CommsResponseParser<KumuInitResponse> {
  protected symbolMap: Record<string, KumuSymbolId>;

  constructor(symbolMap: Record<string, KumuSymbolId>) {
    super();
    this.symbolMap = symbolMap;
  }

  public validate(
    data: KumuInitResponseDataSchema,
    response: RawResponse,
    kumuData: KumuActionData,
  ): boolean {
    return kumuData.action === KumuAction.init;
  }

  public parse(
    data: KumuInitResponse,
    response: HacksawCasino.Init.ResponseDataSchema,
    kumuData: KumuActionData, // eslint-disable-line @typescript-eslint/no-unused-vars
  ): KumuInitResponse {
    const { gameInfoData, featureBuyData, serverGameVersion } = response;

    data.initData = {
      gameVersion: serverGameVersion,
      gameId: `Hacksaw-${__GAMENAME__}`,
      gameName: __GAMENAME__,
      buyBonus: featureBuyData?.map(
        (bonus: HacksawCasino.Init.FeatureBuyData) => {
          return {
            name: bonus.bonusGameId,
            description: bonus.bonusGameId,
            initNameResponse: bonus.bonusGameId,
            price: parseInt(bonus.betCostMultiplier),
          };
        },
      ),
      reelSets: gameInfoData.reelSets.map(
        (reelSet: HacksawCasino.Init.ReelSet) => {
          return {
            name: reelSet.name,
            reels: reelSet.reels.map((reel: HacksawCasino.Init.Reel) =>
              reel.symbols.map((symbol: string) => this.symbolMap[symbol]),
            ),
          };
        },
      ),
      paytable: null,
      symbolBank: {
        symbols: gameInfoData.symbols.map(
          (symbol: HacksawCasino.Init.Symbol) => {
            return {
              character: symbol.name,
              stringName: symbol.name,
              identifier: parseInt(symbol.id),
              charsApplicableTo: symbol.name,
            };
          },
        ),
      },
    };

    if (data.initData.buyBonus) {
      const gameSettingsService = registry.getService(GameSettingsService);
      const bonuses = gameSettingsService.getBuyBonus().getBonuses();

      data.initData.buyBonus.forEach((initBonus) => {
        const index = bonuses.findIndex(
          (bonus) => bonus.bonusGameId === initBonus.initNameResponse,
        );
        if (bonuses[index]) {
          bonuses[index].price = initBonus.price;
          bonuses[index].initNameResponse = initBonus.initNameResponse;
        } else {
          Log.w(
            `[HacksawCasinoInitResponseParser] BuyBonus "${initBonus.initNameResponse}" is not declared`,
          );
        }
      });
    }
    return data;
  }
}
