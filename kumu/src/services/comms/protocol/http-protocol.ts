import axios, { AxiosError, AxiosRequestConfig, AxiosResponse } from 'axios';
import { Log, deepMerge } from '@kumu/utils';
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
import {
  KumuResponseDataSchema,
  RawResponse,
} from '@kumu/services/comms/schema/response/kumu-response-data-schema';

export class HttpProtocol<
  Req extends KumuRequestDataSchema = KumuRequestDataSchema,
  Res extends KumuResponseDataSchema = KumuResponseDataSchema,
  Raw extends RawResponse = RawResponse,
> extends CommsProtocol<Req, Res, Raw> {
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
        const axiosRequest = {
          data,
        } as AxiosRequestConfig;
        axiosRequest.data = this.reduceRequestData<AxiosRequestConfig<Req>>(
          data,
          axiosRequest,
          ...parsers.request
        );
        Log.c('pink', `[HttpProtocol] Out '(${kumuData.action})' > :\t`, axiosRequest.data);
        axios
          .request(axiosRequest)
          .then((axiosResponse: AxiosResponse<Raw, Req>) => {
            this.receive<AxiosResponse<Raw, Req>>(
              kumuData,
              axiosResponse.data,
              axiosResponse,
              parsers.response,
              resolve
            );
          })
          .catch((error: AxiosError) => {
            Log.c('black', 'error', error);
            this.error(new CommsError(error, error.code), resolve);
          });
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
    Log.c('pink', `[HttpProtocol] < In '(${kumuData.action})' :\t`, res);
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
