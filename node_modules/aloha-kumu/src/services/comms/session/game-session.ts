import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import { KumuResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { SessionRecord } from '@kumu/services/comms/session/session-record';

/**
 * Stores all the comms for the current session and
 * exposes useful api to consult the session state
 */
export class GameSession<
  Req extends KumuRequestDataSchema,
  Res extends KumuResponseDataSchema,
  Rec extends SessionRecord<Req, Res> = SessionRecord<Req, Res>,
> {
  public static MAX_HISTORY_RECORDS = __PRODUCTION__
    ? 3
    : __STAGING__
      ? 50
      : Infinity;
  protected history: Rec[];

  constructor() {
    this.history = [];
  }

  public addRecord(record: Rec): void {
    if (this.history.length >= GameSession.MAX_HISTORY_RECORDS) {
      this.history = [
        ...this.history.slice(0, 1),
        ...this.history.slice(2, this.history.length),
        record,
      ];
    } else {
      this.history.push(record);
    }
  }

  public initRecord(): Rec {
    return this.history[0];
  }

  public current(): Rec {
    const record = this.history.slice(this.history.length - 1)[0];
    if (record?.isSettled()) {
      return null;
    }
    return record;
  }

  public getRecord(id: string): Rec {
    return this.history.find((rec) => rec.id === id);
  }

  public length(): number {
    return this.history.length;
  }

  public getHistory(): Rec[] {
    return this.history;
  }
}
