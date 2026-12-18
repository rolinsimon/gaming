import { Log } from '@kumu/utils';
import { IAudioTrackData } from '../audio-track-interfaces';
import { AbstractAudioAction } from './abstract-audio-action';

export class PlaySfxAction extends AbstractAudioAction {
  constructor(soundName: string, mapAudioTrack: IAudioTrackData) {
    super(soundName, mapAudioTrack);
  }

  protected action(): void {
    if (
      this.mapAudioTrack.props === undefined ||
      this.mapAudioTrack.props.volumeTo === undefined
    ) {
      Log.w(
        `[PlaySfxAction] Volume value is necessary to fade sound ${this.soundName}`,
      );
    }
    if (__DEBUG__) {
      Log.sounds(`[PlaySfxAction] ${this.soundName}`);
    }

    this.audioService.playSFX(
      this.soundName,
      Number(this.mapAudioTrack.props.volumeTo),
      Number(this.mapAudioTrack.props.loops),
    );
  }
}
