import {
ATT_HTML_TITLE,
ATT_MENU_HEIGHT,
ATT_MENU_WIDTH,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { AbstractMenuContent } from '@kumu/components/html/menu/content/abstract-menu-content';
import settingsContainerTemplate from '@kumu/components/html/menu/content/default-settings-content.html.ejs';
import {
KumuMenuContentIds,
SettingsContentBtnIds,
SettingsContentOptionnalIds,
} from '@kumu/components/html/menu/html-menu-enums';
import { HtmlOnOFFButton } from '@kumu/global/classes/html/html-on-off-button';
import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { splitValueUnit } from '@kumu/global/functions/split-value-unit';
import { ValueUnit } from '@kumu/global/global-interfaces';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { Audio } from '@kumu/services/game-settings/audio';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
AssetScale,
GameSettingCookiesName,
GameSettingsEvent,
svgSheet,
} from '@kumu/services/services-enums';
import { Log,renderTemplate } from '@kumu/utils';

/**
 * Content for the Setting page
 */
export class SettingsContent extends AbstractMenuContent {
  /** GameSettingsService {@link GameSettingsService} */
  protected declare gameSettingsService: GameSettingsService;
  /** AssetService {@link AssetService} */
  protected declare assetService: AssetService;
  /** Audio From GameSettingsService {@link Audio} */
  protected audio: Audio;
  /** Map of the buttons present */
  protected declare buttons: Map<string, HtmlOnOFFButton>;
  /** current height of the menu */
  private currentHeight: ValueUnit;
  /** Button to refresh the game */
  private declare refreshButton: HTMLButtonElement;

  constructor(id: string, contentContainer: HTMLDivElement) {
    super(id, contentContainer);
    this.audio = this.gameSettingsService.getAudio();

    this.currentHeight = splitValueUnit(
      this.content.getAttribute(ATT_MENU_HEIGHT)
    );
    this.initOrRemoveOptionnalSettings();
    this.initButtonsFromLocalStorage();
  }

  protected createContent(): string {
    return renderTemplate(settingsContainerTemplate, {
      id_settings_container: this.id,
      menu_height: ATT_MENU_HEIGHT,
      menu_width: ATT_MENU_WIDTH,
      menu_title: ATT_HTML_TITLE,
      id_turbo_mode_option: SettingsContentOptionnalIds.TURBO_MODE,
      id_super_turbo_mode_option: SettingsContentOptionnalIds.SUPER_TURBO_MODE,
      id_language_option: SettingsContentOptionnalIds.LANGUAGE,
      all_sounds_text: this.i18nService.get('all_sounds'),
      sounds_effect_text: this.i18nService.get('sounds_effect'),
      music_text: this.i18nService.get('music'),
      graphics_quality_text: this.i18nService.get('graphics_quality'),
      low_text: this.i18nService.get('low'),
      medium_text: this.i18nService.get('medium'),
      high_text: this.i18nService.get('high'),
      low_value: AssetScale.LOW,
      medium_value: AssetScale.MED,
      high_value: AssetScale.HIGH,
      language_text: this.i18nService.get('language'),
      english_text: this.i18nService.get('english'),
      english_unicode: 'en-us',
      french_text: this.i18nService.get('french'),
      french_unicode: 'fr-FR',
      id_refresh_button: SettingsContentBtnIds.REFRESH,
      refresh_text: this.i18nService.get('refresh'),
      turbo_mode_text: this.i18nService.get('turbo_mode'),
      super_turbo_mode_text: this.i18nService.get('super_turbo_mode'),
      id_all_sounds_button: SettingsContentBtnIds.ALL_SOUNDS,
      id_sounds_effect_button: SettingsContentBtnIds.SOUNDS_EFFET,
      id_music_button: SettingsContentBtnIds.MUSIC,
      id_turbo_mode_button: SettingsContentBtnIds.TURBO_MODE,
      id_super_turbo_mode_button: SettingsContentBtnIds.SUPER_TURBO_MODE,
      id_settings_close_button: SettingsContentBtnIds.SETTINGS_CLOSE,
      id_graphics_quality_list: SettingsContentBtnIds.GRAPHICS_QUALITY,
      id_language_list: SettingsContentBtnIds.LANGUAGE,
      skip_intro_text: this.i18nService.get('skip_intro'),
      id_skip_intro_button: SettingsContentBtnIds.SKIP_INTRO,
    });
  }

