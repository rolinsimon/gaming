import '@esotericsoftware/spine-pixi-v8';
import {
  AtlasAttachmentLoader,
  SkeletonBinary,
  SkeletonJson,
  Spine,
  type SkeletonData,
  type TextureAtlas,
} from '@esotericsoftware/spine-pixi-v8';
import {
  Assets,
  Cache,
  Sprite,
  Spritesheet,
  Texture,
  UnresolvedAsset,
} from 'pixi.js';

import { registry } from '@kumu/registry/registry';
import { AssetLoader } from '@kumu/services/assets/asset-loader';
import { BaseService } from '@kumu/services/base-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { DeviceService } from '@kumu/services/device/device-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
  assetServiceProps,
  GameSettingCookiesName,
  svgSheet,
} from '@kumu/services/services-enums';
import { IAssetServiceProps } from '@kumu/services/services-interfaces';
import { deepMerge, Log } from '@kumu/utils';

/**
 * Service {@link BaseService} managing assets.
 * Like images, svgs, graphic sheets, spine, translations, audio files, fonts, ccs style
 */
export class AssetService extends BaseService {
  /** Properties for the Assest Service */
  protected properties: IAssetServiceProps;
  /** AssetLoader {@link AssetLoader}*/
  protected assetLoader: AssetLoader;
  /** Cache bust */
  protected cacheBuster: number;
  /** Default font by language for Pixi */
  protected fontByLanguage: Record<string, string>;

  constructor(assetProps?: Partial<IAssetServiceProps>) {
    super();
    this.properties = deepMerge({}, assetServiceProps, assetProps);

    if (__DEBUG__ || __STAGING__) {
      // dev/staging (no cache - always fresh)
      this.cacheBuster = Date.now();
    } else {
      // prod (30d cache)
      this.cacheBuster = Math.floor(Date.now() / (1000 * 60 * 60 * 24 * 30));
    }
  }

  public async init(): Promise<void> {
    const device = registry.getService(DeviceService);
    this.assetLoader = new AssetLoader();
    const gameSettingsService = registry.getService(GameSettingsService);
    const graphicQuality = gameSettingsService.getSetting(
      GameSettingCookiesName.graphicQuality,
    );

    const profile = await device.getAnimationProfile();
    if (graphicQuality !== null) {
      this.properties.assetScale = graphicQuality;
    } else {
      this.properties.assetScale = profile.textureAtlasScale;
      gameSettingsService.recordSetting(
        GameSettingCookiesName.graphicQuality,
        this.properties.assetScale,
      );
    }

    this.properties.videoScale =
      device.getDeviceInfo().getPlatform() === 'desktop'
        ? 'hd'
        : profile.tier === 'high'
          ? 'md'
          : 'sd';
  }

  /**
   * Get assetLoader
   * @returns the instance of assetloader
   */
  public get loader(): AssetLoader {
    return this.assetLoader;
  }

  /**
   * Check if a resource is in the cache
   * @param cacheKey - The key of the resource to check
   * @returns True if the resource is in the cache, false otherwise
   */
  public hasResource(cacheKey: string): boolean {
    return Cache.has(cacheKey);
  }

  /**
   * Get PIXI ressources
   * @param name - Name of the desired ressource
   * @returns The PIXI ressource found with the name
   */
  public getResource<T>(name: string): T {
    return Assets.get<T>(name);
  }

  /**
   * Get texture from Atlas, searching every sheet of a multipacked atlas
   * @param frameName - The name of the desired texture
   * @param atlas - The name atlas to get the texture from
   * @returns The texture from the atlas
   */
  public getTextureFromAtlas(frameName: string, atlas: string): Texture {
    const sheets = this.getAtlasSheets(atlas);
    const texture = sheets
      .map((sheet) => sheet.textures[frameName])
      .find(Boolean);
    if (!texture) {
      Log.throw(
        `[AssetService] Failed @ 'getTextureFromAtlas'
        Atlas '${atlas}':${sheets.length > 0}
        Texture '${frameName}':false`,
      );
    }
    return texture;
  }

