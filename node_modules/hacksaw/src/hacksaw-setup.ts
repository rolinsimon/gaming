import { HtmlMenuContainerComponent } from '@kumu/components/html/menu/html-menu-container-component';
import { UIComponent } from '@kumu/components/html/ui/ui-component';
import { KumuDebugContents, KumuStates } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { SessionRecord } from '@kumu/services/comms/session/session-record';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { BaseSetup } from '@kumu/setup/base-setup';

import { HacksawPreloaderComponent } from '@hacksaw/components/preloader/hs-preloader-component';
import { HacksawCasinoProtocol } from '@hacksaw/services/comms/protocol/hs-casino-protocol';
import { HacksawDeviceService } from '@hacksaw/services/device-service';
import { HacksawCasinoI18nService } from '@hacksaw/services/i18n/hs-casino-i18n-service';
import { HacksawJuridictionService } from '@hacksaw/services/juridiction/juridiction-service';
import { HacksawCasinoLocalisationService } from '@hacksaw/services/localisation/hs-casino-localisation-service';
import { HacksawUiService } from '@hacksaw/services/ui/ui-service';
import { HacksawInitState } from '@hacksaw/states/hs-init';

export class HacksawSetup extends BaseSetup {
  public registerClasses(): void {
    registry.replaceClass(KumuStates.INIT, HacksawInitState);
  }

  public async registerServices(): Promise<void> {
    registry.replaceService(new HacksawCasinoI18nService());
    registry.replaceService(new HacksawCasinoLocalisationService());
    registry.replaceService(new HacksawJuridictionService());

    registry.replaceService(
      new CommsService(SessionRecord, HacksawCasinoProtocol),
    );
    registry.addService(new HacksawUiService());
    registry.replaceService(new HacksawDeviceService());
  }

  public registerComponents(): void {
    if (__DEBUG__ || __STAGING__) {
      // const debugService = registry.getService(DebugToolService);
      // debugService.registerForcer(hsDebugForcerScenario)
      registry.removeClass(KumuDebugContents.CHEAT_TOOL);
    }
    registry.removeComponent(UIComponent);
    registry.removeComponent(HtmlMenuContainerComponent);
    registry.replaceComponent(new HacksawPreloaderComponent());
  }

  public preloadComplete(): Promise<void> {
    const financial = registry.getService(GameSettingsService).getFinancial();
    financial.setCoinValues([1]);
    return Promise.resolve();
  }
}
