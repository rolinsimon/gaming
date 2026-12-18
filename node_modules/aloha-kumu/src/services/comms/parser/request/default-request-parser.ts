import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { CommsRequestParser } from '@kumu/services/comms/parser/comms-parser';
import {
KumuAction,
KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { AxiosRequestConfig } from 'axios';

/**
 * Adds the typical headers associated with
 * outgoing http data packets
 *
 * @example
 * "Content-Type": "application/json"
 * "method": "POST"
 */
export class DefaultRequestParser
  implements
    CommsRequestParser<
      KumuRequestDataSchema,
      AxiosRequestConfig<KumuRequestDataSchema>
    >
{
  protected commsService;

  constructor() {
    this.commsService = registry.getService(CommsService);
  }

  public validate(
    data: object, // eslint-disable-line @typescript-eslint/no-unused-vars
    request: AxiosRequestConfig<KumuRequestDataSchema>, // eslint-disable-line @typescript-eslint/no-unused-vars
    kumuData: KumuActionData // eslint-disable-line @typescript-eslint/no-unused-vars
  ): boolean {
    return true;
  }

  public parse(
    data: KumuRequestDataSchema,
    request: AxiosRequestConfig<KumuRequestDataSchema>,
    kumuData: KumuActionData
  ): KumuRequestDataSchema {
    if (!request.headers) {
      request.headers = {};
    }

    request.headers.Authorization = this.commsService.getHeadersAuthorization();
    request.baseURL = this.commsService.getBaseURL();

    request.headers['Content-Type'] = 'application/json';
    if (kumuData.action === KumuAction.init) {
      request.method = 'GET';
    } else if (kumuData.action === KumuAction.wager) {
      request.method = 'POST';
    } else if (kumuData.action === KumuAction.finish) {
      request.method = 'PUT';
    }

    request.url = kumuData.action;

    return data;
  }
}
