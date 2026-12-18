import gsap from 'gsap';
import {
  autoDetectRenderer,
  Container,
  Graphics,
  Renderer,
  Size,
} from 'pixi.js';
import Stats from 'stats.js';

import { DEV_OVERLAY_ATTR } from '@kumu/components/debug-tool/debug-tool-enums';
import { Orientation } from '@kumu/global/orientation';
import { BaseService } from '@kumu/services/base-service';
import { reapplyOrientation } from '@kumu/services/canvas/orientation';
import {
  DeviceService,
  RenderPolicy,
} from '@kumu/services/device/device-service';
import {
  defaultCanvasProps,
  defaultFullscreenCanvasProps,
  defaultHtmlCanvasProps,
  defaultOversizedCanvasProps,
  GameSettingsEvent,
} from '@kumu/services/services-enums';
import {
  ICanvasProps,
  ICanvasPropsBase,
  ICanvasRenderTarget,
  ICanvasRenderTargetBase,
  IDefaultCanvasProps,
  IDefaultCanvasRenderTarget,
  IFullscreenCanvasProps,
  IFullscreenCanvasRenderTarget,
  IHTMLCanvasProps,
  IHTMLCanvasRenderTarget,
  IOversizedCanvasProps,
  IOversizedCanvasRenderTarget,
} from '@kumu/services/services-interfaces';
import { deepMerge, Log, renderTemplate } from '@kumu/utils';

import { registry } from '@kumu/registry/registry';
import containerTemplate from '@kumu/services/canvas/container.html.ejs';
import { EventsService } from '../events/events-service';

export class CanvasService extends BaseService {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  /** Amount Target FPS  */
  public static TARGET_FPS: number = 10;
  /** Array of Canvas render */
  private canvasRenderTargets: ICanvasRenderTarget[];
  /** HTML array of canvas render */
  private htmlCanvasRenderTargets: IHTMLCanvasRenderTarget[];
  private stats: Stats;
  private tickerCallbacks: ((delta?: number) => void)[];

  constructor() {
    super();
    this.canvasRenderTargets = [];
    this.htmlCanvasRenderTargets = [];
    this.tickerCallbacks = [];
    this.eventsService = registry.getService(EventsService);
  }

  public async init(): Promise<void> {
    this.setupDebug();
    this.setupTicker();
  }

  /**
   * Add Container to the loading Divd
   * @param id - Id container
   * @param style - Style of the div
   */
  public addContainer(
    id: string,
    style: string,
    containerId: string = 'GameWrapper',
  ): void {
    const container = renderTemplate(containerTemplate, { id, style });
    const targetEl = document.getElementById(containerId) as HTMLDivElement;
    targetEl.insertAdjacentHTML('beforeend', container);
  }

  /**
   * Remove Container from the DOM
   * @param id - Id container
   */
  public removeContainer(id: string): void {
    const container = document.getElementById(id);
    if (container) {
      container.remove();
    }
  }

  public async addCanvas(canvasProps?: Partial<ICanvasProps>): Promise<void> {
    const props = deepMerge({}, defaultCanvasProps, canvasProps);
    const renderTarget: ICanvasRenderTarget = {
      type: 'CanvasTarget',
      mode: props.mode,
      headless: props.headless,
      id: props.id,
      class: props.class,
      containerId: props.containerId,
      container: null,
      canvas: null,
      canvasColor: props.canvasColor,
      canvasAlpha: props.canvasAlpha,
      resize: {
        enabled: props.resize?.enabled,
        dynamic: props.resize?.dynamic,
        center: props.resize?.center,
        middle: props.resize?.middle,
      },
      oversize: {
        enabled: props.oversize?.enabled,
        minimumBleed: props.oversize?.minimumBleed,
        bounds: {
          width: props.oversize?.bounds.width,
          height: props.oversize?.bounds.height,
        },
      },
      size: props.size,
      scale: { width: 1, height: 1 },
      ratio: 1,
      renderer: null,
      stage: null,
      transparent: props.transparent,
    };
    this.canvasRenderTargets.push(renderTarget);
    await this.injectCanvas(renderTarget);
  }

