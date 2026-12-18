import { AlohaContainer } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { IncomingVendorEvent } from '@kumu/services/services-enums';
import { InitState } from '@kumu/services/state/states/init';

import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { HacksawCasinoEventsService } from '@hacksaw/services/events/hs-casino-events-service';

export class HacksawInitState extends InitState {
  public async onEnter(): Promise<void> {
    await this.resolveStartGameData();
    await registry.getService(CommsService).sendRequest({
      kumu: { action: KumuAction.init },
    });
    await super.onEnter();
  }

  protected scheduleShowIntroPopup(): void {
    const showIntro = () => {
      this.complete();
    };

    if (this.getCachedStartGameData()) {
      showIntro();
      return;
    }

    this.eventsService.router.once(IncomingVendorEvent.onStartGame, showIntro);
  }

  protected scheduleSkipIntro(): void {
    const skipIntro = async () => {
      await this.animationAdapter.sceneSkipGameIntro();
      const container3D = document.getElementById(
        AlohaContainer.aloha3D,
      ) as HTMLDivElement;
      container3D.style.pointerEvents = 'auto';
      return this.skip();
    };

    if (this.getCachedStartGameData()) {
      void skipIntro();
      return;
    }

    this.eventsService.router.once(IncomingVendorEvent.onStartGame, skipIntro);
  }

  protected resolveStartGameData(): Promise<HacksawCasino.Events.StartGameData> {
    const cached = this.getCachedStartGameData();
    if (cached) {
      return Promise.resolve(cached);
    }

    return new Promise((resolve) => {
      this.eventsService.router.once(
        IncomingVendorEvent.onStartGame,
        (data: HacksawCasino.Events.StartGameData) => {
          resolve(data);
        },
      );
    });
  }

  protected getCachedStartGameData():
    HacksawCasino.Events.StartGameData | undefined {
    return registry.getService(HacksawCasinoEventsService).getStartGameData();
  }
}
