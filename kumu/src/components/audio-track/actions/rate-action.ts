import { Log } from '@kumu/utils';
import { IAudioTrackData } from '../audio-track-interfaces';
import { AbstractAudioAction } from './abstract-audio-action';

export class RateAction extends AbstractAudioAction {
  constructor(soundName: string, mapAudioTrack: IAudioTrackData) {
    super(soundName, mapAudioTrack);
  }

  protected action(): void {
    if (
      this.mapAudioTrack.props === undefined ||
      this.mapAudioTrack.props.rate === undefined
    ) {
      Log.w(
        `[RateAction] Rate value is necessary to modify sound ${this.soundName}`,
      );
    }

    if (__DEBUG__) {
      Log.sounds(`[RateAction] ${this.soundName}`);
    }

    this.audioService.rate(
      this.soundName,
      Number(this.mapAudioTrack.props.rate),
    );
  }
}