  public removeCanvas(id: string): void {
    const renderTarget = this.canvasRenderTargets.find(
      (target) => target.id === id,
    );
    if (
      renderTarget.mode === 'fullscreen' &&
      renderTarget.windowResizeHandler
    ) {
      window.removeEventListener('resize', renderTarget.windowResizeHandler);
    }
    if (renderTarget.headless === false) {
      renderTarget.container.removeChild(renderTarget.canvas);
    }
    const index = this.canvasRenderTargets.indexOf(renderTarget);
    this.canvasRenderTargets.splice(index, 1);
  }

  public addHtmlCanvas(htmlCanvasProps: Partial<IHTMLCanvasProps>): void {
    const props = deepMerge({}, defaultHtmlCanvasProps, htmlCanvasProps);
    const renderTarget: IHTMLCanvasRenderTarget = {
      type: 'HTMLTarget',
      id: props.id,
      class: props.class,
      containerId: props.containerId,
      container: null,
      resize: {
        enabled: props.resize?.enabled,
        dynamic: props.resize?.dynamic,
        center: props.resize?.center,
        middle: props.resize?.middle,
      },
      size: props.size,
      scale: { width: 1, height: 1 },
      ratio: 1,
      stage: null,
    };
    this.htmlCanvasRenderTargets.push(renderTarget);
    this.injectHtmlCanvas(renderTarget);
  }

  public getCanvas(
    id: string = this.canvasRenderTargets[0].id,
  ): HTMLCanvasElement {
    const renderTarget = this.getCanvasRenderTarget(id);
    if (!renderTarget) {
      Log.throw(`Cannot find canvas with id'${id}'`);
    }
    return renderTarget.canvas;
  }

  public getStage(id: string = this.canvasRenderTargets[0].id): Container {
    const renderTarget = this.getCanvasRenderTarget(id);
    if (!renderTarget) {
      Log.throw(`Cannot find stage with id'${id}'`);
    }
    return renderTarget.stage;
  }

  public getHtmlStage(id: string): HTMLDivElement {
    const renderTarget = this.getHtmlCanvasRenderTarget(id);
    if (!renderTarget) {
      Log.throw(`Cannot find html stage with id'${id}'`);
    }
    return renderTarget.stage;
  }

  public getCanvasRenderer(
    id: string = this.canvasRenderTargets[0].id,
  ): Renderer {
    const renderTarget = this.getCanvasRenderTarget(id);
    if (!renderTarget) {
      Log.throw(`Cannot find renderer with id'${id}'`);
    }
    return renderTarget.renderer;
  }

  public addTickerCallback(callback: () => void): void {
    this.tickerCallbacks.push(callback);
  }

  public removeTickerCallback(callback: () => void): void {
    this.tickerCallbacks = this.tickerCallbacks.filter((c) => c !== callback);
  }

  public getCanvasRenderTarget(id: string): ICanvasRenderTarget {
    return this.canvasRenderTargets.find((target) => target.id === id);
  }

  /**
   * Stage size of a canvas, in renderer screen pixels.
   * Fullscreen canvases report the current viewport.
   */
  public getSize(id: string = this.canvasRenderTargets[0].id): Size {
    const renderTarget = this.getCanvasRenderTarget(id);
    if (!renderTarget?.renderer) {
      Log.throw(`Cannot find canvas with id'${id}'`);
    }
    return {
      width: renderTarget.renderer.screen.width,
      height: renderTarget.renderer.screen.height,
    };
  }

  /**
   * Listen for fullscreen canvas resizes.
   * Default and oversized canvases do not emit.
   */
  public addResizeListener(id: string, listener: (size: Size) => void): void {
    const renderTarget = this.getCanvasRenderTarget(id);
    if (!renderTarget) {
      Log.throw(`Cannot find canvas with id'${id}'`);
    }
    if (renderTarget.mode !== 'fullscreen') {
      return;
    }
    renderTarget.resizeListeners ??= [];
    renderTarget.resizeListeners.push(listener);
  }

  public removeResizeListener(
    id: string,
    listener: (size: Size) => void,
  ): void {
    const renderTarget = this.getCanvasRenderTarget(id);
    if (!renderTarget || renderTarget.mode !== 'fullscreen') {
      return;
    }
    renderTarget.resizeListeners ??= [];
    renderTarget.resizeListeners = renderTarget.resizeListeners.filter(
      (entry) => entry !== listener,
    );
  }

