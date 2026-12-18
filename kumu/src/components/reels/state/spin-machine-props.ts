import gsap from 'gsap';
import type { ReelState } from '@kumu/components/reels/state/reel-state';
import type { ClassType } from '@kumu/global/types/class-type';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import {
  ReelStateAnimationKeys,
  ReelStateEventSuffix,
} from '@kumu/services/services-enums';

export interface ISpinStatesProps {
  statesDefault: DeepPartial<IReelStateProps>[];
  states: DeepPartial<IReelStateProps>[][];
}

export type IReelStateProps =
  | IPullBackReelStateProps
  | IAccellerateReelStateProps
  | IWaitForResponseReelStateProps
  | IDecellerateReelStateProps
  | IAnticipateReelStateProps
  | IStopReelStateProps
  | IBaseReelStateProps;

export interface IBaseReelAnimationProps {
  from: number;
  to: number;
  delay: number;
  moveBy: number;
  duration: number;
  ease: gsap.EaseString;
}

export interface IBaseReelStateProps {
  name: string;
  stateClass: ClassType<ReelState>;
  end: boolean;
  transitions: {
    [key in keyof typeof ReelStateEventSuffix]: string;
  };
  animProps: {
    [key in ReelStateAnimationKeys]?: IBaseReelAnimationProps;
  };
}

export interface IPullBackReelStateProps extends IBaseReelStateProps {}

export interface IAccellerateReelStateProps extends IBaseReelStateProps {}

export interface IWaitForResponseReelStateProps extends IBaseReelStateProps {
  spinStarted: boolean;
}

export interface IDecellerateReelStateProps extends IBaseReelStateProps {}

export interface IAnticipateReelStateProps extends IBaseReelStateProps {}

export interface IStopReelStateProps extends IBaseReelStateProps {}
