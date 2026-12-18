import {
  IAnimateSymbolBehaviourProps,
  AnimateSymbolBehaviour,
} from '@kumu/components/reels/symbol/behaviours/animate-symbol-behaviour';
import { KumuSymbolAnimation } from '@kumu/components/reels/symbol/symbol-props';

export interface IIdleSymbolBehaviourProps
  extends IAnimateSymbolBehaviourProps {
  // ..
}

export const defaultProps: IIdleSymbolBehaviourProps = {
  animName: KumuSymbolAnimation.IDLE,
  duration: 0.7,
};

export class IdleSymbolBehaviour extends AnimateSymbolBehaviour {
  protected defaultProps: IIdleSymbolBehaviourProps = defaultProps;
}
