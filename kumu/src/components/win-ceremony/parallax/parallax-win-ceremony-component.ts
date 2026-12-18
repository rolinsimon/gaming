import { limitToRange, Log, promiseChain } from '@kumu/utils';
import { promiseDelay, promiseSet, promiseWrap } from '@kumu/utils/promise';
import gsap, { Linear } from 'gsap';
import { BitmapText, Container, Sprite } from 'pixi.js';
// import { KumuParticleContainer } from '@kumu/services/particle/kumu-particle-container';
import { HtmlOverlayComponent } from '@kumu/components/html/overlay/html-overlay-component';
import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import {
  defaultParallaxWinProps,
  IParallaxWinCeremonyProps,
  ShowerFrequency,
} from '@kumu/components/win-ceremony/parallax/parallax-win-ceremony-props';
import { AlohaCanvas, AlohaContainer } from '@kumu/core-enums';
import { KumuScene } from '@kumu/global/scenes/kumu-scene';
import { FadeIn } from '@kumu/global/scenes/transitions/fade-in';
import { FadeOut } from '@kumu/global/scenes/transitions/fade-out';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { WinCeremonyEvent } from '@kumu/services/services-enums';

const showOverlayProps: DeepPartial<IKumuOverlayProps> = {
  opacity: 0.7,
  duration: 0.5,
};
const hideOverlayProps: DeepPartial<IKumuOverlayProps> = {
  duration: 2,
};

export class ParallaxWinCeremonyComponent extends BaseWinCeremony<IParallaxWinCeremonyProps> {
  protected defaultProperties: IParallaxWinCeremonyProps =
    defaultParallaxWinProps;
  declare protected properties: IParallaxWinCeremonyProps;
  protected winValueTweenObj: { value: number; bigWinMultiplier: number };
  protected countupTween: gsap.core.Tween;
  protected canvas: CanvasService;
  protected stage: Container;
  protected localisation: LocalisationService;
  protected assetsService: AssetService;
  declare protected gameSettings: GameSettingsService;
  protected financial: Financial;
  protected i18n: i18nService;
  protected scenes: KumuScene[];
  protected currentScene: KumuScene;
  protected winValueText: BitmapText;
  protected winTierText: BitmapText;
  protected parallaxMousePos: { x: number; y: number };
  protected parallaxPos: { x: number; y: number };
  protected parallaxRotation = { rotation: 0 };
  protected parallaxElements: Map<
    Sprite,
    { scene: Container; x: number; y: number; px: number; py: number }
  >;
  // protected particles: ParticleService;
  // protected particleContainerBack: KumuParticleContainer;
  // protected particleContainerFront: KumuParticleContainer;
  // protected particleContainerFlower: KumuParticleContainer;
  // protected coinEmitterBackLeft: KumuParticleEmitter;
  // protected coinEmitterBackRight: KumuParticleEmitter;
  // protected coinEmitterFrontLeft: KumuParticleEmitter;
  // protected coinEmitterFrontRight: KumuParticleEmitter;
  // protected flowerEmitter: KumuParticleEmitter;
  // protected leafEmitter: KumuParticleEmitter;
  protected winValueTextFadeIn: FadeIn;
  protected winValueTextFadeOut: FadeOut;
  protected currentSceneFadeOut: FadeOut;
  private onResizeCallback: (event: Event) => void;
  private onUpdateCallback: () => void;
  private onMouseMoveCallback: (event: MouseEvent) => void;
  private onMouseOutCallback: () => void;
  private onMouseClickCallback: () => void;
  private isResizeCallbackAdded: boolean;
  private mediaOrientation: MediaQueryList;
  // private bounds: {
  //   width: number;
  //   height: number;
  // };
  protected overlay: HtmlOverlayComponent;

