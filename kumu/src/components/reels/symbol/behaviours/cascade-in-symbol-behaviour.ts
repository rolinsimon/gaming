import {
  IBaseSymbolBehaviourProps,
  BaseSymbolBehaviour,
} from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';

export interface ICascadeInSymbolBehaviourProps
  extends IBaseSymbolBehaviourProps {
  // ..
}

export const defaultProps: ICascadeInSymbolBehaviourProps = {
  // ..
};

export class CascadeInSymbolBehaviour extends BaseSymbolBehaviour {
  protected defaultProps: ICascadeInSymbolBehaviourProps = defaultProps;
}
