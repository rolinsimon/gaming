import { BaseComponent } from '@kumu/components/base-component';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import {
GameSettingCookiesName,
GameSettingsEvent,
svgSheet,
} from '@kumu/services/services-enums';

import { AssetService } from '@kumu/services/assets/asset-service';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { renderTemplate } from '@kumu/utils';

import { registry } from '@kumu/registry/registry';
import uiButtonTemplate from '@hacksaw/components/ui/ui-menu-button.html.ejs';
import { HacksawComponent } from '@hacksaw/services/services-enums';

const IntroSkipUiButtonIds = {
  SKIP_INTRO_BUTTON: 'skip-intro-btn-id',
  SKIP_INTRO_ICON: 'skip-Intro-icon-id',
  ICON_INTRO_ON: 'button_skip_intro_on',
  ICON_INTRO_SKIPPED: 'button_skip_intro_off',
} as const;
export interface IHacksawIntroSkipProps {}

export class IntroSkipUiButton extends BaseComponent<IHacksawIntroSkipProps> {
  /** i18nService {@link i18nService}*/
  protected i18nService: i18nService;
  /** AssetService {@link AssetService}*/
  protected assetService: AssetService;
  /** GameSettingsService {@link GameSettingsService}*/
  protected gameSettingsService: GameSettingsService;
  /** EventsService {@link EventsService}*/
  declare protected eventsService: EventsService;
  protected iconOnName: string;
  protected iconSkippedName: string;
  protected isSkipped: boolean;

  public init(): void {
    this.i18nService = registry.getService(i18nService);
    this.assetService = registry.getService(AssetService);
    this.eventsService = registry.getService(EventsService);

    this.gameSettingsService = registry.getService(GameSettingsService);

    const gameInfoBtn = document.getElementById(
      HacksawComponent.GAME_INFO_BUTTON
    ) as HTMLLIElement;

    this.iconOnName = this.assetService.svgFromSheet(
      svgSheet.kumuUi,
      IntroSkipUiButtonIds.ICON_INTRO_ON
    );
    this.iconSkippedName = this.assetService.svgFromSheet(
      svgSheet.kumuUi,
      IntroSkipUiButtonIds.ICON_INTRO_SKIPPED
    );
    this.isSkipped =
      this.gameSettingsService.getSetting(GameSettingCookiesName.skipIntro) ===
      'true';

    const button = renderTemplate(uiButtonTemplate, {
      button_id: IntroSkipUiButtonIds.SKIP_INTRO_BUTTON,
      button_tittle: this.i18nService.get('skip_intro').toUpperCase(),
      button_icon_id: IntroSkipUiButtonIds.SKIP_INTRO_ICON,
      button_img: this.isSkipped ? this.iconSkippedName : this.iconOnName,
    });
    gameInfoBtn?.parentElement?.insertAdjacentHTML('afterbegin', button);

    const skipIntro = document.getElementById(
      IntroSkipUiButtonIds.SKIP_INTRO_BUTTON
    ) as HTMLImageElement;

    const skipIntroIcon = document.getElementById(
      IntroSkipUiButtonIds.SKIP_INTRO_ICON
    ) as HTMLImageElement;

    this.eventsService.router.on(
      GameSettingsEvent.onIntroSkipSelection,
      (checked: boolean) => {
        this.isSkipped = checked;
        const skipIntro = this.isSkipped
          ? this.iconSkippedName
          : this.iconOnName;
        skipIntroIcon.setAttribute('xlink:href', skipIntro);
      }
    );

    skipIntro?.addEventListener('click', () => {
      this.isSkipped = !this.isSkipped;
      this.gameSettingsService.recordSetting(
        GameSettingCookiesName.skipIntro,
        '' + this.isSkipped
      );
      const skipIntro = this.isSkipped ? this.iconSkippedName : this.iconOnName;
      skipIntroIcon.setAttribute('xlink:href', skipIntro);
    });
  }
}