  /**
   * Get animation frames from Atlas. Frames of a multipacked atlas can be
   * spread over its sheets, so each is resolved across all of them.
   * @param name - The name of the animation in the atlas
   * @param atlas - The name atlas to get the animation from
   * @returns The animation textures, or undefined if the atlas has none by that name
   */
  public getAnimationFromAtlas(
    name: string,
    atlas: string,
  ): Texture[] | undefined {
    const frameNames = this.getAtlasSheets(atlas)
      .map((sheet) => sheet.data.animations?.[name])
      .find(Boolean);
    return frameNames?.map((frameName) =>
      this.getTextureFromAtlas(frameName, atlas),
    );
  }

  /**
   * Get texture from Atlas and tranform it for a display directly in HTML
   * @param frameName - The name of the desired texture
   * @param atlas - The name atlas to get the texture from
   * @returns The texture from the atlas in string format
   */
  public getHtmlSrcFromAtlas(frameName: string, atlas?: string): string {
    const sprite = this.createSprite(frameName, atlas);
    /*Warning: https://developer.mozilla.org/en-US/docs/Web/API/HTMLCanvasElement/toDataURL
     toDataURL() encodes the whole image in an in-memory string.
     For larger images, this can have performance implications,
     and may even overflow browsers' URL length limit when assigned to HTMLImageElement.src.
     You should generally prefer toBlob() instead, in combination with URL.createObjectURL().
    */

    const canvasService = registry.getService(CanvasService);
    return canvasService.getCanvasRenderer().extract.canvas(sprite).toDataURL();
  }

  /**
   * Create sprite from name and atlas name
   * @param name - The name of the desired texture
   * @param atlas - The name atlas to get the texture from
   * @returns Sprite found in atlas
   */
  public createSprite(name: string, atlas?: string): Sprite {
    if (atlas) {
      return this.createSpriteFromAtlas(name, atlas);
    }
    return this.createSpriteFromTexture(name);
  }

  /**
   * Build a Spine instance from loaded skeleton and atlas aliases.
   * Parsed skeleton data is cached, so later calls share it.
   *
   * @param skeleton - Alias of the skeleton JSON or binary
   * @param atlas - Alias of the texture atlas
   * @returns Spine display object
   */
  public createSpine(skeleton: string, atlas: string): Spine {
    const cacheKey = `${skeleton}-${atlas}-1`;
    if (Cache.has(cacheKey)) {
      return new Spine({
        skeletonData: Cache.get<SkeletonData>(cacheKey),
      });
    }

    const skeletonAsset = Assets.get<Uint8Array | object>(skeleton);
    const atlasAsset = Assets.get<TextureAtlas>(atlas);
    const attachmentLoader = new AtlasAttachmentLoader(atlasAsset);
    const skeletonData =
      skeletonAsset instanceof Uint8Array
        ? new SkeletonBinary(attachmentLoader).readSkeletonData(skeletonAsset)
        : new SkeletonJson(attachmentLoader).readSkeletonData(skeletonAsset);

    Cache.set(cacheKey, skeletonData);
    return new Spine({ skeletonData });
  }

  /**
   * Get current quality scale
   * @returns
   */
  public assetScale(): string {
    return this.properties.assetScale;
  }