  public getHtmlCanvasRenderTarget(id: string): IHTMLCanvasRenderTarget {
    return this.htmlCanvasRenderTargets.find((target) => target.id === id);
  }

  protected render(delta?: number): void {
    if (__DEBUG__ || __STAGING__) {
      this.stats.begin();
    }
    this.canvasRenderTargets?.forEach((target) => {
      target.renderer.render(target.stage);
    });
    this.tickerCallbacks.forEach((callback) => {
      callback(delta);
    });
    if (__DEBUG__ || __STAGING__) {
      this.stats.end();
    }
  }

  protected async injectCanvas(
    target: ICanvasRenderTarget,
    wind: Window = window,
  ): Promise<void> {
    target.container = document.getElementById(
      target.containerId,
    ) as HTMLDivElement;
    if (!target.container) {
      Log.throw(
        `[CanvasService] Unable to locate canvas container '${target.containerId}'`,
      );
    }

    let size = deepMerge({}, target.size);

    target.ratio = size.width / size.height;
    const { canvasResolution, canvasAntialias } =
      await this.getCanvasQuality();
    target.renderer = await autoDetectRenderer({
      width: size.width,
      height: size.height,
      backgroundColor: target.canvasColor,
      backgroundAlpha: target.canvasAlpha,
      resolution: canvasResolution,
      antialias: canvasAntialias,
      autoDensity: true,
    });
    target.canvas = target.renderer.canvas;
    target.canvas.id = target.id;
    target.canvas.className = target.class;
    target.canvas.style.position = 'absolute';
    target.canvas.style.left = '0px';
    target.canvas.style.top = '0px';

    if (target.transparent === true) {
      target.canvas.style.background = 'transparent';
    }

    if (target.transparent === true) {
      target.canvas.style.background = 'transparent';
    }

    target.stage = new Container({ label: target.id });

    if (!target.headless) {
      target.container.insertAdjacentElement('beforeend', target.canvas);

      if (target.mode === 'oversized') {
        target.stage.position.set(
          target.renderer.screen.width / 2,
          target.renderer.screen.height / 2,
        );

        const bounds = new Graphics({ label: `${target.id}-Bounds` });
        bounds.rect(
          0,
          0,
          target.oversize.bounds.width,
          target.oversize.bounds.height,
        );
        bounds.fill(0xff0000);
        bounds.pivot.set(bounds.width / 2, bounds.height / 2);
        bounds.alpha = 0.0;

        target.stage.addChild(bounds);
        this.eventsService.router.on(
          GameSettingsEvent.onRefreshPixiOversizeCanvas,
          () => {
            this.onRepositionOversizedRenderTargetForWindow(wind, target);
          },
        );
        this.onRepositionOversizedRenderTargetForWindow(wind, target);
        wind.addEventListener('resize', () =>
          this.onRepositionOversizedRenderTargetForWindow(wind, target),
        );
      } else if (target.mode === 'fullscreen') {
        const onResize = () =>
          this.onResizeFullscreenRenderTargetForWindow(wind, target);
        target.resizeListeners ??= [];
        target.windowResizeHandler = onResize;
        onResize();
        wind.addEventListener('resize', onResize);
        this.eventsService.router.on(
          GameSettingsEvent.onRefreshPixiFullscreenCanvas,
          onResize,
        );
      } else if (target.resize.enabled) {
        if (target.resize.dynamic) {
          size = this.getBestSizeForWindow(wind);
        } else {
          size = this.getBestSizeForWindow(wind, target.ratio);
        }
        this.onResizeRenderTargetForWindow(wind, target);

        wind.addEventListener('resize', () =>
          this.onResizeRenderTargetForWindow(wind, target),
        );
      }
    }
  }

  protected injectHtmlCanvas(
    target: IHTMLCanvasRenderTarget,
    wind: Window = window,
  ): Promise<void> {
    target.container = document.getElementById(
      target.containerId,
    ) as HTMLDivElement;
    if (!target.container) {
      Log.throw(
        `[CanvasService] Unable to locate html canvas container '${target.containerId}'`,
      );
    }

    let size = deepMerge({}, target.size);
    target.ratio = size.width / size.height;
    target.stage = document.createElement('div');
    target.stage.id = target.id;
    target.stage.className = target.class;
    target.container.appendChild(target.stage);

    if (target.resize.enabled) {
      size = this.getBestSizeForWindow(wind, target.ratio);
      this.onResizeRenderTargetForWindow(wind, target);

      wind.addEventListener('resize', () =>
        this.onResizeRenderTargetForWindow(wind, target),
      );
    }
    return Promise.resolve();
  }

