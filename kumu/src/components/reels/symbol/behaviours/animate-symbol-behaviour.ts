import { Container } from 'pixi.js';

import { BaseSymbolBehaviour } from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';
import {
  KumuSymbolAnimation,
  KumuSymbolAnimationName,
} from '@kumu/components/reels/symbol/symbol-props';
import { KumuAnimatedSprite } from '@kumu/global/classes/kumu-animated-sprite';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { ReelStateAnimationKeys } from '@kumu/services/services-enums';
import { deepMerge } from '@kumu/utils';

export interface IAnimateSymbolBahaviorAnimProps {
  duration?: number;
  delay?: number;
}

export interface IAnimateSymbolBehaviourProps<
  T extends KumuSymbolAnimationName = KumuSymbolAnimationName,
> {
  animName?: T;
  animContainer?: Container;
  duration?: number;
  delay?: number;
  animProps?: {
    [key in ReelStateAnimationKeys]?: IAnimateSymbolBahaviorAnimProps;
  };
}

export const defaultProps: IAnimateSymbolBehaviourProps = {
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

export class AnimateSymbolBehaviour extends BaseSymbolBehaviour<IAnimateSymbolBehaviourProps> {
  protected defaultProps: IAnimateSymbolBehaviourProps = defaultProps;

  public setProps(props: DeepPartial<IAnimateSymbolBehaviourProps>): void {
    this.properties = deepMerge({}, this.defaultProps, props);
    const animProperties =
      this.properties.animProps[this.spinBehavior.reelStateAnimationMode()] ??
      this.properties.animProps.default;
    this.properties.duration = animProperties.duration;
    this.properties.delay = animProperties.delay;
  }

  public async execute(symbol: StandardSymbol): Promise<void> {
    const { animName, animContainer } = this.properties;

    const animFrames = symbol.getAnimationFrames(animName);
    const animProps = symbol.getAnimationProps(animName);

    if (!animFrames || !animProps) {
      return Promise.resolve();
    }

    symbol.clearAnimations();

    const container = animContainer || symbol;

    const newAnimation = new KumuAnimatedSprite(animFrames, true, animProps);
    container.addChild(newAnimation);

    symbol.addAnimation(newAnimation);

    if (animProps.loop) {
      newAnimation.onLoop = () => {
        return Promise.resolve();
      };
    } else {
      newAnimation.onComplete = () => {
        return Promise.resolve();
      };
    }

    newAnimation.loop = animProps.loop || false;
    newAnimation.play();
  }
}
