import {
  AnimateSymbolBehaviour,
  IAnimateSymbolBehaviourProps,
} from '@kumu/components/reels/symbol/behaviours/animate-symbol-behaviour';
import { KumuSymbolAnimation } from '@kumu/components/reels/symbol/symbol-props';
import gsap from 'gsap';
import { StandardSymbol } from '../standard-symbol';

export interface IHighlightSymbolBehaviourProps extends IAnimateSymbolBehaviourProps {
  // ..
}

export const defaultProps: IHighlightSymbolBehaviourProps = {
  animName: KumuSymbolAnimation.HIGHLIGHT,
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

export class HighlightSymbolBehaviour extends AnimateSymbolBehaviour {
  protected defaultProps: IHighlightSymbolBehaviourProps = defaultProps;
  public async execute(symbol: StandardSymbol): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { duration } = this.getAnimProps();
      gsap.to(symbol, {
        alpha: 0.5,
        duration,
        repeat: 2,
        yoyo: true,
        onComplete: () =>
          gsap.to(symbol, {
            alpha: 1,
            duration,
            onComplete: () => resolve(),
          }),
      });
    });
  }
}
