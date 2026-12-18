import gsap from 'gsap';
import { Container, Renderer, Sprite } from 'pixi.js';

import { Component } from '@kumu/components/component';
import { AlohaCanvas } from '@kumu/core-enums';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { CoreLayer } from '@kumu/services/layer/layer-service';
import { Log } from '@kumu/utils';

export interface IBackgroundComponentProps {
  canvasId: AlohaCanvas;
  layerName: keyof typeof CoreLayer;
  fadeDuration?: number;
  background: {
    asset: string;
    atlas?: string;
    alternates?: Record<string, { asset: string; atlas?: string }>;
  };
}

const defaultProperties: IBackgroundComponentProps = {
  canvasId: AlohaCanvas.canvasGame,
  layerName: CoreLayer.BACKGROUND,
  fadeDuration: 0.5,
  background: {
    asset: 'bg',
  },
};
const defaultBackgroundKey = 'default';

/**
 * Fullscreen background. `setBounds` keeps `bounds` on screen.
 * A sprite is added when `asset` is set. This game uses a Spine subclass instead.
 */
export class BackgroundComponent extends Component<IBackgroundComponentProps> {
  protected defaultProperties: IBackgroundComponentProps = defaultProperties;
  protected assets: AssetService;
  protected canvas: CanvasService;
  protected renderer: Renderer;
  protected stage: Container;
  protected background?: Sprite;
  protected backgrounds = new Map<string, Sprite>();
  protected activeKey = defaultBackgroundKey;

  constructor(props?: DeepPartial<IBackgroundComponentProps>) {
    super(new Container({ label: 'Background-View' }), props);
  }

  public init(): void {
    super.init();

    this.assets = registry.getService(AssetService);
    this.canvas = registry.getService(CanvasService);
    this.renderer = this.canvas.getCanvasRenderer(this.properties.canvasId);
    this.stage = this.canvas.getStage(this.properties.canvasId);

    this.createContent();

    this.canvas.addResizeListener(this.properties.canvasId, () =>
      this.resize(),
    );
    this.resize();
  }

  public setAlternate(alternate: string): void {
    const next = this.getBackground(alternate);
    if (!next) {
      return;
    }
    this.showBackground(alternate);
  }

  public fadeToAlternate(
    alternate: string = defaultBackgroundKey,
  ): Promise<void> {
    const next = this.getBackground(alternate);
    if (!next || this.activeKey === alternate) {
      return Promise.resolve();
    }

    const current = this.backgrounds.get(this.activeKey);
    next.visible = true;
    next.alpha = 0;
    this.activeKey = alternate;

    const duration =
      this.properties.fadeDuration ?? defaultProperties.fadeDuration ?? 0.5;
    gsap.killTweensOf(next);
    if (current) {
      gsap.killTweensOf(current);
    }

    return new Promise<void>((resolve) => {
      gsap.to(next, {
        alpha: 1,
        duration,
        ease: 'power2.out',
      });
      if (!current || current === next) {
        resolve();
        return;
      }
      gsap.to(current, {
        alpha: 0,
        duration,
        ease: 'power2.out',
        onComplete: () => {
          current.visible = false;
          resolve();
        },
      });
    });
  }

  protected getBackground(alternate: string): Sprite | undefined {
    const existing = this.backgrounds.get(alternate);
    if (existing) {
      return existing;
    }
    if (alternate === defaultBackgroundKey) {
      return this.background;
    }

    const config = this.properties.background.alternates?.[alternate];
    if (!config?.asset || !this.background) {
      return undefined;
    }

    const sprite = this.assets.createSprite(config.asset, config.atlas);
    sprite.width = this.background.texture.width;
    sprite.height = this.background.texture.height;
    sprite.alpha = 0;
    sprite.visible = false;
    this.backgrounds.set(alternate, sprite);
    this.view.addChild(sprite);
    return sprite;
  }

  protected showBackground(key: string): void {
    for (const [name, background] of this.backgrounds) {
      gsap.killTweensOf(background);
      const active = name === key;
      background.visible = active;
      background.alpha = active ? 1 : 0;
    }
    this.activeKey = key;
  }

  protected resize(): void {
    const { screen } = this.renderer;
    const stageScale = this.stage.scale.x || 1;

    const backgroundRatio = this.background.width / this.background.height;
    const screenRatio = screen.width / screen.height;
    const coverWidth =
      screenRatio > backgroundRatio
        ? screen.width
        : screen.height * backgroundRatio;
    const coverHeight =
      screenRatio > backgroundRatio
        ? screen.width / backgroundRatio
        : screen.height;

    this.view.width = coverWidth / stageScale;
    this.view.height = coverHeight / stageScale;
    this.view.position.set(
      -this.stage.position.x / stageScale -
        (this.view.width - screen.width / stageScale) / 2,
      -this.stage.position.y / stageScale -
        (this.view.height - screen.height / stageScale) / 2,
    );
  }

  protected createContent(): void {
    if (!this.properties.background.asset) {
      return;
    }

    const assets = registry.getService(AssetService);
    const { asset, atlas } = this.properties.background;
    this.background = this.assets.createSprite(asset, atlas);
    this.backgrounds.set(defaultBackgroundKey, this.background);

    const bgSprite = assets.createSprite(asset, atlas);
    if (!bgSprite) {
      Log.throw(
        `[BackgroundComponent] Failed to create background sprite for asset: ${asset}`,
      );
      return;
    }
    this.view.addChild(bgSprite);
  }
}
