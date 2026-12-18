import { Log } from '@kumu/utils';
import { IAudioTrackData } from '../audio-track-interfaces';
import { AbstractAudioAction } from './abstract-audio-action';

export class FadeAction extends AbstractAudioAction {
  constructor(soundName: string, mapAudioTrack: IAudioTrackData) {
    super(soundName, mapAudioTrack);
  }

  protected action(): void {
    if (
      this.mapAudioTrack.props === undefined ||
      this.mapAudioTrack.props.volumeTo === undefined ||
      this.mapAudioTrack.props.duration === undefined
    ) {
      Log.w(
        `[FadeAction] Volume and Duration are necessary to fade ${this.soundName}`,
      );
    }
    if (__DEBUG__) {
      Log.sounds(
        `[FadeAction] ${this.soundName} ${this.mapAudioTrack.props.volumeTo}`,
      );
    }

    this.audioService.fade(
      this.soundName,
      Number(this.mapAudioTrack.props.volumeTo),
      this.mapAudioTrack.props.duration,
      Number(this.mapAudioTrack.props.volumeFrom),
    );
  }
}
