import {
  CommsRequestParser,
  CommsResponseParser,
} from '@kumu/services/comms/parser/comms-parser';
import { createCommonKmsResponseParsers } from '@kumu/services/comms/parser/response/common/kms-response-parsers';
import {
  CommsError,
  CommsProtocol,
} from '@kumu/services/comms/protocol/comms-protocol';
import { KumuActionData } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { KmsRawResponseData } from '@kumu/services/comms/schema/raw/kms/kms-raw-response-schema';
import {
  KumuResponseDataSchema,
  RawResponse,
} from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { Log, deepMerge } from '@kumu/utils';
import { registry } from '@kumu/registry/registry';

const kmsResponseDelayMs = 50;

export class KMSProtocol<
  Req extends KumuRequestDataSchema = KumuRequestDataSchema,
  Res extends KumuResponseDataSchema = KumuResponseDataSchema,
  Raw extends RawResponse = KmsRawResponseData,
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
        const mock = registry
          .getService(DebugToolService)
          .getNextKmsMockForAction(kumuData.action);

        if (mock === undefined) {
          this.error(
            new CommsError(
              new Error(`No KMS mock selected for ${kumuData.action}`),
              'KMS_NO_MOCK'
            ),
            resolve
          );
          return;
        }

        window.setTimeout(() => {
          const raw = mock.raw as unknown as Raw;
          Log.c('pink', `[KMSProtocol] Mock '(${kumuData.action})' :\t`, mock);
          this.receive<KmsRawResponseData>(
            kumuData,
            raw,
            mock.raw,
            [
              ...createCommonKmsResponseParsers<Res>(),
              ...parsers.response,
            ],
            resolve
          );
        }, kmsResponseDelayMs);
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
    Log.c('pink', `[KMSProtocol] < Parsed '(${kumuData.action})' :\t`, res);
    resolve({ res, raw });
  }

  protected error(
    commsError: CommsError,
    resolve: (resp: { res: CommsError; raw: Raw }) => void
  ): void {
    Log.e(`[KMSProtocol] Error`, commsError.error.message);
    resolve({ res: commsError, raw: null });
  }
}

export class KmsDelegatingProtocol<
  Req extends KumuRequestDataSchema = KumuRequestDataSchema,
  Res extends KumuResponseDataSchema = KumuResponseDataSchema,
  Raw extends RawResponse = RawResponse,
> extends CommsProtocol<Req, Res, Raw> {
  protected kmsProtocol: KMSProtocol<Req, Res, Raw>;

  constructor(protected fallbackProtocol: CommsProtocol<Req, Res, Raw>) {
    super();
    this.kmsProtocol = new KMSProtocol<Req, Res, Raw>();
  }

  public send(
    data: Req,
    parsers: {
      request: CommsRequestParser<Req>[];
      response: CommsResponseParser<Res>[];
    }
  ): Promise<{ res: Res | CommsError; raw: Raw }> {
    if (
      registry.hasService(DebugToolService) &&
      registry
        .getService(DebugToolService)
        .hasActiveKmsMockForAction(data.kumu.action)
    ) {
      return this.kmsProtocol.send(data, parsers);
    }

    return this.fallbackProtocol.send(data, parsers);
  }
}
