import gsap from 'gsap';
import { Howler } from 'howler';

import { BaseSetup } from '@kumu/setup/base-setup';
import { registerKumuClasses } from '@kumu/setup/register-kumu-classes';
// import { ParticleService } from '@kumu/services/particle/particle-service';
import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import { AudioTrackComponent } from '@kumu/components/audio-track/audio-track-component';
import { DebugToolComponent } from '@kumu/components/debug-tool/debug-tool-component';
import { HtmlMenuContainerComponent } from '@kumu/components/html/menu/html-menu-container-component';
import { HtmlOverlayComponent } from '@kumu/components/html/overlay/html-overlay-component';
import { HtmlPopupContainerComponent } from '@kumu/components/html/popup/html-popup-container-component';
import { UIComponent } from '@kumu/components/html/ui/ui-component';
import { PreloaderComponent } from '@kumu/components/preloader/preloader-component';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { AlohaCanvas, AlohaContainer, GameProvider } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { AudioService } from '@kumu/services/audio/audio-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { CommsService } from '@kumu/services/comms/comms-service';
import { DefaultRequestParser } from '@kumu/services/comms/parser/request/default-request-parser';
import { ScenarioWagerRequestParser } from '@kumu/services/comms/parser/request/scenario-wager-request-parser';
import { ScenarioResponseParser } from '@kumu/services/comms/parser/response/aloha/scenario-response-parser';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { KumuInitResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-init-response-data-schema';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { MathAnalysisService } from '@kumu/services/debug-tool/math-analysis/math-analysis-service';
import { DeviceService } from '@kumu/services/device/device-service';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { JuridictionService } from '@kumu/services/juridiction/juridiction-service';
import { LayerService } from '@kumu/services/layer/layer-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { CommsEvent } from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';

let initDevTools: (opts: any) => Promise<void>;
if (__DEBUG__) {
  import('@pixi/devtools').then(({ initDevtools }) => {
    initDevTools = initDevtools;
  });
}

interface CoreSetupOptions {
  autoConnect?: boolean;
  headlessGameCanvas?: boolean;
  gameCanvasProps?: {
    size: { width: number; height: number };
    headless: boolean;
    transparent: boolean;
  }
}

/**
 * Contains all the common/core set up tasks
 */
export class CoreSetup extends BaseSetup<CoreSetupOptions> {
  public registerClasses(): void {
    registerKumuClasses();
  }

  public async registerServices(): Promise<void> {
    registry.addService(new DeviceService());
    registry.addService(new GameSettingsService());
    registry.addService(new LocalisationService());
    registry.addService(new AudioService());
    registry.addService(new AssetService());
    registry.addService(new CommsService());
    registry.addService(new LayerService());
    registry.addService(new StateService());
    // registry.addService(new ParticleService());
    registry.addService(new i18nService());
    registry.addService(new JuridictionService());

    if (__DEBUG__ || __STAGING__) {
      registry.addService(new DebugToolService());
      registry.addService(new MathAnalysisService());
    }

    const canvasService = registry.addService(new CanvasService());

    this.addContainers(canvasService);
    await this.addCanvases(canvasService);
  }

  public registerComms(): void {
    if (__PROVIDER__ !== GameProvider.hacksaw) {
      const comms = registry.getService(CommsService);
      comms.addRequestParsers(new DefaultRequestParser());
      if (__DEBUG__ || __STAGING__) {
        comms.addRequestParsers(new ScenarioWagerRequestParser());
        comms.addResponseParsers(new ScenarioResponseParser());
      }
    }
  }

  public registerComponents(): void {
    registry.addComponent(new HtmlOverlayComponent());
    registry.addComponent(new PreloaderComponent());
    registry.addComponent(new ReelsComponent(), 'main');
    registry.addComponent(new UIComponent(), 'main');
    registry.addComponent(new HtmlPopupContainerComponent(), 'main');
    registry.addComponent(new HtmlMenuContainerComponent(), 'main');
    registry.addComponent(new DefaultAnimationAdapter(), 'main');
    registry.addComponent(new AudioTrackComponent(), 'main');
    if (__DEBUG__ || __STAGING__) {
      registry.addComponent(new DebugToolComponent(), 'main');
    }
  }

  public registerAssets(): void {
    // ..
  }

  public async registerAudio(): Promise<void> {
    Howler.autoUnlock = true;
    Howler.html5PoolSize = 20;
  }

  public registerStates(): void {
    // ..
  }

  public registerDebug(): void {
    if (__DEBUG__ || __STAGING__) {
      const debugTool = registry.getService(DebugToolService);
      if (debugTool) {
        debugTool.registerDebugAction('Wager Spin', {
          action: KumuAction.wager,
        });

        if (__DEBUG__) {
          (window as any).debugStage = async (stageId: string) => {
            const canvasService = registry.getService(CanvasService);
            const stage = canvasService.getStage(stageId);
            const renderer = canvasService.getCanvasRenderer(stageId);
            (globalThis as any).__PIXI_RENDERER__ = renderer;
            (globalThis as any).__PIXI_STAGE__ = stage;

            await initDevTools({ stage, renderer });
          };
          (window as any).debugStage(AlohaCanvas.canvasGame);
          // (window as any).debugStage(AlohaCanvas.canvasUI);
        }
      }

      // (window as any).debugStage('belt-stage'); // eslint-disable-line
      // (window as any).debugStage(AlohaCanvas.canvasUI); // eslint-disable-line

      (window as any).registry = registry;

      (window as any).states = registry.getService(StateService);
      (window as any).comms = registry.getService(CommsService);
      (window as any).assets = registry.getService(AssetService);

      (window as any).gsap = gsap;
    }
  }

  /**
   * Default connect action for init with backend
   */
  public async connect(): Promise<void> {
    if (this.options?.autoConnect) {
      const comms = registry.getService(CommsService);
      const res = (await comms.sendRequest({
        kumu: { action: KumuAction.init },
      })) as KumuInitResponseDataSchema;
      registry
        .getService(EventsService)
        .router.emit(CommsEvent.onInitDataIn, { initData: res.initData });
    }
  }

  /**
   * Called on every setup class once default 'preload'
   * bundle is complete. By default, CoreSetup will
   * trigger a load sequence for all remaining bundles.
   *
   * Override if you want to load some bundles later on
   */
  public async preloadComplete(): Promise<void> {
    const assetService = registry.getService(AssetService);
    if (assetService.loader.unloadedBundleIds.length) {
      await assetService.loader.loadBundles(
        ...assetService.loader.unloadedBundleIds,
      );
    }
  }

  protected addContainers(canvasService: CanvasService): void {
    canvasService.addContainer(
      AlohaContainer.aloha3D,
      'fixed top-0 left-0 w-full h-full pointer-events-none no-scrollbar m-0 p-0',
    );
    canvasService.addContainer(
      AlohaContainer.aloha2D,
      'fixed top-0 left-0 w-full h-full pointer-events-none no-scrollbar m-0 p-0',
    );
    canvasService.addContainer(
      AlohaContainer.alohaHTML,
      'fixed top-0 left-0 w-full h-full pointer-events-none no-scrollbar m-0 p-0',
    );
  }

  protected async addCanvases(canvasService: CanvasService): Promise<void> {
    canvasService.addHtmlCanvas({
      id: AlohaCanvas.canvasHtml,
      class: 'w-full h-full',
    });
    const transparent = this.options?.gameCanvasProps?.transparent ?? true;
    const headless = this.options?.gameCanvasProps?.headless ?? false;
    const size = this.options?.gameCanvasProps?.size ?? { width: 1920, height: 1080 };
    await canvasService.addCanvas({
      mode: 'fullscreen',
      id: AlohaCanvas.canvasGame,
      transparent,
      headless,
      size,
    });
  }
}