  public init(): void {
    Log.i(`[ParallaxWinCeremonyComponent] init`);

    this.canvas = registry.getService(CanvasService);
    this.localisation = registry.getService(LocalisationService);
    this.assetsService = registry.getService(AssetService);
    this.i18n = registry.getService(i18nService);
    // this.particles = Services.get(KumuServices.PARTICLES);
    this.overlay = registry.getComponent(HtmlOverlayComponent);
    this.gameSettings = registry.getService(GameSettingsService);
    this.financial = this.gameSettings.getFinancial();

    this.winValueTweenObj = { value: 0, bigWinMultiplier: 0 };
    this.parallaxPos = { x: 0, y: 0 };

    this.createScenes();
    this.createBitmapTextValue();
    this.createParallaxUpdateEffect();
    this.createContainerParticles();
    this.createCoinParticles();
    this.createNatureParticles();

    this.winValueTextFadeIn = new FadeIn(this.winValueText);

    this.winValueTextFadeOut = new FadeOut(this.winValueText);
    this.currentSceneFadeOut = new FadeOut(this.currentScene);

    this.mediaOrientation = window.matchMedia('(orientation: portrait)');

    this.mediaOrientation.addEventListener('change', (event) =>
      this.onOrientationChange(event),
    );

    this.onOrientationChange({ matches: this.mediaOrientation.matches });
    this.onResizeCallback = () => this.onResizeEvent();
    this.onUpdateCallback = () => this.update();
    this.onMouseMoveCallback = (event: MouseEvent) =>
      this.onMouseMoveEvent(event);
    this.onMouseOutCallback = () => this.onMouseOutEvent();
    this.onMouseClickCallback = () => this.onMouseClickEvent();

    this.isResizeCallbackAdded = false;

    // this.bounds = this.canvas.getCanvasRenderTarget(
    //   AlohaCanvas.canvasUI
    // ).oversize.bounds;

    this.reset();
  }

  /**
   * @override
   */
  public reset(): void {
    this.winValueTweenObj = { value: 0, bigWinMultiplier: 0 };

    this.parallaxPos = { x: 0, y: 0 };
    this.parallaxMousePos = undefined;

    this.winValueText.alpha = 0;
    this.winValueText.visible = false;
    this.updateWinValue(0);

    this.currentScene = undefined;
    this.scenes.forEach((scene) => {
      scene.visible = false;
      scene.alpha = 0;
    });
  }

  public isBigWin(amount: number): boolean {
    const totalBet = this.financial.getTotalBet();
    for (let i = 0; i < this.properties.bigWinTiers.length; i++) {
      if (amount >= this.properties.bigWinTiers[i].multiplier * totalBet) {
        return true;
      }
    }
    return false;
  }

  /**
   * @override
   */
  public async showWinValue(
    show: boolean = true,
    duration: number = 0.5,
  ): Promise<void> {
    if (show) {
      this.winValueTextFadeIn.setProps({ duration });
      return this.winValueTextFadeIn.play();
    } else if (this.winValueText.visible) {
      this.winValueTextFadeOut.setProps({ duration });
      return this.winValueTextFadeOut.play();
    }
  }

  /**
   * @override
   */
  public updateWinValue(amount: number): void {
    this.winValueText.text = this.localisation.toCurrency(amount);
  }

  /**
   * @override
   */
  public async showIndividualWin(
    amount: number,
    finalDelay: number = 1,
  ): Promise<void> {
    const { timing } = this.properties;
    await promiseChain([
      () => this.showWinValue(true, 0.1),
      () =>
        this.countup(amount, timing.individualWin, timing.individualWinEase, 0),
      () => promiseDelay(finalDelay),
      () => this.showWinValue(false, 1),
      () => promiseWrap(() => this.reset()),
    ]);
  }

  /**
   * @override
   */
  public async showAdditionalWin(
    amount: number,
    finalDelay: number = 1,
  ): Promise<void> {
    const { timing } = this.properties;

    const promises = [
      () =>
        this.countup(
          this.winValueTweenObj.value + amount,
          timing.additionalWin,
          timing.additionalWinEase,
        ),
      () => promiseDelay(finalDelay),
    ];
    if (this.winValueText.alpha !== 1) {
      promises.unshift(() => this.showWinValue(true, 0.1));
    }
    await promiseChain(promises);
  }

