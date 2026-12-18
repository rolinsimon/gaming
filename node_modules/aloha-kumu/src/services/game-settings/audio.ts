import { registry } from '@kumu/registry/registry';
import { AudioService } from '@kumu/services/audio/audio-service';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
AudioEvent,
GameSettingCookiesName,
GameSettingsEvent,
} from '@kumu/services/services-enums';

export class Audio {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  /** AudioService {@link AudioService} */
  protected audioService: AudioService;
  /** Is music muted */
  protected musicMuted: boolean;
  /** Is music muted */
  protected musicPreviouslyMuted: boolean;
  /** Is sounds effects muted */
  protected effectsMuted: boolean;

  constructor(protected gameSettings: GameSettingsService) {
    this.audioService = registry.getService(AudioService);
    this.events = registry.getService(EventsService);
    this.musicMuted =
      gameSettings.getSetting(GameSettingCookiesName.audioMusicMute) === 'true';
    this.effectsMuted =
      gameSettings.getSetting(GameSettingCookiesName.audioSfxMute) === 'true';
    this.musicPreviouslyMuted = this.musicMuted;
    this.addListeners();
  }

  protected addListeners() {
    this.events.router.on(AudioEvent.onEnableAudio, () => {
      this.setMusicMuted(this.musicPreviouslyMuted);
      this.setEffectsMuted(false);
    });
    this.events.router.on(AudioEvent.onMuteAudio, () => {
      this.musicPreviouslyMuted = this.musicMuted;
      this.setMusicMuted(true);
      this.setEffectsMuted(true);
    });
    this.events.router.on(AudioEvent.onEnableMusic, () => {
      this.setMusicMuted(false);
    });
    this.events.router.on(AudioEvent.onMuteMusic, () => {
      this.setMusicMuted(true);
    });

    if (__DEBUG__) {
      window.addEventListener('keydown', (event) => {
        if (event.key === 'm' || event.key === 'M') {
          this.setMusicMuted(!this.musicMuted);
        }
        if (event.key === 'l' || event.key === 'L') {
          this.setEffectsMuted(!this.effectsMuted);
        }
      });
    }
  }

  /**
   * @returns Is music muted
   */
  public getMusicMuted(): boolean {
    return this.musicMuted;
  }

  /**
   * @returns Is sounds effects muted
   */
  public getEffectMuted(): boolean {
    return this.effectsMuted;
  }

  /**
   * Mute or unmute Music
   * @param muted - Mute or unmute
   */
  public setMusicMuted(muted: boolean, record: boolean = true): void {
    this.musicMuted = muted;
    if (record === true) {
      this.gameSettings.recordSetting(
        GameSettingCookiesName.audioMusicMute,
        muted.toString()
      );
    }
    if (muted) {
      this.events.router.emit(GameSettingsEvent.onAudioMusicMuted);
    } else {
      this.events.router.emit(GameSettingsEvent.onAudioMusicUnmuted);
    }
  }

  /**
   * Mute or unmute sounds effet
   * @param muted - Mute or unmute
   */
  public setEffectsMuted(muted: boolean, record: boolean = true): void {
    this.effectsMuted = muted;
    if (record === true) {
      this.gameSettings.recordSetting(
        GameSettingCookiesName.audioSfxMute,
        muted.toString()
      );
    }
    if (muted) {
      this.events.router.emit(GameSettingsEvent.onAudioSFXMuted);
    } else {
      this.events.router.emit(GameSettingsEvent.onAudioSFXUnmuted);
    }
  }
}
