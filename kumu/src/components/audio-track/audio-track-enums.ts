import { IAudioTrackDataErrorCheck } from './audio-track-interfaces';

/**
 * Action names for audio track
 */
export enum KumuAudioTrackAction {
  PLAY_MUSIC = 'PlayMusicAction',
  PLAY_SFX = 'PlaySfxAction',
  STOP = 'StopAction',
  FADE_VOLUME = 'FadeAction',
  RATE = 'RateAction',
}

export const kumuAudioPropsRequired: Map<string, IAudioTrackDataErrorCheck> =
  new Map([
    ['PLAY_MUSIC', { eventName: true, volumeTo: true }],
    ['PLAY_SFX', { eventName: true, volumeTo: true }],
    ['FADE_VOLUME', { eventName: true, volumeTo: true, duration: true }],
    ['STOP', { eventName: true }],
    ['RATE', { eventName: true, rate: true }],
  ]);