  protected cancelCurrentCountup(): void {
    if (this.countupTween) {
      this.countupTween.pause();
      this.countupTween = null;
    }
  }

  /**
   * @override
   */
  public async showCeremony(
    winAmount: number,
    finalDelay: number = 1,
  ): Promise<void> {
    this.reset();

    const { timing, bigWinTiers } = this.properties;

    if (winAmount < bigWinTiers[0].multiplier) {
      return Promise.resolve();
    }

    // Win countup
    const countupTiers: (() => Promise<void>)[] = [
      () => this.countupCeremony(winAmount),
    ];
    for (let i = bigWinTiers.length - 1; i >= 0; i--) {
      const tier = bigWinTiers[i];
      if (winAmount >= tier.multiplier) {
        const tierWinAmount = 1 * tier.multiplier;
        countupTiers.unshift(() =>
          this.countupCeremony(
            tierWinAmount,
            timing.ceremonyTier[i],
            tier.countupEase,
          ),
        );
      }
    }

    // Full sequence
    const winCountupSequence: (() => Promise<unknown>)[] = [
      () =>
        promiseWrap(() => {
          window.addEventListener('click', this.onMouseClickCallback);
          this.eventsService.router.emit(WinCeremonyEvent.onWinCeremonyStart);
        }),
      () => this.showWinValue(true, 0.1),
      () => promiseChain(countupTiers),
      () => this.emitCoinShower(false),
    ];
    if (this.currentScene) {
      winCountupSequence.push(() => this.currentSceneFadeOut.play());
    }
    winCountupSequence.push(
      () => promiseDelay(finalDelay),
      () => this.showWinValue(false, 1),
    );

    await promiseChain(winCountupSequence);

    const hideSequence: (() => Promise<unknown>)[] = [
      () => promiseDelay(finalDelay),
      () => this.showWinValue(false, 1),
      () =>
        promiseWrap(() => {
          window.removeEventListener('click', this.onMouseClickCallback);
          this.eventsService.router.emit(
            WinCeremonyEvent.onWinCeremonyComplete,
          );
        }),
    ];
    if (this.currentScene) {
      hideSequence.unshift(() => this.currentScene.transitionOut());
    }
    await promiseChain(hideSequence);

    this.reset();
  }

