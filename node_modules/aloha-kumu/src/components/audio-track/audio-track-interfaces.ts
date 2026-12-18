import { KumuSpinStates, KumuStates } from '@kumu/core-enums';
import type { ClassType } from '@kumu/global/types/class-type';
import { KumuAudioVolume, KumuEventType } from '@kumu/services/services-enums';
import type { AbstractAudioAction } from './actions/abstract-audio-action';

/**
 * Properties for menu changes for the menu
 */
export interface IAudioTrackData {
  actionClass: ClassType<AbstractAudioAction>;
  eventName: keyof KumuEventType;
  singleton?: boolean;
  stateConditionName?: KumuStates | string;
  spinStateConditionName?: KumuSpinStates | string;
  spinStateConditionReelId?: string;
  symbolLandingCondition?: ISymbolLandingCondition;
  firstStringCondition?: string;
  soundNotPlaying?: string;
  bigWinIndex?: number;
  props?: IAudioTrackDataProps;
}
export interface ISymbolLandingCondition {
  reelType: string[];
  reelIndex: number[];
  symbolId: string[];
  newSymbol: boolean[];
  wToIndex: number[];
  hasMoved: boolean[];
}

export interface IAudioTrackDataProps {
  delay?: number;
  volumeTo?: KumuAudioVolume;
  volumeFrom?: KumuAudioVolume;
  duration?: number;
  fadeOtherVolume?: KumuAudioVolume;
  fadeOtherDuration?: number;
  rate?: number;
  loops?: number;
}

export interface IAudioTrackDataErrorCheck {
  eventName?: boolean;
  singleton?: boolean;
  stateConditionName?: boolean;
  spinStateConditionName?: boolean;
  spinStateConditionReelId?: boolean;
  firstStringCondition?: boolean;
  soundNotPlaying?: boolean;
  bigWinIndex?: boolean;
  delay?: boolean;
  volumeTo?: boolean;
  volumeFrom?: boolean;
  duration?: boolean;
  fadeOtherVolume?: boolean;
  fadeOtherDuration?: boolean;
  rate?: boolean;
  loops?: boolean;
  symbolLandingConditionReelType?: boolean;
  symbolLandingConditionReelIndex?: boolean;
  symbolLandingConditionId?: boolean;
  symbolLandingConditionNewymbol?: boolean;
  symbolLandingConditionWToIndex?: boolean;
  symbolLandingConditionHasMoved?: boolean;
}
