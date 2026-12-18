import {
  CommsRequestParser,
  CommsResponseParser,
} from '@kumu/services/comms/parser/comms-parser';
import {
  CommsProtocol,
  CommsError,
} from '@kumu/services/comms/protocol/comms-protocol';
import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { Log, deepMerge } from '@kumu/utils';

export class LocalProtocol<
  Req extends KumuRequestDataSchema = KumuRequestDataSchema,
  Res extends KumuResponseDataSchema = KumuResponseDataSchema,
  Raw = object,
> extends CommsProtocol<Req, Res, Raw> {
  protected responses: Raw[];

  constructor() {
    super();
    this.responses = [];
  }

  public addLocalResponse(response: Raw): void {
    this.responses.push(response);
  }

  public async send(
    data: Req,
    parsers: {
      request: CommsRequestParser<Req>[];
      response: CommsResponseParser<Res>[];
    }
  ): Promise<{ res: Res | CommsError; raw: Raw }> {
    return new Promise(
      (resolve: (resp: { res: Res | CommsError; raw: Raw }) => void) => {
        const kumuData = deepMerge({}, data.kumu);

        const request = { data };

        request.data = this.reduceRequestData(
          data,
          request,
          ...parsers.request
        );

        const response = { data: this.responses.pop() };
        this.receive(
          kumuData,
          response.data,
          response,
          parsers.response,
          resolve
        );
      }
    );
  }

  protected receive<ResponsePacketType>(
    kumuData: KumuActionData,
    raw: Raw,
    response: ResponsePacketType,
    parsers: CommsResponseParser<Res>[],
    resolve: (resp: { res: Res; raw: Raw }) => void
  ): void {
    const res = this.reduceResponseData<ResponsePacketType>(
      kumuData,
      response,
      ...parsers
    );
    resolve({ res, raw });
  }

  protected error(
    commsError: CommsError,
    resolve: (resp: { res: CommsError; raw: Raw }) => void
  ): void {
    if (
      /Network Error/.test(commsError.error.message) ||
      /Request failed/.test(commsError.error.message)
    ) {
      Log.e(`[HttpProtocol] Error`, commsError.error.message);
      resolve({ res: commsError, raw: null });
    } else {
      Log.e(`[HttpProtocol] Unexpected Error`, commsError.error.message);
      throw commsError;
    }
  }
}
