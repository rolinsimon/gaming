import { AxiosRequestConfig } from 'axios';

import { CommsRequestParser } from '@kumu/services/comms/parser/comms-parser';
import {
  KumuAction,
  KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';

const validActions = [KumuAction.init, KumuAction.wager, KumuAction.finish];

export class AlohaCommsRequestParser implements CommsRequestParser<KumuRequestDataSchema> {
  public validate(
    data: any,
    request: AxiosRequestConfig<KumuRequestDataSchema>,
    kumuData: KumuActionData
  ): boolean {
    return validActions.includes(kumuData.action);
  }

  public parse(
    data: KumuRequestDataSchema,
    request: AxiosRequestConfig<KumuRequestDataSchema>,
    kumuData: KumuActionData
  ): KumuRequestDataSchema {
    request.url = kumuData.action;
    data.wagerType = 'BASIC';

    return data;
  }
}
