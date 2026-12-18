import { registry } from '@kumu/registry/registry';
import { BaseService } from '@kumu/services/base-service';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsEvent,OutgoingVendorEvent } from '@kumu/services/services-enums';
import { Log } from '@kumu/utils/log';

const PRELOAD_INDICATOR_ID = 'PreloadIndicator';

export class HacksawUiService extends BaseService {
  protected kumuEvents: EventsService;

  public async init(): Promise<void> {
    this.kumuEvents = registry.getService(EventsService);
    this.initListener();
  }

  public initListener() {
    this.kumuEvents.router.on(
      GameSettingsEvent.onPopupShowing,
      (popupContent: HTMLDivElement) => {
        document.body.insertAdjacentElement('beforeend', popupContent);
      }
    );

    this.kumuEvents.router.on(
      OutgoingVendorEvent.onIntroScreenShowing,
      () => this.addPreloadIndicator()
    );

    this.kumuEvents.router.on(
      OutgoingVendorEvent.onGameStarted,
      () => this.addPreloadIndicator()
    );
  }

  /**
   * Add marker div used by E2E test to identify game is ready to interact with.
   * Idempotent - safe to call from multiple event paths.
   */
  protected addPreloadIndicator(): void {
    if (document.getElementById(PRELOAD_INDICATOR_ID)) {
      return;
    }
    const preloadIndicator = document.createElement('div');
    preloadIndicator.id = PRELOAD_INDICATOR_ID;
    document.body.appendChild(preloadIndicator);
    Log.i(`[HacksawUiService] added PreloadIndicator`);
  }
}
