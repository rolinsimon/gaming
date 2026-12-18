import { Howl, HowlOptions } from 'howler';
import { Assets, AssetsBundle, AssetsManifest, UnresolvedAsset } from 'pixi.js';

import { registry } from '@kumu/registry/registry';
import { AudioService } from '@kumu/services/audio/audio-service';
import { EventsService } from '@kumu/services/events/events-service';
import {
  AssetLoaderEvent,
  OutgoingVendorEvent,
} from '@kumu/services/services-enums';
import { IManualLoadBundle } from '@kumu/services/services-interfaces';
import { limitToRange, Log } from '@kumu/utils';

/**
 * Classe to load all the different assets
 */
export class AssetLoader {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  /** Pixi Manisfest to load */
  private pixiManifest: AssetsManifest;
  /** Pixi bundle to add in manisfest */
  private pixiBundles: AssetsBundle[];
  /** Manual Bundle to load */
  private manualLoadBundles: IManualLoadBundle[];
  /** Array of all the bundle IDS to load */
  private bundleIds: string[];
  /** Array of json fonts Bundle */
  private jsonFontsBundle: { name: string; src: string }[];
  /** Array of audio Bundle */
  private howlBundle: Howl[];
  /** Amount of audio to load */
  private howlLoaded: number;
  /** Amount of bundles total to load */
  protected bundlesTotal: number;
  /** Amount of bundles left to load */
  protected bundlesLeft: number;
  /** if load is completed */
  protected loadCompleted: boolean;

  constructor() {
    this.eventsService = registry.getService(EventsService);
    this.pixiBundles = [];
    this.howlBundle = [];
    this.jsonFontsBundle = [];
    this.manualLoadBundles = [];
    this.bundleIds = [];
    this.howlLoaded = 0;
    this.bundlesLeft = 0;
    this.loadCompleted = false;
  }

  /**
   * Register graphic PIXI assets
   * @param bundleId - Id of the bundle
   * @param assets - array of assets to load
   */
  public registerPixiAssets(
    bundleId: string,
    ...assets: UnresolvedAsset[]
  ): void {
    if (this.pixiManifest) {
      Log.throw(
        `[AssetLoader] register all assets into manifest before initial load`,
      );
    }
    let pixiBundle = this.pixiBundles.find(
      (bundle: AssetsBundle) => bundle.name === bundleId,
    );
    if (!pixiBundle) {
      pixiBundle = { name: bundleId, assets: [] };
      this.pixiBundles.push(pixiBundle);
    }
    pixiBundle.assets = (pixiBundle.assets as UnresolvedAsset[]).concat(
      ...assets,
    );
  }

  public registerJsonFonts(...fonts: { name: string; src: string }[]): void {
    const fontsBundle = this.getManualLoadBundle('json-fonts');
    this.jsonFontsBundle.push(...fonts);
    if (!fontsBundle) {
      this.registerManualLoadBundle('json-fonts', this.jsonFontsBundle.length);
      this.bundleIds.push('json-fonts');
    }

    let loaded = 0;
    void Promise.all(
      fonts.map(async (font) => {
        const response = await fetch(font.src);
        await response.json();
        // TODO - do something with the font data
        const percent = ++loaded / this.jsonFontsBundle.length;
        this.updateBundleProgress('json-fonts', percent);
      }),
    );
  }

  /**
   * Register audio assets
   * @param options - Options for the audio Howl
   */
  public registerAudioSprites(...options: HowlOptions[]): void {
    const audio = registry.getService(AudioService);

    const audioBundle = this.getManualLoadBundle('audio');
    if (!audioBundle) {
      this.registerManualLoadBundle('audio', this.howlBundle.length);
    }

    options.forEach((opts: HowlOptions) => {
      const fullOptions: HowlOptions = {
        ...opts,
        // Preload audio to avoid playback delays
        preload: true,
        onloaderror: (id: number, error: unknown) => {
          const err = error as Error;
          const errorMessage = err?.message || String(error) || 'Unknown error';
          const errorCode = err?.name || 'Unknown';
          Log.w(
            `[AssetLoader] Audio load error '${id || 'null'}': ${errorCode}|${errorMessage}. Waiting for unlock...`,
          );
        },
        onplayerror: function (id: number, error: unknown) {
          const err = error as Error;
          const errorMessage = err?.message || String(error) || 'Unknown error';
          Log.w(
            `[AssetLoader] Audio play error '${id || 'null'}': ${errorMessage}. Waiting for unlock...`,
          );
          // Wait for unlock event and retry (iOS pattern)
          // eslint-disable-next-line @typescript-eslint/no-this-alias
          const self = this;
          self.once('unlock', function () {
            Log.i('[AssetLoader] Audio unlocked, retrying playback');
            self.play();
          });
        },
      };

      const audioSprite = new Howl(fullOptions);
      this.howlBundle.push(audioSprite);

      audioSprite.on('load', () => {
        Log.i(
          '[AssetLoader] Audio loaded, duration:',
          audioSprite.duration(),
          'state:',
          audioSprite.state(),
        );
        this.howlLoaded++;
        const percent = this.howlLoaded / this.howlBundle.length;
        audio.addAudioSprite(audioSprite);
        this.updateBundleProgress('audio', percent);
      });
    });
  }

