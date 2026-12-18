import { Container, Sprite, Texture } from 'pixi.js';

import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { IBaseReelProps } from '@kumu/components/reels/reels-props';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { IBaseSymbolBehaviourProps } from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import {
  IStandardSymbolAnimProps,
  IStandardSymbolProps,
  KumuSymbolAnimationName,
  KumuSymbolBehaviourName,
} from '@kumu/components/reels/symbol/symbol-props';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { Log, deepMerge } from '@kumu/utils';

export interface ISymbolPropsMap<
  P extends IStandardSymbolProps = IStandardSymbolProps,
> {
  [key: string]: P;
}

export class StandardSymbol<
  P extends IStandardSymbolProps = IStandardSymbolProps,
> extends Container {
  protected assets: AssetService;
  protected reels: ReelsComponent;
  protected reel: BaseReel<IBaseReelProps>;
  protected allProps: ISymbolPropsMap<P>;
  protected properties: P;
  protected static: Sprite;
  protected windowIndex: number;
  protected animations: Container[];
  protected animationFrames: Map<KumuSymbolAnimationName, Texture[]> =
    new Map();

  constructor(
    props: P,
    allProps: ISymbolPropsMap<P>,
    reel: BaseReel<IBaseReelProps>,
  ) {
    super({ label: props.label });
    this.allProps = allProps;
    this.properties = props;
    this.reel = reel;
    this.animations = [];

    this.assets = registry.getService(AssetService);
    this.reels = registry.getComponent(ReelsComponent);

    this.setId(this.properties.id);
  }

  public getProperties(): P {
    return this.properties;
  }

  public getId(): string {
    return this.properties.id;
  }

  public setId(id: string): void {
    if (!this.allProps[id]) {
      const info = this.reel.getInfo();
      Log.w(
        `[StandardSymbol] No symbol props found with id '${id}' at ${info.type}:${info.index},${this.windowIndex}`,
        this.allProps,
      );
    } else {
      this.properties = this.allProps[id];
      this.label = this.properties.label;
      this.clearAnimations();
      this.setStatic();
      this.setAnimationFrames();
    }
  }

  public setWindowIndex(index: number): void {
    this.windowIndex = index;
  }

  public getWindowIndex(): number {
    return this.windowIndex;
  }

  public getStatic(): Sprite {
    return this.static;
  }

  public reset(): void {
    this.alpha = 1;
    this.visible = true;
  }

  public getAnimationFrames(anim: KumuSymbolAnimationName): Texture[] {
    return this.animationFrames.get(anim);
  }

  public getAnimationProps(
    anim: KumuSymbolAnimationName,
  ): IStandardSymbolAnimProps {
    if (this.properties.animations) {
      return this.properties.animations[anim];
    }
  }

  public async executeBehaviour(
    name: KumuSymbolBehaviourName,
    overrideProps: IBaseSymbolBehaviourProps = {},
  ): Promise<void> {
    const behaviourProps = this.properties.behaviours[name];
    if (!behaviourProps?.behaviourClass) {
      return Promise.resolve();
    }
    const { behaviourClass: BehaviourClass } = behaviourProps;
    const behaviour = new BehaviourClass();
    behaviourProps.props = deepMerge({}, behaviourProps.props, overrideProps);
    behaviour.setProps(behaviourProps.props);
    await behaviour.execute(this);
  }

  public addAnimation(animation: Container): void {
    this.animations.push(animation);
  }

  public clearAnimations(): void {
    this.animations.forEach((anim) => anim.destroy());
    this.animations.length = 0;
  }

  protected setStatic(): void {
    const { frame, atlas, anchor, scale, offset } = this.properties.static;
    if (this.static) {
      this.static.texture = this.assets.getTextureFromAtlas(frame, atlas);
    } else {
      this.static = this.assets.createSprite(frame, atlas);
    }
    if (scale) {
      this.static.scale.set(scale.x, scale.y);
    }
    if (anchor) {
      this.static.anchor.set(anchor.x, anchor.y);
    } else {
      this.static.anchor.set(0.5);
    }
    if (offset) {
      this.static.position.set(offset.x, offset.y);
    }
    if (this.children.indexOf(this.static) === -1) {
      this.addChild(this.static);
    }
  }

  protected setAnimationFrames(): void {
    const { animations, id } = this.properties;
    const { type } = this.reel.getInfo();
    if (animations) {
      Object.keys(animations).forEach((anim: KumuSymbolAnimationName) => {
        const frames = this.reels.getSymbolAnimationFrames(type, id, anim);
        this.animationFrames.set(anim, frames);
      });
    }
  }
}
