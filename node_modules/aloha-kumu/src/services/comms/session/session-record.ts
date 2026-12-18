import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import {
  KumuResponseDataSchema,
  RawResponse,
} from '@kumu/services/comms/schema/response/kumu-response-data-schema';

abstract class AbstractRecord<
  Req extends KumuRequestDataSchema,
  Res extends KumuResponseDataSchema,
  Raw extends RawResponse = RawResponse,
> {
  public id: string;
  public request: Req;
  public response: Res;
  public raw: Raw;
  public abstract isSettled: () => boolean;
}

/**
 * An session entry that describes the comms that took place
 * during the session and any relevant data (post-parse)
 */
export class SessionRecord<
  Req extends KumuRequestDataSchema,
  Res extends KumuResponseDataSchema,
  Raw extends RawResponse = RawResponse,
> implements AbstractRecord<Req, Res, Raw>
{
  public id: string;
  public request: Req;
  public response: Res;
  public raw: Raw;
  public createdAt: Date;

  constructor(id: string, request: Req, response: Res, raw: Raw) {
    this.id = id;
    this.request = request;
    this.response = response;
    this.raw = raw;
    this.createdAt = new Date();
  }

  public actionType(): KumuAction {
    return this.request.kumu.action;
  }

  public isSettled(): boolean {
    return this.actionType() === KumuAction.finish;
  }

  public getResponse<T extends Res>(): T {
    return this.response as T;
  }
}
