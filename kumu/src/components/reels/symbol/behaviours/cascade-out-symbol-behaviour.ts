import {
  BaseSymbolBehaviour,
  IBaseSymbolBehaviourProps,
} from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import gsap from 'gsap';
import { StandardSymbol } from '../standard-symbol';

export interface ICascadeOutSymbolBehaviourProps extends IBaseSymbolBehaviourProps {
  // ..
}

export const defaultProps: ICascadeOutSymbolBehaviourProps = {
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

export class CascadeOutSymbolBehaviour extends BaseSymbolBehaviour {
  protected defaultProps: ICascadeOutSymbolBehaviourProps = defaultProps;

  public async execute(symbol: StandardSymbol): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { duration } = this.getAnimProps();
      gsap.fromTo(
        symbol,
        { alpha: 1 },
        { alpha: 0, duration, onComplete: () => resolve() },
      );
    });
  }
}
