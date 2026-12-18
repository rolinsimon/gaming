import { AnimatedSprite, Texture } from 'pixi.js';

import { IStandardSymbolAnimProps } from '@kumu/components/reels/symbol/symbol-props';

export class KumuAnimatedSprite extends AnimatedSprite {
  protected properties: IStandardSymbolAnimProps;

  constructor(
    frames: Texture[],
    autoUpdate: boolean = true,
    props?: IStandardSymbolAnimProps
  ) {
    super(frames, autoUpdate);
    this.properties = props;

    this.position.set(props.offset?.x || 0, props.offset?.y || 0);
    this.anchor.set(props.anchor?.x || 0.5, props.anchor?.y || 0.5);
    this.scale.set(props.scale?.x || 1, props.scale?.y || 1);
    this.animationSpeed = props.speed || 1;
  }
}
