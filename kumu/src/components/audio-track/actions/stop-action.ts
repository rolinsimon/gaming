import { Log } from '@kumu/utils';
import { IAudioTrackData } from '../audio-track-interfaces';
import { AbstractAudioAction } from './abstract-audio-action';

export class StopAction extends AbstractAudioAction {
  constructor(soundName: string, mapAudioTrack: IAudioTrackData) {
    super(soundName, mapAudioTrack);
  }

  protected action(): void {
    if (__DEBUG__) {
      Log.sounds(`[StopAction] ${this.soundName}`);
    }

    this.audioService.stop(this.soundName);
  }
}
