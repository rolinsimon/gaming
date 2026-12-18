import {
  CommsRequestParser,
  CommsResponseParser,
} from '@kumu/services/comms/parser/comms-parser';
import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import {
  KumuResponseDataSchema,
  RawResponse,
} from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { deepMerge } from '@kumu/utils';

export class CommsError {
  constructor(
    public error: Error,
    public code: string,
  ) {}
}

abstract class AbstractCommsProtocol<Req, Res, Raw> {
  public abstract send(
    data: Req,
    parsers: {
      request: CommsRequestParser<Req>[];
      response: CommsResponseParser<Res>[];
    },
  ): Promise<{ res: Res | CommsError; raw: Raw }>;

  public abstract reduceRequestData<RequestPacketType>(
    data: Req,
    request: RequestPacketType,
    ...requestParsers: CommsRequestParser<Req>[]
  ): Req;

  public abstract reduceResponseData<ResponsePacketType>(
    kumuData: KumuActionData,
    response: ResponsePacketType,
    ...responseParsers: CommsResponseParser<Res>[]
  ): Res;

  protected abstract receive<ResponsePacketType>(
    kumuData: KumuActionData,
    raw: Raw,
    response: ResponsePacketType,
    parsers: CommsResponseParser<Res>[],
    resolve: (resp: { res: Res; raw: Raw }) => void,
  ): void;

  protected abstract error(
    error: CommsError,
    resolve: (resp: { res: CommsError; raw: Raw }) => void,
  ): void;
}

/**
 * Specific protocol classes can extended CommsProtocol, to implement
 * their desired protocol or behaviours (e.g. HttpProtocol) then
 * their ClassType can be passed to CommsService at init for overrides.
 *
 * The Protocol Class will be automatically instantiated using the given
 * generic types from CommsService
 */
export class CommsProtocol<
  Req extends KumuRequestDataSchema = KumuRequestDataSchema,
  Res extends KumuResponseDataSchema = KumuResponseDataSchema,
  Raw extends RawResponse = RawResponse,
> extends AbstractCommsProtocol<Req, Res, Raw> {
  /**
   * Runs the request data through the relevant request parsers.
   * Removes internal 'kumu' object before sending
   *
   * @param data - The request data
   */
  public reduceRequestData<RequestPacketType>(
    data: Req,
    request: RequestPacketType,
    ...requestParsers: CommsRequestParser<Req>[]
  ): Req {
    const kumuData = deepMerge({}, data.kumu);
    delete data.kumu;
    return requestParsers.reduce(
      (currentData: Req, parser: CommsRequestParser<Req>) => {
        if (parser.validate(deepMerge({}, currentData), request, kumuData)) {
          return parser.parse(deepMerge({}, currentData), request, kumuData);
        }
        return currentData;
      },
      {} as Req,
    );
  }

  /**
   * Runs the response data through the relevant response parsers
   *
   * @param response - The response data
   */
  public reduceResponseData<ResponsePacketType>(
    kumuData: KumuActionData,
    response: ResponsePacketType,
    ...responseParsers: CommsResponseParser<Res>[]
  ): Res {
    return responseParsers.reduce(
      (currentData: Res, parser: CommsResponseParser<Res>) => {
        if (parser.validate(deepMerge({}, currentData), response, kumuData)) {
          return parser.parse(deepMerge({}, currentData), response, kumuData);
        }
        return currentData;
      },
      {} as Res,
    );
  }

  /**
   * Send data through the protocol
   *
   * @param data - Request payload data
   * @param parsers - Parsers to apply to out/in data
   */
  public send(
    data: Req, // eslint-disable-line @typescript-eslint/no-unused-vars
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    parsers: {
      request: CommsRequestParser<Req>[];
      response: CommsResponseParser<Res>[];
    },
  ): Promise<{ res: Res | CommsError; raw: Raw }> {
    throw new Error('[CommsProtocol] Method not implemented.');
  }

  /**
   * Process data through parsers as it comes in
   *
   * @param response - Response data
   * @param resolve - Resolve function from the request promise
   */
  protected receive<ResponsePacketType>(
    kumuData: KumuActionData,
    raw: Raw,
    response: ResponsePacketType, // eslint-disable-line @typescript-eslint/no-unused-vars
    parsers: CommsResponseParser<Res>[], // eslint-disable-line @typescript-eslint/no-unused-vars
    resolve: (resp: { res: Res; raw: Raw }) => void, // eslint-disable-line @typescript-eslint/no-unused-vars
  ): void {
    throw new Error('[CommsProtocol] Method not implemented.');
  }

  /**
   * Handle errors
   *
   * @param error - CommsError
   * @param resolve - Resolve function from the request promise
   */
  protected error(
    error: CommsError, // eslint-disable-line @typescript-eslint/no-unused-vars
    resolve: (resp: { res: CommsError; raw: Raw }) => void, // eslint-disable-line @typescript-eslint/no-unused-vars
  ): void {
    throw new Error('[CommsProtocol] Method not implemented.');
  }
}
