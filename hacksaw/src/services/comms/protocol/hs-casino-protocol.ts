import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { registry } from '@kumu/registry/registry';
import {
  CommsRequestParser,
  CommsResponseParser,
} from '@kumu/services/comms/parser/comms-parser';
import {
  CommsError,
  CommsProtocol,
} from '@kumu/services/comms/protocol/comms-protocol';
import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { RawResponse } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { EventsService } from '@kumu/services/events/events-service';
import {
  AssetLoaderEvent,
  IncomingVendorEvent,
} from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import { Log } from '@kumu/utils';

export class HacksawCasinoProtocol extends CommsProtocol<
  KumuRequestDataSchema,
  HacksawCasino.Wager.ResponseDataSchema
> {
  protected states: StateService;
  protected events: EventsService;
  protected rawData: RawResponse;
  protected response: HacksawCasino.Wager.ResponseDataSchema;
  protected pendingPromise: Promise<{
    res: HacksawCasino.Wager.ResponseDataSchema | CommsError;
    raw: RawResponse;
  }>;

  constructor() {
    super();

    this.events = registry.getService(EventsService);
    this.addEventListeners();

    Log.i(`[HacksawCasinoProtocol] > waiting for game to load`);
    this.events.router.once(AssetLoaderEvent.onLoadComplete, () => {
      this.states = registry.getService(StateService);
      Log.i(`[HacksawCasinoProtocol] > game loaded`);
    });
  }

  protected addEventListeners(): void {
    this.events.router.on(IncomingVendorEvent.onStartGame, (data: any) => {
      this.response = data;
      this.rawData = data;
    });
    this.events.router.on(IncomingVendorEvent.onWagerAccepted, (data: any) => {
      this.response = data;
      this.rawData = data.rawResponse;
    });
    this.events.router.on(
      IncomingVendorEvent.betContinueAccepted,
      (data: any) => {
        this.response = data;
        this.rawData = data.rawResponse;
      },
    );
  }

  public async send(
    data: KumuRequestDataSchema,
    parsers: {
      request: CommsRequestParser<KumuRequestDataSchema>[];
      response: CommsResponseParser<HacksawCasino.Wager.ResponseDataSchema>[];
    },
  ): Promise<{
    res: HacksawCasino.Wager.ResponseDataSchema | CommsError;
    raw: RawResponse;
  }> {
    Log.i(`[HacksawCasinoProtocol] > send`, data, this.response);
    return new Promise<{
      res: HacksawCasino.Wager.ResponseDataSchema | CommsError;
      raw: RawResponse;
    }>((resolve) => {
      // const kumuData = deepMerge({}, data.kumu); //Why a deepMerge ??
      return this.receive<HacksawCasino.Wager.ResponseDataSchema>(
        data.kumu,
        this.rawData,
        this.response,
        parsers.response,
        resolve,
      );
    });
  }

  protected receive<ResponsePacketType>(
    kumuData: KumuActionData,
    raw: RawResponse,
    response: ResponsePacketType,
    parsers: CommsResponseParser<HacksawCasino.Wager.ResponseDataSchema>[],
    resolve: (resp: {
      res: HacksawCasino.Wager.ResponseDataSchema;
      raw: RawResponse;
    }) => void,
  ): void {
    const res = this.reduceResponseData<HacksawCasino.Wager.ResponseDataSchema>(
      kumuData,
      this.response,
      ...parsers,
    );
    Log.c('pink', `[HacksawCasinoProtocol] < In  :\t`, res);
    resolve({ res, raw });
  }
}
