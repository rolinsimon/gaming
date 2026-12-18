import { AbstractAudioAction } from '@kumu/components/audio-track/actions/abstract-audio-action';
import { IAudioTrackData } from '@kumu/components/audio-track/audio-track-interfaces';
import { Log } from '@kumu/utils';

export class PlayMusicAction extends AbstractAudioAction {
  constructor(soundName: string, mapAudioTrack: IAudioTrackData) {
    super(soundName, mapAudioTrack);
  }

  protected action(): void {
    if (
      this.mapAudioTrack.props === undefined ||
      this.mapAudioTrack.props.volumeTo === undefined
    ) {
      Log.w(
        `[PlayMusicAction] Volume is necessary to play Music to fade ${this.soundName}`,
      );
      return;
    }

    const { fadeOtherVolume, fadeOtherDuration, loops } =
      this.mapAudioTrack.props;

    if (__DEBUG__) {
      Log.sounds(`[PlayMusicAction] ${this.soundName}`);
    }

    this.audioService.playMusic(
      this.soundName,
      Number(this.mapAudioTrack.props.volumeTo),
      Number(fadeOtherVolume),
      fadeOtherDuration,
      Number(loops),
    );
  }
}
