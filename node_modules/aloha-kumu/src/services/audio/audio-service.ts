import { IAudioTrackData } from '@kumu/components/audio-track/audio-track-interfaces';
import { registry } from '@kumu/registry/registry';
import { BaseService } from '@kumu/services/base-service';
import { EventsService } from '@kumu/services/events/events-service';
import { Audio } from '@kumu/services/game-settings/audio';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
  GameSettingsEvent,
  IncomingVendorEvent,
} from '@kumu/services/services-enums';
import {
  AudioInfo,
  AudioSpriteData,
} from '@kumu/services/services-interfaces';
import { Log } from '@kumu/utils';
import { promiseSet } from '@kumu/utils/promise';
import gsap from 'gsap';
import { Howl, Howler } from 'howler';

/**
 * Service {@link BaseService} managing audio.
 */
export class AudioService extends BaseService {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  /** Array of audio sprites */
  private audioSprites: Howl[];
  /** Audio from GameSettingsService {@link Audio} */
  private audioSettings: Audio;
  /** Array of audio musics */
  private musics: Map<string, AudioInfo>;
  /** Array for sounds effets */
  private sfxs: Map<string, AudioInfo>;
  /** Array of sounds than can be play only once */
  private singletons: string[];
  /** Map of all the tracks/events of Audio Tracks*/
  private mapAudioTracks: Map<string, IAudioTrackData[]>;
  private listSoundsKeys: Map<string, string>;
  /** Map of loops for racks */
  private mapTrackLoops: Map<number, number>;

  /** Flag to track if audio context has been unlocked by user interaction */
  private audioUnlocked: boolean = false;

  /** Flag to track if audio context has been paused */
  private audioPaused: boolean = false;

  constructor() {
    super();
  }

  /**
   * Initiate Audio service
   */
  public async init(): Promise<void> {
    this.audioSprites = [];
    const gameSettingsService = registry.getService(GameSettingsService);
    this.events = registry.getService(EventsService);
    this.audioSettings = gameSettingsService.getAudio();
    this.mapAudioTracks = new Map();
    this.musics = new Map();
    this.sfxs = new Map();
    this.mapTrackLoops = new Map();
    this.singletons = [];
    this.addEventListeners();
  }

  /**
   * Add Audio sprite
   * @param audioSprite - Audio sprite to be added
   */
  public addAudioSprite(audioSprite: Howl): void {
    this.audioSprites.push(audioSprite);
  }

  /**
   * get Audio sprites
   */
  public getAudioSprites(): Howl[] {
    return this.audioSprites;
  }

  /**
   * Add sounds To the list of singleton
   * @param name - Name of the sound Singleton
   */
  public registerSingleton(name: string): void {
    this.singletons.push(name);
  }

  /**
   * Check if a sound is already playing
   * @param name - Name of the sound
   * @returns If the sound is playing
   */
  public isPlaying(name: string): boolean {
    const { audioSprite } = this.getAudioSpriteBySoundName(name);
    const { id } = this.getInfo(name);
    if (id) {
      return audioSprite.playing(id);
    }
    return false;
  }

  /**
   * Get debug information about the current audio state.
   * Useful for diagnosing audio issues on specific devices.
   * @returns Object containing audio debug information
   */
  public getAudioDebugInfo(): {
    contextState: string | undefined;
    usingWebAudio: boolean;
    autoSuspend: boolean;
    audioUnlocked: boolean;
    activeMusicCount: number;
    activeSfxCount: number;
  } {
    return {
      contextState: Howler.ctx?.state,
      usingWebAudio: Howler.usingWebAudio,
      autoSuspend: Howler.autoSuspend,
      audioUnlocked: this.audioUnlocked,
      activeMusicCount: this.musics.size,
      activeSfxCount: this.sfxs.size,
    };
  }

  /**
   * Ensures the audio context is unlocked and resumed.
   * This is called on user interaction and before every play attempt on iOS.
   * @returns Promise that resolves when audio context is ready
   */
  public async ensureAudioUnlocked(): Promise<void> {
    // Always try to resume if the context is suspended
    if (Howler.ctx && Howler.ctx.state === 'suspended') {
      try {
        this.audioUnlocked = true;
        await this.resumeAudioContext();
        Log.i('[AudioService] Audio context resumed successfully');
      } catch (error) {
        Log.w('[AudioService] Failed to resume audio context:', error);
      }
    } else if (Howler.ctx && Howler.ctx.state === 'running') {
      this.audioUnlocked = true;
    }
  }

