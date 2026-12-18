import EventEmitter from 'eventemitter3';

import { BaseService } from '@kumu/services/base-service';
import { KumuEventType } from '@kumu/services/services-enums';
import { Log } from '@kumu/utils';

export class EventsService<
  T extends KumuEventType = KumuEventType,
> extends BaseService {
  public readonly router: EventEmitter<T> | CustomEventEmitter<T>;

  constructor() {
    super();
    if (__DEBUG__) {
      this.router = new CustomEventEmitter();
      return;
    }
    this.router = new EventEmitter();
  }

  public async init(): Promise<void> {
    Log.i('[EventsService] Initialising');
  }
}

export class CustomEventEmitter<
  EventTypes extends EventEmitter.ValidEventTypes = string | symbol,
  Context = any,
> extends EventEmitter<EventTypes, Context> {
  emit<T extends EventEmitter.EventNames<EventTypes>>(
    event: T,
    ...args: EventEmitter.EventArgs<EventTypes, T>
  ): boolean {
    Log.events(`[EventEmit] ${String(args)}`, String(event));
    return super.emit(event, ...args);
  }
}
