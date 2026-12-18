import {
  BaseSymbolBehaviour,
  IBaseSymbolBehaviourProps,
} from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';
import gsap from 'gsap';

export interface IRemoveSymbolBehaviourProps extends IBaseSymbolBehaviourProps {
  // ..
}

export const defaultProps: IRemoveSymbolBehaviourProps = {
  // ..
};

export class RemoveSymbolBehaviour extends BaseSymbolBehaviour {
  protected defaultProps: IRemoveSymbolBehaviourProps = defaultProps;
  public async execute(symbol: StandardSymbol): Promise<void> {
    return new Promise((resolve: () => void) => {
      gsap.to(symbol, {
        alpha: 0,
        duration: 0.5,
        onComplete: () => {
          symbol.visible = false;
          resolve();
        },
      });
    });
  }
}