  /**
   * Handle user interaction to unlock audio (iOS requirement).
   * Called on first user interaction with the game.
   */
  private onUserInteraction = async (): Promise<void> => {
    await this.ensureAudioUnlocked();

    // Remove listeners after first successful unlock
    if (this.audioUnlocked) {
      document.removeEventListener('touchstart', this.onUserInteraction);
      document.removeEventListener('touchend', this.onUserInteraction);
      document.removeEventListener('click', this.onUserInteraction);
      document.removeEventListener('keydown', this.onUserInteraction);
      Log.i('[AudioService] User interaction detected, audio unlocked');
    }
  };

  /**
   * Handle document visibleChange listener
   */
  protected onVisibilityChange() {
    if (document.hidden && Howler?.ctx !== null) {
      this.audioPaused = true;
      Howler.ctx.suspend();
    } else if (this.audioPaused === true) {
      this.audioPaused = false;
      this.resumeAudioContext();
    }
  }

  protected async resumeAudioContext() {
    if (this.audioPaused === false && this.audioUnlocked === true) {
      await Howler.ctx.resume();
    }
  }

  private playAudioSprite(
    name: string,
    volume: number,
    mapMusicOrSfx: Map<string, AudioInfo>,
    promiseResolve: (value?: void) => void,
    fadeOthersTo: number = undefined,
    fadeOthersDuration: number = 0.5,
    trackLoops: number = undefined
  ): void {
    // Ensure audio context is unlocked before playing (critical for iOS)
    this.ensureAudioUnlocked();

    const { audioSprite, spriteInfo } = this.getAudioSpriteBySoundName(name);
    const id = audioSprite.play(name);
    let loop = spriteInfo[name][2] || false;
    if (trackLoops !== undefined && !isNaN(trackLoops)) {
      if (trackLoops === 0) {
        if (this.mapTrackLoops.has(id)) {
          this.mapTrackLoops.delete(id);
        }
        loop = false;
      } else {
        this.mapTrackLoops.set(id, trackLoops);
        loop = true;
      }
    }
    audioSprite.loop(loop, id);

    const mutedVolume = volume;
    if (
      (mapMusicOrSfx === this.musics &&
        this.audioSettings?.getMusicMuted() === true) ||
      (mapMusicOrSfx === this.sfxs &&
        this.audioSettings?.getEffectMuted() === true)
    ) {
      volume = 0.0;
    }

    if (!isNaN(volume)) {
      audioSprite.volume(volume, id);
    }
    const complete = (endId: number) => {
      if (endId === id) {
        if (this.mapTrackLoops.has(id)) {
          const nbLoop = this.mapTrackLoops.get(id) - 1;
          if (nbLoop === 0) {
            loop = false;
            this.mapTrackLoops.delete(id);
          } else if (nbLoop <= -1) {
            loop = true;
          } else {
            loop = true;
            this.mapTrackLoops.set(id, nbLoop);
          }
          audioSprite.loop(loop, id);
        }
        if (!loop) {
          audioSprite.off('end', complete);

          if (fadeOthersTo !== undefined && !isNaN(fadeOthersTo)) {
            this.musics.forEach((info: AudioInfo, musicName: string) => {
              if (musicName === name) {
                return;
              }
              this.fade(musicName, info.previousVolume, fadeOthersDuration);
            });
          }

          mapMusicOrSfx.delete(name);
        }
        promiseResolve();
      }
    };
    audioSprite.on('end', complete);

    const info = this.getInfo(name);
    info.mutedVolume = mutedVolume;
    info.volume = volume;
    mapMusicOrSfx.set(name, info);
  }

  /**
   * Play a Music
   * @param name - Name of the music to play
   * @param volume - Volume of the music
   * @param fadeOthersTo - Volume of the other music should fade to
   * @param fadeOthersDuration - duration of the fading of other musics
   * @param loops - Number of additionnal loop | -1 for infinity
   * @returns Promise resolving on music end playing
   */
  public playMusic(
    name: string,
    volume?: number,
    fadeOthersTo: number = undefined,
    fadeOthersDuration: number = 0.5,
    loops?: number
  ): Promise<void> {
    if (this.isSingleton(name) && this.isPlaying(name)) {
      Log.i(`[AudioService] Singleton music '${name}' already playing`);
      return Promise.resolve();
    }

    return new Promise((resolve: (value?: void) => void) => {
      if (fadeOthersTo !== undefined && !isNaN(fadeOthersTo)) {
        this.musics.forEach((info: AudioInfo, musicName: string) => {
          if (musicName === name) {
            return;
          }
          info.previousVolume = info.volume;
          this.fade(musicName, fadeOthersTo, fadeOthersDuration);
        });
      }
      this.playAudioSprite(
        name,
        volume,
        this.musics,
        resolve,
        fadeOthersTo,
        fadeOthersDuration,
        loops
      );
    });
  }

