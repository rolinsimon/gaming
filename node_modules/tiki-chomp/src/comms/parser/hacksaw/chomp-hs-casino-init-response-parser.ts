import { HacksawCasino } from "@hacksaw/schema/hs-casino-schema";
import { HacksawCasinoInitResponseParser } from "@hacksaw/services/comms/parsers/response/hs-casino-init-response-parser";
import { KumuInitResponse } from "@kumu/services/comms/data/kumu-init-response";
import { KumuActionData } from "@kumu/services/comms/schema/request/kumu-action-data";

export interface ChompKumuInitResponse extends KumuInitResponse {
  wheels?: ChompWheelData[];
}
export interface ChompWheelData {
  name: string;
  wheel: { weight: string; data: { value: string } }[];
}

export class ChompHacksawCasinoInitResponseParser extends HacksawCasinoInitResponseParser {
  public parse(
    data: ChompKumuInitResponse,
    response: HacksawCasino.Init.ResponseDataSchema,
    kumuData: KumuActionData,
  ): KumuInitResponse {
    data = super.parse(data, response, kumuData);
    const { gameInfoData } = response;

    const wheels = gameInfoData.gameSpecificInfo["wheels"];
    data.wheels = wheels;
    return data;
  }
}