  protected setupDebug(): void {
    if (__DEBUG__ || __STAGING__) {
      this.stats = new Stats();
      this.stats.dom.setAttribute(DEV_OVERLAY_ATTR, '');
      document.body.appendChild(this.stats.dom);
    }
  }

  protected setupTicker(): void {
    gsap.ticker.fps(CanvasService.TARGET_FPS);

    const tickerCallback = (delta: number) => this.render(delta);
    gsap.ticker.add(tickerCallback);

    let pauseDebounce: NodeJS.Timeout;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        gsap.globalTimeline.pause();
        gsap.ticker.sleep();
        gsap.ticker.remove(tickerCallback);
      } else {
        clearTimeout(pauseDebounce);
        pauseDebounce = setTimeout(() => {
          gsap.globalTimeline.resume();
          gsap.ticker.wake();
          gsap.ticker.add(tickerCallback);
        }, 250);
      }
    });
  }

  /**
   * Canvas density for this device. Canvases are created before services
   * init, so the device profile is awaited here; it is cached after the first run.
   */
  protected async getCanvasQuality(): Promise<
    Pick<RenderPolicy, 'canvasResolution' | 'canvasAntialias'>
  > {
    if (!registry.hasService(DeviceService)) {
      return { canvasResolution: 1, canvasAntialias: false };
    }
    const device = registry.getService(DeviceService);
    await device.getProfile();
    return device.getRenderPolicy();
  }

  /** Follows device pixel ratio changes, e.g. zoom or moving between monitors. */
  protected getCurrentCanvasResolution(fallback: number): number {
    if (!registry.hasService(DeviceService)) {
      return fallback;
    }
    return registry.getService(DeviceService).getRenderPolicy().canvasResolution;
  }

  protected getBestSizeForWindow(wind: Window, ratio?: number): Size {
    let w: number = wind.innerWidth;
    let h: number = wind.innerHeight;
    if (!isNaN(ratio)) {
      if (wind.innerWidth / wind.innerHeight >= ratio) {
        w = wind.innerHeight * ratio;
        h = wind.innerHeight;
      } else {
        w = wind.innerWidth;
        h = wind.innerWidth / ratio;
      }
    }
    return { width: w, height: h };
  }

  protected onResizeRenderTargetForWindow(
    wind: Window,
    target: IDefaultCanvasRenderTarget | IHTMLCanvasRenderTarget,
  ): void {
    let size: Size;
    if (target.resize.dynamic) {
      size = this.getBestSizeForWindow(wind);
    } else {
      size = this.getBestSizeForWindow(wind, target.ratio);
      target.scale = {
        width: size.width / target.size.width,
        height: size.height / target.size.height,
      };
    }

    if (target.type === 'CanvasTarget') {
      this.applyStageOrientation(target.stage, wind);
      target.canvas.style.width = `${size.width}px`;
      target.canvas.style.height = `${size.height}px`;
      if (target.resize?.center) {
        target.canvas.style.marginLeft = `${(wind.innerWidth - size.width) / 2}px`;
      }
      if (target.resize?.middle) {
        target.canvas.style.marginTop = `${(wind.innerHeight - size.height) / 2}px`;
      }
    } else if (target.type === 'HTMLTarget') {
      target.stage.style.width = `${size.width}px`;
      target.stage.style.height = `${size.height}px`;

      if (target.resize?.center) {
        target.stage.style.marginLeft = `${(wind.innerWidth - size.width) / 2}px`;
      }
      if (target.resize?.middle) {
        target.stage.style.marginTop = `${(wind.innerHeight - size.height) / 2}px`;
      }
    }
  }

  protected onRepositionOversizedRenderTargetForWindow(
    wind: Window,
    target: IOversizedCanvasRenderTarget,
  ): void {
    this.applyStageOrientation(target.stage, wind);
    const { minimumBleed } = target.oversize;
    const addBleed = {
      x: minimumBleed - (wind.innerWidth - target.stage.width),
      y: minimumBleed - (wind.innerHeight - target.stage.height),
    };
    const scale = {
      x:
        (target.stage.width - addBleed.x) /
        (target.stage.width / target.stage.scale.x),
      y:
        (target.stage.height - addBleed.y) /
        (target.stage.height / target.stage.scale.y),
    };
    const minScale = Math.min(scale.x, scale.y);
    target.stage.scale.set(minScale, minScale);
    target.canvas.style.marginLeft = `${(wind.innerWidth - target.renderer.screen.width) / 2}px`;
    target.canvas.style.marginTop = `${(wind.innerHeight - target.renderer.screen.height) / 2}px`;
  }

  protected onResizeFullscreenRenderTargetForWindow(
    wind: Window,
    target: IFullscreenCanvasRenderTarget,
  ): void {
    const size: Size = {
      width: wind.innerWidth,
      height: wind.innerHeight,
    };
    target.renderer.resize(
      size.width,
      size.height,
      this.getCurrentCanvasResolution(target.renderer.resolution),
    );
    target.canvas.style.width = `${size.width}px`;
    target.canvas.style.height = `${size.height}px`;
    target.canvas.style.marginLeft = '0px';
    target.canvas.style.marginTop = '0px';
    this.applyStageOrientation(target.stage, wind);

    const landscape = size.width > size.height;
    const areaWidth = landscape ? target.size.width : target.size.height;
    const areaHeight = landscape ? target.size.height : target.size.width;
    target.stage.scale.set(1);
    target.stage.position.set(
      (size.width - areaWidth) / 2,
      (size.height - areaHeight) / 2,
    );
    // this.drawDesignFrame(target.stage, areaWidth, areaHeight);
    reapplyOrientation(target.stage);

    target.resizeListeners?.forEach((listener) => listener(size));
  }

  /**
   * Push landscape or portrait onto the stage when the window aspect changes.
   * Containers that never read landscape or portrait keep their transform.
   */
  private applyStageOrientation(stage: Container, wind: Window): void {
    const orientation =
      wind.innerWidth > wind.innerHeight
        ? Orientation.LANDSCAPE
        : Orientation.PORTRAIT;
    if (stage.orientation !== orientation) {
      stage.orientation = orientation;
    }
  }

  private createRenderTarget(
    mode: 'default' | 'oversized' | 'fullscreen',
    canvasProps?: { mode?: 'default' | 'oversized' | 'fullscreen' },
  ): ICanvasRenderTarget {
    if (mode === 'oversized') {
      const props = deepMerge(
        {},
        defaultOversizedCanvasProps,
        canvasProps,
      ) as IOversizedCanvasProps;
      return {
        ...this.createSharedRenderTarget(props),
        mode: 'oversized',
        oversize: {
          enabled: props.oversize.enabled,
          minimumBleed: props.oversize.minimumBleed,
          bounds: {
            width: props.oversize.bounds.width,
            height: props.oversize.bounds.height,
          },
        },
      };
    }

    if (mode === 'fullscreen') {
      const props = deepMerge(
        {},
        defaultFullscreenCanvasProps,
        canvasProps,
      ) as IFullscreenCanvasProps;
      return {
        ...this.createSharedRenderTarget(props),
        mode: 'fullscreen',
        resizeListeners: [],
        windowResizeHandler: null,
      };
    }

    const props = deepMerge(
      {},
      defaultCanvasProps,
      canvasProps,
    ) as IDefaultCanvasProps;
    return {
      ...this.createSharedRenderTarget(props),
      mode: 'default',
      resize: {
        enabled: props.resize?.enabled,
        dynamic: props.resize?.dynamic,
        center: props.resize?.center,
        middle: props.resize?.middle,
      },
    };
  }

  private createSharedRenderTarget(
    props: ICanvasPropsBase,
  ): ICanvasRenderTargetBase {
    return {
      type: 'CanvasTarget',
      headless: props.headless,
      id: props.id,
      class: props.class,
      containerId: props.containerId,
      container: null,
      canvas: null,
      canvasColor: props.canvasColor,
      canvasAlpha: props.canvasAlpha,
      size: props.size,
      scale: { width: 1, height: 1 },
      ratio: 1,
      renderer: null,
      stage: null,
    };
  }
}