  /**
   * Initialise Optionnal settings
   */
  protected initOrRemoveOptionnalSettings(): void {
    const spinBehavior = this.gameSettingsService.getSpinBehavior();
    if (spinBehavior.isTurboModeAuthorised() === false) {
      this.removeSetting(SettingsContentOptionnalIds.TURBO_MODE);
      this.buttons.delete(SettingsContentBtnIds.TURBO_MODE);
    } else {
      this.buttons
        .get(SettingsContentBtnIds.TURBO_MODE)
        .switchPosition(
          this.gameSettingsService.getSetting(
            GameSettingCookiesName.turboMode
          ) === 'true'
        );
      this.onTurboModeEvent();
    }
    if (spinBehavior.isSuperTurboModeAuthorised() === false) {
      this.removeSetting(SettingsContentOptionnalIds.SUPER_TURBO_MODE);
      this.buttons.delete(SettingsContentBtnIds.SUPER_TURBO_MODE);
    } else {
      this.buttons
        .get(SettingsContentBtnIds.SUPER_TURBO_MODE)
        .switchPosition(
          this.gameSettingsService.getSetting(
            GameSettingCookiesName.superTurboMode
          ) === 'true'
        );
      this.onSuperTurboModeEvent();
    }
  }

  /**
   * Initilisate buttons position from locale storage
   */
  protected initButtonsFromLocalStorage(): void {
    const musicMuted = this.audio.getMusicMuted();
    const effectMuted = this.audio.getEffectMuted();
    this.buttons.get(SettingsContentBtnIds.MUSIC).switchPosition(!musicMuted);

    this.buttons
      .get(SettingsContentBtnIds.SOUNDS_EFFET)
      .switchPosition(!effectMuted);

    this.switchAllSoundButton();

    this.buttons
      .get(SettingsContentBtnIds.SKIP_INTRO)
      .switchPosition(
        this.gameSettingsService.getSetting(
          GameSettingCookiesName.skipIntro
        ) === 'true'
      );
  }

  /**
   * Remove optionnal setting
   * @param id - of the setting to remove
   */
  private removeSetting(id: string): void {
    const div = document.getElementById(id) as HTMLDivElement;
    const divHeight = splitValueUnit(div.style.height);
    if (divHeight.unit !== this.currentHeight.unit) {
      Log.throw(
        `[SettingsContent.removeSetting] Units between 'Menu' and 'Option ${id}' are not compatible`
      );
    }
    this.content.setAttribute(
      ATT_MENU_HEIGHT,
      this.currentHeight.value - divHeight.value + divHeight.unit
    );
    div.remove();
  }

  protected createListeners(): void {
    this.assetService = registry.getService(AssetService);

    const allSounds = new HtmlOnOFFButton(
      SettingsContentBtnIds.ALL_SOUNDS,
      this.assetService.svgFromSheet(svgSheet.kumuMenu, 'button_sound_on'),
      this.assetService.svgFromSheet(svgSheet.kumuMenu, 'button_sound_off'),
      true,
      () => this.onAllSoundsEvent()
    );

    const btnOnName = this.assetService.svgFromSheet(
      svgSheet.kumuMenu,
      'button_setting_on'
    );
    const btnOffName = this.assetService.svgFromSheet(
      svgSheet.kumuMenu,
      'button_setting_off'
    );

    const sounds = new HtmlOnOFFButton(
      SettingsContentBtnIds.SOUNDS_EFFET,
      btnOnName,
      btnOffName,
      true,
      () => this.onSoundEffectEvent()
    );
    const music = new HtmlOnOFFButton(
      SettingsContentBtnIds.MUSIC,
      btnOnName,
      btnOffName,
      true,
      () => this.onMusicEvent()
    );

    const turbo = new HtmlOnOFFButton(
      SettingsContentBtnIds.TURBO_MODE,
      btnOnName,
      btnOffName,
      false,
      () => this.onTurboModeEvent()
    );

    const superTurbo = new HtmlOnOFFButton(
      SettingsContentBtnIds.SUPER_TURBO_MODE,
      btnOnName,
      btnOffName,
      false,
      () => this.onSuperTurboModeEvent()
    );

    const skipIntro = new HtmlOnOFFButton(
      SettingsContentBtnIds.SKIP_INTRO,
      btnOnName,
      btnOffName,
      false,
      () => this.onSkipIntroEvent()
    );

    const quality = document.getElementById(
      SettingsContentBtnIds.GRAPHICS_QUALITY
    ) as HTMLSelectElement;
    quality.value = this.gameSettingsService.getSetting(
      GameSettingCookiesName.graphicQuality
    );
    quality.addEventListener('change', (event: Event) =>
      this.onGraphicQualityEvent(event.target as HTMLSelectElement)
    );

    const language = document.getElementById(
      SettingsContentBtnIds.LANGUAGE
    ) as HTMLSelectElement;
    language.value = this.gameSettingsService.getSetting(
      GameSettingCookiesName.language
    );
    language.addEventListener('change', (event: Event) =>
      this.onLanguageEvent(event.target as HTMLSelectElement)
    );

    this.refreshButton = document.getElementById(
      SettingsContentBtnIds.REFRESH
    ) as HTMLButtonElement;
    this.refreshButton.style.display = 'none';
    addKumuClickListeners(this.refreshButton, () => {
      window.location.reload();
    });

    this.buttons = new Map([
      [allSounds.getId(), allSounds],
      [sounds.getId(), sounds],
      [music.getId(), music],
      [turbo.getId(), turbo],
      [superTurbo.getId(), superTurbo],
      [skipIntro.getId(), skipIntro],
    ]);

    addKumuClickListeners(
      document.getElementById(SettingsContentBtnIds.SETTINGS_CLOSE),
      () =>
        this.menuComponent.changeContentTo(KumuMenuContentIds.BUTTONS_CONTAINER)
    );
  }

