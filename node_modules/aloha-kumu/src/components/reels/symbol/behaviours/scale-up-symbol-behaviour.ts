import gsap from 'gsap';

import {
  BaseSymbolBehaviour,
  IBaseSymbolBehaviourProps,
} from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';

export interface IScaleUpSymbolBehaviourProps extends IBaseSymbolBehaviourProps {
  duration: number;
  delay: number;
  scaleX: number;
  scaleY: number;
  ease: gsap.EaseString;
}

export const defaultProps = {
  duration: 0.7,
  delay: 0,
  scaleX: 0.5,
  scaleY: 0.5,
  ease: 'back.out(2)',
};

export class ScaleUpSymbolBehaviour extends BaseSymbolBehaviour<IScaleUpSymbolBehaviourProps> {
  protected defaultProps: IScaleUpSymbolBehaviourProps = defaultProps;

  public async execute(symbol: StandardSymbol): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { duration, delay, scaleX, scaleY, ease } = this.properties;
      gsap.to(symbol.getStatic().scale, {
        x: scaleX,
        y: scaleY,
        duration,
        delay,
        ease,
        onComplete: () => resolve(),
      });
    });
  }
}