  /**
   * Play a Sounds effet
   * @param name - Name of the sound to play
   * @param volume - Volume of the music
   * @param loops - Number of additionnal loop | -1 for infinity
   * @returns Promise resolving on music end playing
   */
  public playSFX(name: string, volume?: number, loops?: number): Promise<void> {
    if (this.isSingleton(name) && this.isPlaying(name)) {
      return Promise.resolve();
    }
    return new Promise((resolve: (value?: void) => void) => {
      this.playAudioSprite(
        name,
        volume,
        this.sfxs,
        resolve,
        undefined,
        0.5,
        loops
      );
    });
  }

  /**
   * Stop playing music or sounds
   * @param name - Name of the sound/music to stop
   */
  public stop(name: string): void {
    const { audioSprite } = this.getAudioSpriteBySoundName(name);
    if (audioSprite) {
      const ids = this.getAllSoundIdByName(name);
      for (const id of ids) {
        if (audioSprite.playing(id)) {
          audioSprite.stop(id);
        }
      }
      this.musics.delete(name);
      this.sfxs.delete(name);
    }
  }

  /**
   * Play Sound for test
   * @param name - Name of the sound
   */
  public playTestSound(name: string): void {
    const { audioSprite } = this.getAudioSpriteBySoundName(name);
    if (audioSprite) {
      const { id } = this.getInfo(name);
      if (id) {
        const playing = audioSprite.playing(id);
        if (playing) {
          audioSprite.volume(1.0, id);
        } else {
          const id = audioSprite.play(name);
          audioSprite.volume(1.0, id);
        }
      } else {
        const id = audioSprite.play(name);
        audioSprite.volume(1.0, id);
      }
    }
  }

  /**
   * Stop Sound than playing for test
   * @param name - Name of the sound
   */
  public stopTestSound(name: string): void {
    const { audioSprite } = this.getAudioSpriteBySoundName(name);
    if (audioSprite) {
      const { id, mutedVolume } = this.getInfo(name);
      if (id) {
        if (mutedVolume) {
          audioSprite.volume(mutedVolume, id);
        } else {
          const playing = audioSprite.playing(id);
          if (playing) {
            audioSprite.stop(id);
          }
        }
      }
    }
  }

