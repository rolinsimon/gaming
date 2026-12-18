import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
GameSettingCookiesName,
GameSettingsEvent,
IncomingVendorEvent,
ReelStateAnimationKeys,
} from '@kumu/services/services-enums';

export class SpinBehavior {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  /**Is turbo mode allowed */
  protected turboModeAllowed: boolean;
  /**Is turbo mode set to RUN */
  protected turboModeEnable: boolean;
  /**Is super turbo mode allowed */
  protected superTurboModeAllowed: boolean;
  /**Is super turbo mode set to RUN */
  protected superTurboModeEnable: boolean;
  /**Is skip spins allowed */
  protected isSkipAllowed: boolean;
  /**Is spin has been skipped */
  protected isSpinIsSkip: boolean;

  constructor(protected gameSettingsService: GameSettingsService) {
    this.turboModeAllowed = false;
    this.turboModeEnable = false;
    this.superTurboModeAllowed = false;
    this.superTurboModeEnable = false;
    this.isSkipAllowed = false;
    this.events = registry.getService(EventsService);
    this.addListeners();
  }
  /** Add Listeners for game settings */
  protected addListeners() {
    this.events.router.on(GameSettingsEvent.onSkipSpin, () => {
      this.skipSpin();
    });
     
    this.events.router.on(IncomingVendorEvent.onStartGame, (data: any) => {
      this.registerTurboAuthorisation(!data.disabledTurbo);
      this.registerSuperTurboAuthorisation(!data.disabledSuperTurbo);
      this.registerSkipAuthorisation(!data.disabledSlamStop);
    });
    this.events.router.on(GameSettingsEvent.onTurboModeEnable, () => {
      this.setTurboMode(true);
    });
    this.events.router.on(GameSettingsEvent.onTurboModeDisable, () => {
      this.setTurboMode(false);
    });
    this.events.router.on(GameSettingsEvent.onSuperTurboModeEnable, () => {
      this.setSuperTurboMode(true);
    });
    this.events.router.on(GameSettingsEvent.onSuperTurboModeDisable, () => {
      this.setSuperTurboMode(false);
    });
  }

  /** Register if turbo mode is authorized */
  public registerTurboAuthorisation(isAllowed: boolean): void {
    this.turboModeAllowed = isAllowed;
  }

  /** Register if super turbo mode is authorized */
  public registerSuperTurboAuthorisation(isAllowed: boolean): void {
    this.superTurboModeAllowed = isAllowed;
  }

  /** Register if skip is authorized */
  public registerSkipAuthorisation(isAllowed: boolean): void {
    this.isSkipAllowed = isAllowed;
  }

  /** Get the authorisation for Turbo Mode */
  public isTurboModeAuthorised(): boolean {
    return this.turboModeAllowed;
  }

  /** Get the authorisation for Super Turbo Mode */
  public isSuperTurboModeAuthorised(): boolean {
    return this.superTurboModeAllowed;
  }

  /** Get the authorisation for Turbo skip */
  public isSkipAuthorised(): boolean {
    return this.isSkipAllowed;
  }

  /** When the action skip is made */
  public skipSpin() {
    if (this.isSpinAccelerated() === false) {
      this.isSpinIsSkip = true;
    }
  }

  /** Reset the skip action */
  public resetSpinSkipped() {
    this.isSpinIsSkip = false;
  }

  /** Access isSpinIsSkip */
  public isSpkipped(): boolean {
    return this.isSpinIsSkip;
  }

  /** Access is Spin must be accelerated */
  public isSpinAccelerated(): boolean {
    return (
      this.isSpinIsSkip || this.turboModeEnable || this.superTurboModeEnable
    );
  }

  public reelStateAnimationMode(): ReelStateAnimationKeys {
    if (this.isSpinIsSkip) {
      return ReelStateAnimationKeys.skip;
    }
    if (this.turboModeEnable) {
      return ReelStateAnimationKeys.turbo;
    }
    if (this.superTurboModeEnable) {
      return ReelStateAnimationKeys.superTurbo;
    }
    return ReelStateAnimationKeys.default;
  }

  /** Modify the current state of turbo mode */
  protected setTurboMode(enable: boolean) {
    let turboMode = enable;
    if (this.turboModeAllowed === false) {
      turboMode = false;
    }
    this.gameSettingsService.recordSetting(
      GameSettingCookiesName.turboMode,
      '' + turboMode
    );
    this.turboModeEnable = turboMode;
  }

  /** Get the current state of turbo mode */
  public getTurboMode(): boolean {
    return this.turboModeEnable;
  }

  /** Modify the current state of turbo mode */
  protected setSuperTurboMode(enable: boolean) {
    let superTurboMode = enable;
    if (this.superTurboModeAllowed === false) {
      superTurboMode = false;
    }
    this.gameSettingsService.recordSetting(
      GameSettingCookiesName.superTurboMode,
      '' + superTurboMode
    );
    this.superTurboModeEnable = superTurboMode;
  }

  /** Get the current state of turbo mode */
  public getSuperTurboMode(): boolean {
    return this.superTurboModeEnable;
  }

  /** Get the current state of turbo mode */
  public isTurboActived(): boolean {
    return this.turboModeEnable || this.superTurboModeEnable;
  }
}
