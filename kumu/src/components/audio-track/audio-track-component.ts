import { BaseComponent } from '@kumu/components/base-component';
import { IKumuMenuProps } from '@kumu/components/html/menu/html-menu-interfaces';
import { registry } from '@kumu/registry/registry';
import { AudioService } from '@kumu/services/audio/audio-service';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { Log } from '@kumu/utils';
import { AudioTrack } from './audio-track';
import { IAudioTrackData } from './audio-track-interfaces';

export class AudioTrackComponent extends BaseComponent<IKumuMenuProps> {
  /** AudioService {@link AudioService} */
  private audioService: AudioService;
  /** DebugToolService {@link DebugToolService} */
  protected debugToolService: DebugToolService;
  /** Map of AudioTracks */
  private mapTracks: Map<string, AudioTrack>;

  public async init(): Promise<void> {
    this.audioService = registry.getService(AudioService);
    this.mapTracks = new Map();
    if (__DEBUG__ || __STAGING__) {
      this.debugToolService = registry.getService(DebugToolService);
      const map = this.debugToolService?.getAudioTrackConfig();
      if (map === undefined) {
        this.initiatesTracks(this.audioService.getMapAudioTracks());
      } else {
        Log.w(
          '[AudioTrackComponent] Custom AudioTrackConfig loaded! Dont forget to "reset to code"',
        );
        this.initiatesTracks(map);
      }
    } else {
      this.initiatesTracks(this.audioService.getMapAudioTracks());
    }
  }

  /**
   * initiate Tracks
   * @param mapAudioTracks - Map of AudioTracks
   */
  public initiatesTracks(mapAudioTracks: Map<string, IAudioTrackData[]>) {
    if (mapAudioTracks.size === 0) {
      return;
    }
    mapAudioTracks.forEach((map: IAudioTrackData[], soundName: string) => {
      this.mapTracks.set(soundName, new AudioTrack(soundName, map));
    });
  }

  public deleteTracks() {
    if (this.mapTracks.size === 0) {
      return;
    }
    this.mapTracks.forEach((audioTrack: AudioTrack, soundName: string) => {
      this.audioService.stop(soundName);
      audioTrack.removeActions();
    });
    this.mapTracks = new Map();
  }

  /**
   * Access mapTracks
   * @returns Map of AudioTracks
   */
  public getMapTracks(): Map<string, AudioTrack> {
    return this.mapTracks;
  }
}