  /**
   * Action on all sound button event
   */
  protected onAllSoundsEvent(): void {
    const allSoundposition = this.buttons
      .get(SettingsContentBtnIds.ALL_SOUNDS)
      .getPosition();
    this.onSoundEffectEvent(allSoundposition);
    this.onMusicEvent(allSoundposition);
  }

  /**
   * Position all the sounds button
   */
  protected switchAllSoundButton(): void {
    const allSoundButton = this.buttons.get(SettingsContentBtnIds.ALL_SOUNDS);
    const soundsButton = this.buttons.get(SettingsContentBtnIds.SOUNDS_EFFET);
    const musicButton = this.buttons.get(SettingsContentBtnIds.MUSIC);
    if (
      soundsButton.getPosition() === false &&
      musicButton.getPosition() === false
    ) {
      allSoundButton.switchPosition(false);
    } else {
      allSoundButton.switchPosition(true);
    }
  }

  /**
   * Action on sound effect button event
   * @param force - to force the position of the button
   */
  protected onSoundEffectEvent(force: boolean = null): void {
    const soundButton = this.buttons.get(SettingsContentBtnIds.SOUNDS_EFFET);
    const position = force ?? soundButton.getPosition();
    soundButton.switchPosition(position);
    this.audio.setEffectsMuted(!position);
    if (force === null) {
      this.switchAllSoundButton();
    }
  }

  /**
   * Action on music button event
   * @param force - to force the position of the button
   */
  protected onMusicEvent(force: boolean = null): void {
    const soundButton = this.buttons.get(SettingsContentBtnIds.MUSIC);
    const position = force ?? soundButton.getPosition();
    soundButton.switchPosition(position);
    this.audio.setMusicMuted(!position);
    if (force === null) {
      this.switchAllSoundButton();
    }
  }

  /**
   * Action on Turbo mode button event
   */
  protected onTurboModeEvent(): void {
    if (this.buttons.get(SettingsContentBtnIds.TURBO_MODE).getPosition()) {
      this.eventsService.router.emit(GameSettingsEvent.onTurboModeEnable);
      this.buttons
        .get(SettingsContentBtnIds.SUPER_TURBO_MODE)
        .switchPosition(false);
      this.onSuperTurboModeEvent();
    } else {
      this.eventsService.router.emit(GameSettingsEvent.onTurboModeDisable);
    }
  }

  /**
   * Action on Super Turbo mode button event
   */
  protected onSuperTurboModeEvent(): void {
    if (
      this.buttons.get(SettingsContentBtnIds.SUPER_TURBO_MODE).getPosition()
    ) {
      this.eventsService.router.emit(GameSettingsEvent.onSuperTurboModeEnable);
      this.buttons.get(SettingsContentBtnIds.TURBO_MODE).switchPosition(false);
      this.onTurboModeEvent();
    } else {
      this.eventsService.router.emit(GameSettingsEvent.onSuperTurboModeDisable);
    }
  }

  /**
   * Action on Skip intro button event
   */
  protected onSkipIntroEvent(): void {
    this.gameSettingsService.recordSetting(
      GameSettingCookiesName.skipIntro,
      '' + this.buttons.get(SettingsContentBtnIds.SKIP_INTRO).getPosition()
    );
    Log.d('[SettingsContent.onSkipIntroEvent] TODO write some more code here');
  }

  /**
   * Action on Graphics quality selector event
   */
  protected onGraphicQualityEvent(select: HTMLSelectElement): void {
    this.gameSettingsService.recordSetting(
      GameSettingCookiesName.graphicQuality,
      select.value
    );
    this.refreshButton.style.display = 'block';
    Log.d(
      '[SettingsContent.onGraphicQualityEvent] TODO write some more code here'
    );
  }

  /**
   * Action on Language selector event
   */
  protected onLanguageEvent(select: HTMLSelectElement): void {
    this.gameSettingsService.recordSetting(
      GameSettingCookiesName.language,
      select.value
    );
    this.refreshButton.style.display = 'block';
    Log.d('[SettingsContent.onLanguageEvent] TODO write some more code here');
  }
}
