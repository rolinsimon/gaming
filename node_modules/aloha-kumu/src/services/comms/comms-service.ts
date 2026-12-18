import { ClassType } from '@kumu/global/types/class-type';
import { registry } from '@kumu/registry/registry';
import { BaseService } from '@kumu/services/base-service';
import {
  CommsRequestParser,
  CommsResponseParser,
} from '@kumu/services/comms/parser/comms-parser';
import {
  CommsError,
  CommsProtocol,
} from '@kumu/services/comms/protocol/comms-protocol';
import { HttpProtocol } from '@kumu/services/comms/protocol/http-protocol';
import {
  KumuAction,
  KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuRequestDataSchema } from '@kumu/services/comms/schema/request/kumu-request-data-schema';
import {
  KumuResponseDataSchema,
  RawResponse,
} from '@kumu/services/comms/schema/response/kumu-response-data-schema';
import { GameSession } from '@kumu/services/comms/session/game-session';
import { SessionRecord } from '@kumu/services/comms/session/session-record';
import { EventsService } from '@kumu/services/events/events-service';
import { CommsEvent, OutgoingVendorEvent } from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';

/**
 * Provides a common api for games to setup and perform communications
 * with the backend.
 *
 * Add/remove parsers to manipulate outgoing or incoming data in any
 * way necessary, they will run in order of when they are added.
 *
 * This service can be overriden to supply custom request/response schemas
 * and custom game session records, giving full control over how comms
 * data is sent, received and stored.
 *
 * @example
 * ```
 * Services.deregister(KumuServices.COMMS);
 * this.commsService = Services.register('CommsService',
 *   new CommsService<CustomRequestDataSchema, CustomResponseDataSchema>(
 *     CustomSessionRecord
 *   )
 * );
 * ```
 */
export class CommsService<
  Req extends KumuRequestDataSchema = KumuRequestDataSchema,
  Res extends KumuResponseDataSchema = KumuResponseDataSchema,
  Raw extends RawResponse = RawResponse,
> extends BaseService {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  protected Record: ClassType<SessionRecord<Req, Res, Raw>>;
  protected Protocol: ClassType<CommsProtocol<Req, Res, Raw>>;
  protected session: GameSession<
    Req,
    Res,
    SessionRecord<Req, Res, RawResponse>
  >;
  protected protocol: CommsProtocol<Req, Res, Raw>;
  protected parsers: {
    request: CommsRequestParser<Req>[];
    response: CommsResponseParser<Res>[];
  };
  protected baseURL: string;
  protected headersAuthorization: string;

  constructor(
    Record: ClassType<SessionRecord<Req, Res, Raw>> = SessionRecord<
      Req,
      Res,
      Raw
    >,
    Protocol: ClassType<CommsProtocol<Req, Res, Raw>> = HttpProtocol<
      Req,
      Res,
      Raw
    >,
  ) {
    super();
    this.eventsService = registry.getService(EventsService);
    this.Record = Record;
    this.Protocol = Protocol;
  }

  public async init(): Promise<void> {
    this.protocol = new this.Protocol();
    this.session = new GameSession();
    this.parsers = {
      request: [],
      response: [],
    };
  }

  /**
   * Gets the session object that stores the comms of the current session
   */
  public gameSession(): GameSession<Req, Res> {
    return this.session;
  }

  public getProtocol(): CommsProtocol {
    return this.protocol;
  }

  public setProtocol(protocol: CommsProtocol<Req, Res, Raw>): void {
    this.protocol = protocol;
  }

  public registerBaseURL(baseUrl: string): void {
    this.baseURL = baseUrl;
  }

  public getBaseURL(): string {
    return this.baseURL;
  }

  public registerHeadersAuthorization(headersAuthorization: string): void {
    this.headersAuthorization = headersAuthorization;
  }

  public getHeadersAuthorization(): string {
    return this.headersAuthorization;
  }

  /**
   * Send a request through the comms protocol and stores the
   * request along with the response in a session record
   *
   * @param req - The request data to send
   */
  public async sendRequest(requestData: Req): Promise<Res> {
    const uid = this.generateUID();
    const record = new this.Record(uid, requestData, null);
    this.eventsService.router.emit(CommsEvent.onCreateRecord, record);
    this.eventsService.router.emit(CommsEvent.onDataOut, requestData);

    // const mutableRequestData = deepMerge({}, requestData);  //Why a deepMerge ??
    const { res, raw } = await this.protocol.send(requestData, this.parsers);

    if (res instanceof CommsError) {
      Log.throw(`[CommsService] Error: ` + res.error.message, res.code);
      this.eventsService.router.emit(CommsEvent.onError, res);
    } else {
      this.eventsService.router.emit(CommsEvent.onDataIn, res);
      record.raw = raw;
      record.response = res;
      this.session.addRecord(record);
      this.eventsService.router.emit(CommsEvent.onAddRecord, record);

      if (
        [KumuAction.buy, KumuAction.wager].includes(requestData.kumu.action)
      ) {
        this.eventsService.router.emit(OutgoingVendorEvent.onGameRoundStarted);
      }

      return res;
    }
  }

  /**
   * Add request parsers which will be used to manipulate any
   * outgoing requests
   *
   * @param parsers - one or more request parsers to add
   */
  public addRequestParsers(...parsers: CommsRequestParser<Req>[]): void {
    this.parsers.request.push(...parsers);
  }

  /**
   * Removes request parsers based on classtype
   *
   * @param parserTypes - a list of any class types to remove
   */
  public removeRequestParsers(
    ...parserTypes: ClassType<CommsRequestParser<Req>>[]
  ): void {
    this.parsers.request = this.parsers.request.filter((parser) => {
      for (const pType of parserTypes) {
        if (parser instanceof pType) {
          return false;
        }
      }
      return true;
    });
  }

  /**
   * Run the response parsers against an already-received packet
   * without emitting comms or vendor events.
   */
  public reduceResponse<Packet>(kumuData: KumuActionData, packet: Packet): Res {
    return this.protocol.reduceResponseData(
      kumuData,
      packet,
      ...this.parsers.response,
    );
  }

  /**
   * Add response parsers which will be used to manipulate any
   * incoming requests
   *
   * @param parsers - one or more response parsers to add
   */
  public addResponseParsers(...parsers: CommsResponseParser<Res>[]): void {
    this.parsers.response.push(...parsers);
  }

  /**
   * Removes response parsers based on classtype
   *
   * @param parserTypes - a list of any class types to remove
   */
  public removeResponseParsers(
    ...parserTypes: ClassType<CommsResponseParser<Res>>[]
  ): void {
    this.parsers.response = this.parsers.response.filter((parser) => {
      for (const pType of parserTypes) {
        if (parser instanceof pType) {
          return false;
        }
      }
      return true;
    });
  }

  protected generateUID(): string {
    const f = (Math.random() * 46656) | 0;
    const s = (Math.random() * 46656) | 0;
    const prefix = ('0000' + (this.session.length() + 1).toString(36)).slice(
      -4,
    );
    const first = ('000' + f.toString(36).toUpperCase()).slice(-3);
    const second = ('000' + s.toString(36).toUpperCase()).slice(-3);
    return `${prefix}-${first}${second}`;
  }
}