  /**
   * @override
   */
  protected async countup(
    to: number,
    duration: number = 0.1 * to,
    ease: gsap.EaseString = 'none',
    from: number = this.winValueTweenObj.value,
  ): Promise<void> {
    await new Promise((resolve: (value?: void) => void) => {
      this.cancelCurrentCountup();
      this.countupTween = gsap.fromTo(
        this.winValueTweenObj,
        { value: from },
        {
          value: to,
          duration,
          ease,
          onStart: () =>
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueStart,
              to,
            ),
          onUpdate: () => this.winCountupValueUpdate(),
          onComplete: () => {
            resolve();
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueUpdate,
              to,
            );
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueComplete,
              to,
            );
          },
        },
      );
    });
  }

  /**
   * @override
   */
  protected async countupCeremony(
    to: number,
    duration: number = 0.1 * to,
    ease: gsap.EaseString = 'none',
    from: number = this.winValueTweenObj.value,
  ): Promise<void> {
    await new Promise((resolve: (value?: void) => void) => {
      this.cancelCurrentCountup();
      this.countupTween = gsap.fromTo(
        this.winValueTweenObj,
        { value: from },
        {
          value: to,
          duration,
          ease,
          onStart: () =>
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueStart,
              to,
            ),
          onUpdate: () => this.winCountupValueUpdate(true),
          onComplete: () => {
            resolve();
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueUpdate,
              to,
            );
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueComplete,
              to,
            );
          },
        },
      );
    });
  }

  protected winCountupValueUpdate(showAnimations: boolean = false): void {
    for (let i = this.properties.bigWinTiers.length - 1; i >= 0; i--) {
      const comparisonTier = this.properties.bigWinTiers[i];
      if (
        this.winValueTweenObj.value >=
        comparisonTier.multiplier * this.financial.getTotalBet()
      ) {
        if (
          this.winValueTweenObj.bigWinMultiplier !== comparisonTier.multiplier
        ) {
          this.winValueTweenObj.bigWinMultiplier = comparisonTier.multiplier;

          this.eventsService.router.emit(WinCeremonyEvent.onBigWinTierReached, {
            index: i,
            tier: comparisonTier,
          });

          if (showAnimations) {
            void this.emitCoinShower(true, comparisonTier.showerFrequency);
            void this.changeScene(
              comparisonTier.sceneLabel,
              this.currentScene?.label,
            );
          }
        }
        break;
      }
    }

    this.updateWinValue(this.winValueTweenObj.value);

    this.eventsService.router.emit(
      WinCeremonyEvent.onWinValueUpdate,
      this.winValueTweenObj.value,
    );
  }

  protected async changeScene(to: string, from?: string): Promise<void> {
    const toScene = this.scenes.find((scene) => scene.label === to);
    const fromScene = this.scenes.find((scene) => scene.label === from);
    const promisefuncs = [];
    if (fromScene) {
      promisefuncs.push(() => fromScene.transitionOut());
    }
    if (toScene) {
      promisefuncs.push(() => toScene.transitionIn());
    }
    this.currentScene = toScene;

    return promiseSet(promisefuncs);
  }

  protected async emitCoinShower(
    emitting: boolean,
    showerFrequency?: ShowerFrequency,
  ): Promise<void> {
    await promiseWrap(() => {
      if (emitting === true) {
        if (this.isResizeCallbackAdded === false) {
          this.isResizeCallbackAdded = true;
          this.onResizeEvent();
          this.onMouseOutEvent();
          addEventListener('resize', this.onResizeCallback);
          window.addEventListener('mousemove', this.onMouseMoveCallback);
          window.addEventListener('mouseout', this.onMouseOutCallback);
          this.canvas.addTickerCallback(this.onUpdateCallback);
          this.overlay.move('beforebegin', AlohaContainer.aloha2D);
          this.overlay.show(showOverlayProps);
        }
      } else {
        this.isResizeCallbackAdded = false;
        removeEventListener('resize', this.onResizeCallback);
        window.removeEventListener('mousemove', this.onMouseMoveCallback);
        window.removeEventListener('mouseout', this.onMouseOutCallback);
        this.canvas.removeTickerCallback(this.onUpdateCallback);
        this.overlay.hide(hideOverlayProps);
      }

      // this.coinEmitterBackLeft.emit(emitting);
      // this.coinEmitterBackRight.emit(emitting);
      // this.coinEmitterFrontLeft.emit(emitting);
      // this.coinEmitterFrontRight.emit(emitting);
      // this.flowerEmitter.emit(emitting);
      // this.leafEmitter.emit(emitting);

      if (showerFrequency) {
        // this.coinEmitterBackLeft.setSpawnFrequency(showerFrequency.back || 0);
        // this.coinEmitterBackRight.setSpawnFrequency(showerFrequency.back || 0);
        // this.coinEmitterFrontLeft.setSpawnFrequency(showerFrequency.front || 0);
        // this.coinEmitterFrontRight.setSpawnFrequency(
        //   showerFrequency.front || 0
        // );
        // this.flowerEmitter.setSpawnFrequency(showerFrequency.flower || 0);
        // this.leafEmitter.setSpawnFrequency(showerFrequency.leaf || 0);
      }
    });
  }

  protected onOrientationChange(
    event: MediaQueryListEvent | { matches: boolean },
  ): void {
    if (event.matches) {
      this.winValueText.position.y = this.properties.winValue.y;
    } else {
      this.winValueText.position.y = this.properties.winValue.yLandscape;
    }
  }

  protected onMouseMoveEvent(event: MouseEvent): void {
    this.parallaxMousePos = { x: event.clientX, y: event.clientY };
    this.updateParalaxPositionning(this.parallaxMousePos);
  }

  protected onMouseOutEvent(): void {
    this.parallaxMousePos = undefined;
  }

  protected onMouseClickEvent(): void {
    if (this.countupTween !== null) {
      this.countupTween.progress(1.0);
      this.cancelCurrentCountup();
    }
  }

  protected onResizeEvent(): void {
    // const { width, height } = this.bounds;
    // let newX = 0;
    // let newSpeedMinX = 0;
    // let newSpeedMaxX = 0;
    // if (this.mediaOrientation.matches) {
    //   newX = width * 0.53;
    //   newSpeedMinX = 1;
    //   newSpeedMaxX = 6;
    // } else {
    //   newX =
    //     width * 0.5 +
    //     (window.innerWidth - width) * 0.51 +
    //     (((height - window.innerHeight) * window.innerWidth) /
    //       window.innerHeight) *
    //       0.6;
    //   newSpeedMinX = 1 + ((height - window.innerHeight) / 100) * 1.2;
    //   newSpeedMaxX = 6 + ((height - window.innerHeight) / 100) * 1.2;
    // }
    // this.coinEmitterFrontRight
    //   .setSpawnPositionX(newX)
    //   .setSpawnSpeedX(-newSpeedMinX, -newSpeedMaxX - 1);
    // this.coinEmitterFrontLeft
    //   .setSpawnPositionX(-newX)
    //   .setSpawnSpeedX(newSpeedMinX, newSpeedMaxX + 1);
    // this.coinEmitterBackRight
    //   .setSpawnPositionX(newX)
    //   .setSpawnSpeedX(-newSpeedMinX, -newSpeedMaxX - 1);
    // this.coinEmitterBackLeft
    //   .setSpawnPositionX(-newX)
    //   .setSpawnSpeedX(newSpeedMinX, newSpeedMaxX + 1);
  }

  protected createScenes(): void {
    this.scenes = [];
    this.parallaxElements = new Map();
    this.properties.scenes.forEach((sceneProps) => {
      const scene = new KumuScene(sceneProps);
      scene.position.set(sceneProps.x, sceneProps.y);
      this.view.addChild(scene);

      sceneProps.sprites.forEach((spriteProps) => {
        const { name, atlas, x, y, scale, anchor, parallaxEffect } =
          spriteProps;
        const sprite = this.assetsService.createSprite(name, atlas);

        sprite.position.set(x || 0, y || 0);
        if (scale) {
          sprite.scale.set(scale.x || 1, scale.y || 1);
        }
        if (anchor) {
          sprite.anchor.set(anchor.x || 0.5, anchor.y || 0.5);
        }
        if (parallaxEffect) {
          this.parallaxElements.set(sprite, {
            scene,
            x,
            y,
            px: parallaxEffect.x,
            py: parallaxEffect.y,
          });
        }

        scene.addChild(sprite);
      });

      this.scenes.push(this.view.addChild(scene));
    });
  }

  protected createBitmapTextValue(): void {
    const { label, text, x, y, anchor, style } = this.properties.winValue;

    this.winValueText = new BitmapText({
      label,
      text,
      style,
    });

    this.winValueText.position.set(x, y);
    this.winValueText.anchor.set(anchor.x, anchor.y);
    this.view.addChild(this.winValueText);
  }

  protected createParallaxUpdateEffect(): void {
    this.stage = this.canvas.getStage(AlohaCanvas.canvasUI);

    this.view.eventMode = 'static';

    gsap.to(this.parallaxRotation, {
      duration: 5,
      rotation: Math.PI * 2,
      repeat: Infinity,
      ease: Linear.easeNone,
    });
  }

  protected update(): void {
    if (this.parallaxMousePos !== undefined) {
      return;
    }
    const xMax = this.stage.width * 0.5;
    const yMax = this.stage.height * 0.5;

    this.parallaxPos.x =
      xMax + xMax * 0.5 * Math.cos(this.parallaxRotation.rotation);
    this.parallaxPos.y =
      yMax + yMax * 0.35 * Math.sin(this.parallaxRotation.rotation);

    this.updateParalaxPositionning(this.parallaxPos);
  }

  protected updateParalaxPositionning(parallaxPos: {
    x: number;
    y: number;
  }): void {
    const xMax = this.stage.width * 0.5;
    const yMax = this.stage.height * 0.5;

    this.parallaxElements.forEach(({ scene, x, y, px, py }, sprite) => {
      if (scene.visible) {
        const xPerc = limitToRange(-1, 1, (parallaxPos.x - xMax) / xMax);
        const yPerc = limitToRange(-1, 1, (parallaxPos.y - yMax) / yMax);
        sprite.position.set(x + px * xPerc, y + py * yPerc);
      }
    });
  }

  protected createContainerParticles(): void {
    // this.particleContainerFlower = this.view.addChildAt(
    //   new KumuParticleContainer(
    //     deepMerge({}, particleContainerBaseProps, {
    //       label: 'BigwinParticles-Flower',
    //     })
    //   ),
    //   0
    // );
    // this.particleContainerBack = this.view.addChildAt(
    //   new KumuParticleContainer(
    //     deepMerge({}, particleContainerBaseProps, {
    //       label: 'BigwinParticles-Back',
    //     })
    //   ),
    //   0
    // );
    // this.particleContainerFront = this.view.addChild(
    //   new KumuParticleContainer(
    //     deepMerge({}, particleContainerBaseProps, {
    //       label: 'BigwinParticles-Front',
    //     })
    //   )
    // );
    // this.bounds = this.canvas.getCanvasRenderTarget(
    //   AlohaCanvas.canvasUI
    // ).oversize.bounds;
  }

  protected createCoinParticles(): void {
    // const coinTextures = [
    //   this.assets.getTextureFromAtlas('coin_0001', 'particles'),
    //   this.assets.getTextureFromAtlas('coin_0002', 'particles'),
    //   this.assets.getTextureFromAtlas('coin_0003', 'particles'),
    //   this.assets.getTextureFromAtlas('coin_0004', 'particles'),
    // ];
    // const { width, height } = this.bounds;
    // /**
    //  * TODO maybe we want more control over these emitters so that games can  use
    //  * the parallax component and just change the emitter?
    //  */
    // this.coinEmitterBackLeft = this.particles.createEmitter(
    //   deepMerge({}, coinEmitterBaseProps, {
    //     label: 'BigWinEmitterBack-Coins_L',
    //     anim: {
    //       textures: coinTextures,
    //     },
    //     spawn: {
    //       speed: {
    //         min: {
    //           x: 1,
    //           y: -10,
    //         },
    //         max: {
    //           x: 5,
    //           y: -15,
    //         },
    //       },
    //       rect: {
    //         x: width * -0.5,
    //         y: height * 0.0,
    //         width: 10,
    //         height: 200,
    //       },
    //     },
    //   }),
    //   this.particleContainerBack
    // );
    // this.coinEmitterBackRight = this.particles.createEmitter(
    //   deepMerge({}, coinEmitterBaseProps, {
    //     label: 'BigWinEmitterBack-Coins_R',
    //     anim: {
    //       textures: coinTextures,
    //     },
    //     spawn: {
    //       speed: {
    //         min: {
    //           x: -1,
    //           y: -10,
    //         },
    //         max: {
    //           x: -5,
    //           y: -15,
    //         },
    //       },
    //       rect: {
    //         x: width * 0.5,
    //         y: height * 0.0,
    //         width: 10,
    //         height: 200,
    //       },
    //     },
    //   }),
    //   this.particleContainerBack
    // );
    // this.coinEmitterFrontLeft = this.particles.createEmitter(
    //   deepMerge({}, coinEmitterBaseProps, {
    //     label: 'BigWinEmitterFront-Coins_L',
    //     anim: {
    //       textures: coinTextures,
    //     },
    //     spawn: {
    //       speed: {
    //         min: {
    //           x: 1,
    //           y: -5,
    //         },
    //         max: {
    //           x: 5,
    //           y: -10,
    //         },
    //       },
    //       rect: {
    //         x: width * -0.4,
    //         y: height * 0.2,
    //         width: 10,
    //         height: 200,
    //       },
    //     },
    //   }),
    //   this.particleContainerFront
    // );
    // this.coinEmitterFrontRight = this.particles.createEmitter(
    //   deepMerge({}, coinEmitterBaseProps, {
    //     label: 'BigWinEmitterFront-Coins_R',
    //     anim: {
    //       textures: coinTextures,
    //     },
    //     spawn: {
    //       speed: {
    //         min: {
    //           x: -1,
    //           y: -5,
    //         },
    //         max: {
    //           x: -5,
    //           y: -10,
    //         },
    //       },
    //       rect: {
    //         x: width * 0.4,
    //         y: height * 0.2,
    //         width: 10,
    //         height: 200,
    //       },
    //     },
    //   }),
    //   this.particleContainerFront
    // );
  }

  protected createNatureParticles(): void {
    // const leafTextures = [
    //   this.assets.getTextureFromAtlas('leaf_0001', 'particles'),
    //   this.assets.getTextureFromAtlas('leaf_0002', 'particles'),
    // ];
    // this.leafEmitter = this.particles.createEmitter(
    //   deepMerge({}, coinEmitterBaseProps, {
    //     label: 'LeafEmitterFlower',
    //     anim: {
    //       textures: leafTextures,
    //     },
    //     spawn: {
    //       frequency: 0.75,
    //       lifeSpan: 4,
    //       speed: {
    //         min: {
    //           x: -10,
    //           y: -10,
    //         },
    //         max: {
    //           x: 10,
    //           y: -20,
    //         },
    //       },
    //       rect: {
    //         x: 0,
    //         y: 0,
    //         width: 10,
    //         height: 10,
    //       },
    //       rotation: {
    //         min: -1,
    //         max: 1,
    //       },
    //       scaling: {
    //         from: {
    //           x: 0.7,
    //           y: 0.7,
    //         },
    //         to: {
    //           x: 1,
    //           y: 1,
    //         },
    //         duration: 2,
    //       },
    //     },
    //   }),
    //   this.particleContainerBack
    // );
    // const flowerTextures = [
    //   this.assets.getTextureFromAtlas('flower_0001', 'particles'),
    //   this.assets.getTextureFromAtlas('flower_0002', 'particles'),
    //   this.assets.getTextureFromAtlas('flower_0003', 'particles'),
    // ];
    // this.flowerEmitter = this.particles.createEmitter(
    //   deepMerge({}, coinEmitterBaseProps, {
    //     label: 'BigWinEmitterFlower',
    //     anim: {
    //       textures: flowerTextures,
    //     },
    //     spawn: {
    //       frequency: 0.15,
    //       lifeSpan: 4,
    //       speed: {
    //         min: {
    //           x: -10,
    //           y: -10,
    //         },
    //         max: {
    //           x: 10,
    //           y: -20,
    //         },TODO
    //         from: {
    //           x: 0.9,
    //           y: 0.9,
    //         },
    //         to: {
    //           x: 1.5,
    //           y: 1.5,
    //         },
    //         duration: 2,
    //       },
    //     },
    //   }),
    //   this.particleContainerFlower
    // );
  }
}
