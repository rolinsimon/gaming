import {
  BaseSymbolBehaviour,
  IBaseSymbolBehaviourProps,
} from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';
import gsap from 'gsap';

export interface ITransformSymbolBehaviourProps extends IBaseSymbolBehaviourProps {
  symbolTo: string;
}

export const defaultProps: ITransformSymbolBehaviourProps = {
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
  symbolTo: '',
};

export class TransformSymbolBehaviour extends BaseSymbolBehaviour {
  protected defaultProps: ITransformSymbolBehaviourProps = defaultProps;
  public async execute(symbol: StandardSymbol): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { duration } = this.getAnimProps();
      gsap.fromTo(
        symbol,
        { alpha: 1 },
        {
          alpha: 0,
          duration,
          onComplete: () => {
            symbol.setId(
              (this.properties as ITransformSymbolBehaviourProps).symbolTo,
            );
            gsap.to(symbol, {
              alpha: 1,
              duration,
              onComplete: () => {
                resolve();
              },
            });
          },
        },
      );
    });
  }
}
