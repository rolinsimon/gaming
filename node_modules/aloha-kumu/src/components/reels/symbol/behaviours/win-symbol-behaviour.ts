import {
  AnimateSymbolBehaviour,
  IAnimateSymbolBehaviourProps,
} from '@kumu/components/reels/symbol/behaviours/animate-symbol-behaviour';
import { KumuSymbolAnimation } from '@kumu/components/reels/symbol/symbol-props';

export interface IWinSymbolBehaviourProps extends IAnimateSymbolBehaviourProps {
  // ..
}

export const defaultProps: IWinSymbolBehaviourProps = {
  animName: KumuSymbolAnimation.WIN,
  animProps: {
    default: {
      duration: 0.7,
    },
    skip: {
      duration: 0.6,
    },
    turbo: {
      duration: 0.4,
    },
    superTurbo: {
      duration: 0.2,
    },
  },
};

export class WinSymbolBehaviour extends AnimateSymbolBehaviour {
  protected defaultProps: IWinSymbolBehaviourProps = defaultProps;
}
