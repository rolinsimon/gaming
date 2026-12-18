import { registry } from '@kumu/registry/registry';
import { AudioService } from '@kumu/services/audio/audio-service';
import { Log } from '@kumu/utils';
import { AbstractAudioAction } from './actions/abstract-audio-action';
import { FadeAction } from './actions/fade-action';
import { PlayMusicAction } from './actions/play-music-action';
import { PlaySfxAction } from './actions/play-sfx-action';
import { StopAction } from './actions/stop-action';
import { IAudioTrackData } from './audio-track-interfaces';

export class AudioTrack {
  /** AudioService {@link AudioService} */
  private audioService: AudioService;
  private mapActions: AbstractAudioAction[];
  classesAudioActions;

  constructor(
    protected soundName: string,
    protected mapAudioTrack: IAudioTrackData[]
  ) {
    this.audioService = registry.getService(AudioService);

    this.mapActions = [];
    this.classesAudioActions = {
      PlaySfxAction: PlaySfxAction,
      PlayMusicAction: PlayMusicAction,
      FadeAction: FadeAction,
      StopAction: StopAction,
    };
    this.initiateEvents();
  }

  protected initiateEvents() {
    if (this.mapAudioTrack.length === 0) {
      return;
    }
    this.mapAudioTrack.forEach((data: IAudioTrackData) => {
      if ('singleton' in data && data.singleton === true) {
        this.audioService.registerSingleton(this.soundName);
      }

      let { actionClass: ActionClass } = data;
      if (ActionClass === undefined) {
        Log.w(`[AudioTrack] Audio action is not defined for ${this.soundName}`);
        return;
      }
      if (typeof ActionClass === 'string') {
        ActionClass = this.classesAudioActions[ActionClass];
      }
      this.mapActions.push(new ActionClass(this.soundName, data));
    });
  }

  public getMapAudioTrack(): IAudioTrackData[] {
    return this.mapAudioTrack;
  }

  public removeActions(): void {
    this.mapActions.forEach((action) => {
      action.removeListener();
    });
  }
}