  /**
   * Register manually other assets
   * @param bundleId - Id of the bundle
   * @param totalSteps - Total steps of loading
   */
  public registerManualLoadBundle(bundleId: string, totalSteps: number): void {
    this.manualLoadBundles.push({
      name: bundleId,
      progress: 0,
      totalSteps: totalSteps,
      complete: false,
    });
    this.bundleIds.push(bundleId);
  }

  /**
   *
   * @param bundleId - Id of the bundle
   * @returns IManualLoadBundle
   */
  public getManualLoadBundle(bundleId: string): IManualLoadBundle | undefined {
    return this.manualLoadBundles.find((bundle) => bundle.name === bundleId);
  }

  /**
   * update given bundle progress
   * @param bundleId - Id of the bundle
   * @param progress - New progress of the bundle
   */
  public updateBundleProgress(bundleId: string, progress: number): void {
    if (__DEBUG__) {
      Log.loading(
        `[LOADING] Update of <${bundleId}> to ${progress.toFixed(2)} `,
      );
    }
    let bundle: IManualLoadBundle | AssetsBundle;
    bundle = this.getManualLoadBundle(bundleId);
    if (bundle) {
      bundle.progress = progress;
    } else {
      bundle = this.pixiBundles.find((bundle) => bundle.name === bundleId);
    }

    if (bundle) {
      this.eventsService.router.emit(
        AssetLoaderEvent.onBundleProgress,
        bundleId,
        progress,
      );

      const segmentsPerc: number = 100 / this.bundlesTotal;
      const previousPerc: number =
        segmentsPerc * (this.bundlesTotal - this.bundlesLeft);
      const thisSegment: number = segmentsPerc * progress;
      let percentage: number = previousPerc + thisSegment;
      if (__DEBUG__) {
        Log.loading(`[LOADING] Current progress ${percentage}%`);
      }
      if (percentage > 100) {
        Log.w('[AssetLoader] updateBundleProgress above 100%', percentage);
        percentage = 100;
      }

      this.eventsService.router.emit(
        AssetLoaderEvent.onLoadProgress,
        percentage,
      );
      this.eventsService.router.emit(OutgoingVendorEvent.onPreloaderProgress, {
        progress: percentage,
      });

      if (this.manualLoadBundles.find((bundle) => bundle.name === bundleId)) {
        if ((bundle as IManualLoadBundle).progress >= 1) {
          this.handleBundleComplete(bundleId);
        }
      }
    }
  }

  /**
   *
   * @param bundleIds - Array of ids of bundle
   */
  public async loadBundles(...bundleIds: string[]): Promise<void> {
    if (!this.pixiManifest) {
      await this.signPixiManifest();
    }
    const loadFuncs: Promise<void>[] = [];
    for (const id of bundleIds) {
      if (this.bundleIds.includes(id)) {
        if (this.pixiBundles.find((bundle) => bundle.name === id)) {
          loadFuncs.push(this.loadPixiBundle(id));
        }
      }
    }
    this.bundlesTotal = bundleIds.length;
    this.bundlesLeft = bundleIds.length;
    this.eventsService.router.emit(AssetLoaderEvent.onLoadStart, bundleIds);
    this.eventsService.router.emit(OutgoingVendorEvent.onPreloaderProgress, {
      progress: 0,
    });
    await Promise.all(loadFuncs);
  }

  /**
   * @returns Get array of string with unloaded bundle
   */
  public get unloadedBundleIds(): string[] {
    return this.bundleIds;
  }

  /**
   * Loading PIXI bundle
   * @param bundleId - Id of the bundle
   */
  protected async loadPixiBundle(bundleId: string): Promise<void> {
    await Assets.loadBundle(bundleId, (progress: number) =>
      this.updateBundleProgress(bundleId, progress),
    );
    this.handleBundleComplete(bundleId);
  }

  /**
   * Add Pixi bundle into the manisfest
   */
  public async signPixiManifest(): Promise<void> {
    const loadingBundleIds = this.pixiBundles.map((bundle) => bundle.name);
    this.bundleIds.push(...loadingBundleIds);
    this.pixiManifest = { bundles: this.pixiBundles };
    await Assets.init({ manifest: this.pixiManifest });
  }

  /**
   * Action when a bundle finishes loading
   * @param bundleId - Id of the bundle
   */
  protected handleBundleComplete(bundleId: string): void {
    this.bundleIds = this.bundleIds.filter((id) => id !== bundleId);
    this.eventsService.router.emit(AssetLoaderEvent.onBundleComplete, bundleId);
    this.bundlesLeft = limitToRange(0, this.bundlesTotal, this.bundlesLeft - 1);
    this.checkAllBundlesComplete();
  }

  /**
   * Lauch event when all bundle are finished loading
   */
  protected checkAllBundlesComplete(): void {
    if (this.bundleIds.length === 0 && this.loadCompleted === false) {
      this.loadCompleted = true;
      this.eventsService.router.emit(AssetLoaderEvent.onLoadComplete);
    }
  }
}
