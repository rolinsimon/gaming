import { urlParamNames } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import {
IJuridictionProps,
juridictionProperties,
} from '@kumu/services/juridiction/juridiction-props';
import { JuridictionService } from '@kumu/services/juridiction/juridiction-service';
import {
GameSettingsEvent,
IncomingVendorEvent,
} from '@kumu/services/services-enums';
import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';

export class HacksawJuridictionService extends JuridictionService {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;

  constructor() {
    super();
    this.eventsService = registry.getService(EventsService);
    this.eventsService.router.once(
      IncomingVendorEvent.onStartGame,
      (data: HacksawCasino.Events.StartGameData) => {
        this.initJuridiction(data);
      }
    );
  }

  public initJuridiction(data: HacksawCasino.Events.StartGameData) {
    if (data === undefined || data.jurisdiction === undefined) {
      return;
    }
    let juri = data.jurisdiction;
    if (__DEBUG__ || __STAGING__) {
      const searchParams = new URLSearchParams(window.location.search);
      if (searchParams.has(urlParamNames.jurisdiction)) {
        juri = searchParams.get(urlParamNames.jurisdiction);
      }
    }
    this.juridictionProps = juridictionProperties.filter(
      (jurisdiction: IJuridictionProps) => {
        return (
          jurisdiction.name === juri ||
          jurisdiction.acronym.toLocaleLowerCase() ===
          juri.toLocaleLowerCase()
        );
      }
    )[0];

    this.eventsService.router.emit(GameSettingsEvent.onSetJuridiction);
  }
}