  /**
   * Get the complete path of atlas
   * @param filename - Name of the atlas
   * @returns The complete path in string of the atlas
   */
  public atlasSrc(filename: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.atlasPath}/` +
      `${filename}-${this.assetScale()}-1.json` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /**
   * Path of a built Spine file under assets/spine.
   * @param filename - Path relative to the spine directory, including extension
   */
  public spineSrc(filename: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.spinePath}/` +
      `${filename}` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /**
   * Get the complete path of an image
   * @param filename - Name of the file
   * @param suffix - Extension type of the file
   * @returns The complete path in string of the image
   */
  public imageSrc(filename: string, suffix: string = 'png'): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.imagePath}/` +
      `${filename}.${suffix}` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  public pixiImageSrc(filename: string): UnresolvedAsset {
    return {
      name: filename,
      alias: filename,
      src: this.imageSrc(filename, 'png'),
    };
  }

  /**
   * Get the complete path of an image
   * @param filename - Name of the file
   * @param suffix - Extension type of the file
   * @returns The complete path in string of the image
   */
  public imageHtmlSrc(filename: string, suffix: string = 'png'): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.imagePath}/` +
      `${this.properties.imageHtmlPath}/` +
      `${filename}.${suffix}` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /**
   * Get the complete path of an svg from a sheet
   * @param filename - Name of the file
   * @param sheet - Name of the sheet
   * @returns The complete path in string of the svg
   */
  public svgFromSheet(sheet: svgSheet, filename: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.imagePath}/` +
      `${sheet}` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}` +
      `#${filename}`
    );
  }

  /**
   * Get the complete path of an font
   * @param filename - Name of the file
   * @param suffix - Extension type of the file
   * @returns The complete path in string of the font
   */
  public fontSrc(filename: string, suffix: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.fontPath}/` +
      `${filename}.${suffix}` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /**
   * Get the complete path of an css style file
   * @param filename - Name of the file
   * @returns The complete path of the css style file
   */
  public styleSrc(filename: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.stylePath}/` +
      `${filename}.css` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /**
   * Get the complete path of an json for translation
   * @param langRegion - Name of the file
   * @returns The complete path of the json file
   */
  public i18nSrc(langRegion: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.i18nPath}/` +
      `${langRegion}/` +
      `${langRegion}.json` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /**
   * Get the complete path of an cgi file
   * @param filename - Name of the file
   * @returns The complete path of the cgi file
   */
  public cgiSrc(filename: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.cgiPath}/` +
      `${filename}` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /**
   * Get the complete path of an audio file
   * @param filename - Name of the file
   * @returns The complete path of the audio file
   */
  public audioSrc(filename: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.audioPath}/` +
      `${filename}.mp3` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /**
   * Path of a built video under assets/video, with the current asset scale.
   * @param filename - Source name without scale suffix or extension
   */
  public videoSrc(filename: string): string {
    return (
      `${this.properties.assetPath}/` +
      `${this.properties.videoPath}/` +
      `${filename}-${this.videoScale()}.mp4` +
      `?v=${__FULL_VERSION__}-${this.cacheBuster}`
    );
  }

  /** Desktop hd; high-tier mobile md; mid/low mobile sd. */
  public videoScale(): string {
    return this.properties.videoScale;
  }

  /**
   * Inline `<video>` for `videoSrc(name)`, not attached to the document.
   * iOS Safari ignores `preload` and only buffers once `play()` is called,
   * so callers must call `play()` inside the user gesture rather than
   * waiting for it to load.
   * @param name - Source name without scale suffix or extension
   */
  public createVideo(name: string): HTMLVideoElement {
    const video = document.createElement('video');
    video.preload = 'auto';
    video.playsInline = true;
    video.setAttribute('playsinline', '');
    video.setAttribute('webkit-playsinline', '');
    video.src = this.videoSrc(name);
    return video;
  }

  /**
   * Get sprite from texture name
   * @param name - Name of the texture
   * @returns  Sprite
   */
  public createSpriteFromTexture(name: string): Sprite {
    const texture: Texture = this.getResource(name);
    let sprite: Sprite;
    if (texture) {
      sprite = new Sprite({ label: name, texture });
    }
    return sprite;
  }

  /**
   * The loaded sheet for an atlas plus the sheets Pixi loaded from its
   * `related_multi_packs`.
   * @param atlas - Name of the atlas
   * @returns All sheets of the atlas, empty when it is not loaded
   */
  protected getAtlasSheets(atlas: string): Spritesheet[] {
    const resource = this.getResource<Spritesheet>(atlas);
    if (!resource) {
      return [];
    }
    return [resource, ...(resource.linkedSheets ?? [])];
  }

  /**
   * Get sprite from texture name and atlases
   * @param frameName - Name of the texture
   * @param atlas - Name of the atlas
   * @returns  Sprite
   */
  protected createSpriteFromAtlas(frameName: string, atlas: string): Sprite {
    const texture: Texture = this.getTextureFromAtlas(frameName, atlas);
    let sprite: Sprite;
    if (texture) {
      sprite = new Sprite(texture);
    }
    return sprite;
  }

  public registerFontByLanguage(fontByLanguage: Record<string, string>) {
    this.fontByLanguage = fontByLanguage;
  }

  public getFontByLanguage(): Record<string, string> | undefined {
    return this.fontByLanguage;
  }
}