  /**
   * Fade volume of a sound
   * @param name - Name of the sound
   * @param to - Volume level to get to
   * @param duration - duration of the volume fading
   * @param from - Volume level to start from
   * @returns Promise resolving on music end playing
   */
  public fade(
    name: string,
    to: number,
    duration: number,
    from?: number
  ): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { audioSprite } = this.getAudioSpriteBySoundName(name);
      const ids = this.getAllSoundIdByName(name);
      const info = this.getInfo(name);
      const { id, playing } = info;
      if (!id) {
        Log.w(`[AudioService] Cannot fade, no sound instance: '${name}'`);
      } else if (!playing) {
        Log.w(`[AudioService] Cannot fade not playing track: '${name}'`);
        audioSprite.volume(to, info.id);
        if (ids.length > 1) {
          ids.forEach((otherId: number) => {
            if (otherId !== undefined && otherId !== id) {
              audioSprite.volume(to, otherId);
            }
          });
        }
        info.volume = to;
        this.updateInfo(name, info);
      } else {
        const volFrom = from || (audioSprite.volume(id) as number) || 0;
        if (
          (this.musics.has(info.name) &&
            this.audioSettings?.getMusicMuted() === true) ||
          (this.sfxs.has(info.name) &&
            this.audioSettings?.getEffectMuted() === true)
        ) {
          info.mutedVolume = to;
          this.updateInfo(name, info);
          return;
        }
        audioSprite.fade(volFrom, to, duration * 1000, id);
        if (ids.length > 1) {
          ids.forEach((otherId: number) => {
            if (otherId !== undefined && otherId !== id) {
              audioSprite.fade(volFrom, to, duration * 1000, otherId);
            }
          });
        }
        info.volume = to;
        this.updateInfo(name, info);
        gsap.delayedCall(duration, () => {
          resolve();
        });
      }
    });
  }

  /**
   * Fade volume of a sound
   * @param inName - Name of the sound coming IN
   * @param outName - Name of the sound coming IN
   * @param duration - duration of the volume fading
   * @param volume - Volume level to get to
   * @returns Promise resolving on music end playing
   */
  public crossFade(
    inName: string,
    outName: string,
    duration: number,
    volume: number
  ): Promise<void> {
    return promiseSet([
      () => this.fade(outName, 0, duration),
      () => this.fade(inName, volume, duration),
    ]);
  }

  /**
   * Fade volume of a sound
   * @param name - Name of the sound
   * @param rate - Volume level to get to
   * @returns Promise resolving on music end playing
   */
  public rate(name: string, rate: number): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { audioSprite } = this.getAudioSpriteBySoundName(name);
      const info = this.getInfo(name);
      if (info.id) {
        audioSprite.rate(rate, info.id);
        resolve();
      } else {
        Log.w(
          `[AudioService] Cannot change rate, no sound instance: '${name}'`
        );
      }
    });
  }

  /**
   * Access indo of a given sound
   * @param name - Name of the sound
   * @returns Audio Info of the sound
   */
  public getInfo(name: string): AudioInfo {
    const { audioSprite } = this.getAudioSpriteBySoundName(name);
    let info = null;
    if (this.musics.has(name)) {
      info = this.musics.get(name);
    }
    if (this.sfxs.has(name)) {
      info = this.sfxs.get(name);
    }
    let volume = undefined;
    if (info !== null && info !== undefined) {
      info.playing = audioSprite.playing(info.id);
      info.loop = audioSprite.loop(info.id);
      volume = info.volume;
    }

    for (const sound of (audioSprite as any)._sounds) {
      if (sound._sprite === name) {
        const id = sound._id;
        let playing = false;
        let loop = false;
        if (id) {
          playing = audioSprite.playing(id);
          loop = audioSprite.loop(id);
        }
        return {
          id,
          name,
          playing,
          loop,
          volume,
          singleton: this.isSingleton(name),
        };
      }
    }
    return {
      id: undefined,
      name,
      playing: false,
      loop: false,
      volume: undefined,
      singleton: this.isSingleton(name),
    };
  }

  public getAllSoundIdByName(name: string): number[] {
    const ids: number[] = [];
    const { audioSprite } = this.getAudioSpriteBySoundName(name);

    for (const sound of (audioSprite as any)._sounds) {
      if (sound._sprite === name) {
        ids.push(sound._id);
      }
    }
    return ids;
  }

  /**
   * Access indo of a given sound
   * @param name - Name of the sound
   * @returns Audio Info of the sound
   */
  public updateInfo(name: string, info: AudioInfo) {
    if (this.musics.has(name)) {
      this.musics.set(name, info);
    }
    if (this.sfxs.has(name)) {
      this.sfxs.set(name, info);
    }
  }
  /**
   * Check is the sound is part of the singleton Sounds
   * @param name - Name of the sound
   * @returns Is singleton or not
   */
  protected isSingleton(name: string): boolean {
    return this.singletons.includes(name);
  }

  /**
   * Access Audio sprite from name
   * @param name - Name of the sound
   * @returns Sound with the given name
   */
  protected getAudioSpriteBySoundName(name: string): AudioSpriteData {
    for (const howl of this.audioSprites) {
      const spriteInfo = (howl as any)._sprite;
      if (name in spriteInfo) {
        return { audioSprite: howl, spriteInfo };
      }
    }
    Log.throw(`[AudioService] No audio sprite found for '${name}'`);
  }

  /**
   * Action when the music is Muted
   */
  protected onMusicMuted(): void {
    this.musics.forEach((info: AudioInfo) => {
      const { audioSprite } = this.getAudioSpriteBySoundName(info.name);
      if (info.mutedVolume === undefined) {
        info.mutedVolume = info.volume;
      }
      audioSprite.volume(0, info.id);
      const ids = this.getAllSoundIdByName(info.name);
      if (ids.length > 1) {
        ids.forEach((id: number) => {
          if (id !== undefined && id !== info.id) {
            audioSprite.volume(0, id);
          }
        });
      }
    });
  }

  /**
   * Action when the music is Unmuted
   */
  protected onMusicUnmuted(): void {
    this.musics.forEach((info: AudioInfo) => {
      this.fade(info.name, info.mutedVolume, 0.5);
      info.mutedVolume = undefined;
    });
  }

  /**
   * Action when the sounds effects are Muted
   */
  protected onSFXMuted(): void {
    this.sfxs.forEach((info) => {
      const { audioSprite } = this.getAudioSpriteBySoundName(info.name);
      if (info.mutedVolume === undefined) {
        info.mutedVolume = info.volume;
      }
      info.mutedVolume = info.volume;
      audioSprite.volume(0, info.id);
      const ids = this.getAllSoundIdByName(info.name);
      if (ids.length > 1) {
        ids.forEach((id: number) => {
          if (id !== undefined && id !== info.id) {
            audioSprite.volume(0, id);
          }
        });
      }
    });
  }

  /**
   * Action when the sounds effects are Unmuted
   */
  protected onSFXUnmuted(): void {
    this.sfxs.forEach((info) => {
      this.fade(info.name, info.mutedVolume, 0.5);
      info.mutedVolume = undefined;
    });
  }

  /**
   * Add Audio EventListener
   */
  protected addEventListeners(): void {
    // Listen for the vendor click screen event (used by Hacksaw)
    this.events.router.on(IncomingVendorEvent.onClickScreen, () =>
      this.ensureAudioUnlocked()
    );

    // Add direct DOM listeners for iOS audio unlock
    // These fire on ANY user interaction, ensuring audio works on iOS
    document.addEventListener('touchstart', this.onUserInteraction, {
      once: false,
      passive: true,
    });
    document.addEventListener('touchend', this.onUserInteraction, {
      once: false,
      passive: true,
    });
    document.addEventListener('click', this.onUserInteraction, {
      once: false,
      passive: true,
    });
    document.addEventListener('keydown', this.onUserInteraction, {
      once: false,
      passive: true,
    });
    document.addEventListener('visibilitychange', () => {
      this.onVisibilityChange();
    });

    this.events.router.on(GameSettingsEvent.onAudioMusicMuted, () =>
      this.onMusicMuted()
    );
    this.events.router.on(GameSettingsEvent.onAudioMusicUnmuted, () =>
      this.onMusicUnmuted()
    );
    this.events.router.on(GameSettingsEvent.onAudioSFXMuted, () =>
      this.onSFXMuted()
    );
    this.events.router.on(GameSettingsEvent.onAudioSFXUnmuted, () =>
      this.onSFXUnmuted()
    );
  }

  public registersMapAudioTracks(
    mapAudioTracks: Map<string, IAudioTrackData[]>,
    audioSpritesConfigKeys: string[],
    musicEnumTitle: string,
    musicKeys: string[],
    musicValues: string[],
    fxEnumTitle: string,
    sfxKeys: string[],
    sfxValues: string[]
  ) {
    const allSounds: Map<string, string> = new Map();
    musicKeys.forEach((musicKey, index) => {
      allSounds.set(musicValues[index], `${musicEnumTitle}.${musicKey}`);
    });
    sfxKeys.forEach((sfxKey, index) => {
      allSounds.set(sfxValues[index], `${fxEnumTitle}.${sfxKey}`);
    });
    this.listSoundsKeys = allSounds;

    mapAudioTracks.forEach((data: IAudioTrackData[], key: string) => {
      if (audioSpritesConfigKeys.includes(key) === true) {
        this.mapAudioTracks.set(key, data);
      }
    });
  }

  // public registersMapAudioTracks(
  //   listSoundsKeys: Map<string, string>,
  //   mapAudioTracks: Map<string, IAudioTrackData[]>,
  //   keysAudioSprite: string[]
  // ) {
  //   this.listSoundsKeys = listSoundsKeys;
  //   mapAudioTracks.forEach((data: IAudioTrackData[], key: string) => {
  //     if (keysAudioSprite.includes(key) === true) {
  //       this.mapAudioTracks.set(key, data);
  //     }
  //   });
  // }

  public getMapAudioTracks(): Map<string, IAudioTrackData[]> {
    return this.mapAudioTracks;
  }

  public getMapListSoundsKeys(): Map<string, string> {
    return this.listSoundsKeys;
  }
}
