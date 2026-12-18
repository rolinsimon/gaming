import gsap from 'gsap';
import { Point, Sprite, Texture } from 'pixi.js';

import {
  BaseSymbolBehaviour,
  IBaseSymbolBehaviourProps,
} from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';

export interface IScaleDownSymbolBehaviourProps extends IBaseSymbolBehaviourProps {
  duration: number;
  delay: number;
  scaleX: number;
  scaleY: number;
  ease: gsap.EaseString;
}

export const defaultProps = {
  duration: 0.7,
  delay: 0,
  scaleX: 0,
  scaleY: 0,
  ease: 'back.in(2)',
};

export class ScaleDownSymbolBehaviour extends BaseSymbolBehaviour<IScaleDownSymbolBehaviourProps> {
  protected defaultProps: IScaleDownSymbolBehaviourProps = defaultProps;

  public async execute(symbol: StandardSymbol): Promise<void> {
    return new Promise((resolve: () => void) => {
      const { duration, delay, scaleX, scaleY, ease } = this.properties;

      const { frame } = symbol.getStatic().texture;

      const symClone = new Sprite({
        texture: new Texture({
          source: symbol.getStatic().texture.source,
          frame,
        }),
        anchor: new Point(0.5, 0.5),
        scale: new Point(
          symbol.getStatic().scale.x,
          symbol.getStatic().scale.y
        ),
        position: new Point(
          symbol.x + symbol.getStatic().x,
          symbol.y + symbol.getStatic().y
        ),
      });

      symbol.parent.addChild(symClone);

      gsap.to(symClone.scale, {
        x: scaleX,
        y: scaleY,
        duration,
        delay,
        ease,
        onStart: () => {
          symbol.visible = false;
        },
        onComplete: () => {
          symbol.parent.removeChild(symClone);
          resolve();
        },
      });
    });
  }
}
