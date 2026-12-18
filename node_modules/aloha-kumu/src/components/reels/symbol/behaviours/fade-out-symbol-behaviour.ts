import gsap from 'gsap';

import { BaseSymbolBehaviour } from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';
import { IAnimateSymbolBehaviourProps } from './animate-symbol-behaviour';

export interface IFadeOutSymbolBehaviourProps
  extends IAnimateSymbolBehaviourProps {}

export const defaultProps = {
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

export class FadeOutSymbolBehaviour extends BaseSymbolBehaviour<IFadeOutSymbolBehaviourProps> {
  protected defaultProps: IFadeOutSymbolBehaviourProps = defaultProps;

  public async execute(symbol: StandardSymbol): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { duration } = this.properties;
      gsap.fromTo(
        symbol,
        { alpha: 1 },
        { alpha: 0, duration, onComplete: () => resolve() }
      );
    });
  }
}
