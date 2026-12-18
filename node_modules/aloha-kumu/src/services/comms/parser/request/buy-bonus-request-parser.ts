import { AxiosRequestConfig } from 'axios';

import { CommsRequestParser } from '@kumu/services/comms/parser/comms-parser';
import {
  KumuAction,
  KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { RawResponse } from '@kumu/services/comms/schema/response/kumu-response-data-schema';

type DebugRequestDataSchema = KumuRequestDataSchema & {
  wagerType: string;
};

export class AlohaBuyBonusCommsRequestParser implements CommsRequestParser<DebugRequestDataSchema> {
  public validate(
    data: RawResponse,
    request: AxiosRequestConfig<KumuRequestDataSchema>,
    kumuData: KumuActionData
  ): boolean {
    return kumuData.action === KumuAction.buy;
  }

  public parse(
    data: DebugRequestDataSchema,
    request: AxiosRequestConfig<DebugRequestDataSchema>,
    kumuData: KumuActionData
  ): DebugRequestDataSchema {
    request.method = 'POST';
    request.url = KumuAction.wager;
    data.wagerType = kumuData.name;

    return data;
  }
}
