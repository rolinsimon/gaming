import gsap from 'gsap';

import { BaseSymbolBehaviour } from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { StandardSymbol } from '@kumu/components/reels/symbol/standard-symbol';
import { randomRangeFloat, randomRangeInt } from '@kumu/utils';
import { Point, Rectangle, Sprite, Texture } from 'pixi.js';
import { IAnimateSymbolBehaviourProps } from './animate-symbol-behaviour';

export interface IBreakApartSymbolBehaviourProps
  extends IAnimateSymbolBehaviourProps {
  subDivisions: number;
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
}

export const defaultProps = {
  subDivisions: 3,
  minX: 50,
  maxX: 120,
  minY: 50,
  maxY: 120,
  animProps: {
    default: {
      duration: 0.7,
      delay: 0,
    },
    skip: {
      duration: 0.6,
      delay: 0,
    },
    turbo: {
      duration: 0.4,
      delay: 0,
    },
    superTurbo: {
      duration: 0.2,
      delay: 0,
    },
  },
};

export class BreakApartSymbolBehaviour extends BaseSymbolBehaviour<IBreakApartSymbolBehaviourProps> {
  protected defaultProps: IBreakApartSymbolBehaviourProps = defaultProps;

  public async execute(symbol: StandardSymbol): Promise<void> {
    return new Promise((resolve: (value?: void) => void) => {
      const { duration, delay, subDivisions, minX, minY, maxX, maxY } =
        this.properties;

      const { frame: staticFrame, trim: staticTrim } =
        symbol.getStatic().texture;
      const pieceWidth = staticFrame.width / subDivisions;
      const pieceHeight = staticFrame.height / subDivisions;

      const rootPos = new Point(
        symbol.x +
          symbol.getStatic().x -
          symbol.getStatic().width / 2 +
          staticTrim.x * symbol.getStatic().scale.x,
        symbol.y +
          symbol.getStatic().y -
          symbol.getStatic().height / 2 +
          staticTrim.y * symbol.getStatic().scale.y
      );

      for (let x = 0; x < subDivisions; x++) {
        for (let y = 0; y < subDivisions; y++) {
          const pieceFrame = new Rectangle(
            staticFrame.x + x * pieceWidth,
            staticFrame.y + y * pieceHeight,
            pieceWidth,
            pieceHeight
          );

          const piecePos = new Point(
            x * pieceWidth * symbol.getStatic().scale.x +
              (pieceWidth / 2) * symbol.getStatic().scale.x,
            y * pieceHeight * symbol.getStatic().scale.y +
              (pieceHeight / 2) * symbol.getStatic().scale.y
          );

          const piece = new Sprite({
            texture: new Texture({
              source: symbol.getStatic().texture.source,
              frame: pieceFrame,
            }),
            anchor: new Point(0.5, 0.5),
            scale: new Point(
              symbol.getStatic().scale.x,
              symbol.getStatic().scale.y
            ),
            position: new Point(rootPos.x + piecePos.x, rootPos.y + piecePos.y),
          });

          gsap.to(piece, {
            x: piece.x + randomRangeInt(minX, maxX),
            y: piece.y + randomRangeInt(minY, maxY),
            rotation: randomRangeFloat(0, Math.PI) * 2,
            duration,
            delay,
            ease: 'power2.inOut',
            onStart: () => {
              symbol.parent.addChild(piece);
              symbol.visible = false;
            },
            onComplete: () => {
              symbol.parent.removeChild(piece);
            },
          });

          gsap.to(piece.scale, {
            x: 0,
            y: 0,
            delay: delay + duration * 0.8,
            duration: duration * 0.2,
          });
        }
      }

      gsap.delayedCall(delay + duration, () => resolve());
    });
  }
}
