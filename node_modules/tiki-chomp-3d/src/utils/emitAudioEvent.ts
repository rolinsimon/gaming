import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { AudioEvent } from '@kumu/services/services-enums';

export const emitAnimationEvent = (name: string): void => {
  registry
    .getService(EventsService)
    .router.emit(AudioEvent.onAnimationPlayed, name);
};
