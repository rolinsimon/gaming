import "@babylonjs/core/Helpers/sceneHelpers";
import "@babylonjs/core/Rendering/edgesRenderer";
import "@babylonjs/core/Materials/Node/Blocks/index";
import "@babylonjs/core/Particles/Node/Blocks/index";
import "@babylonjs/loaders/glTF";

import { Engine } from "@babylonjs/core/Engines/engine";
import { Logger } from "@babylonjs/core/Misc/logger";
import { DracoDecoder } from "@babylonjs/core/Meshes/Compression/dracoDecoder";
import { Observable } from "@babylonjs/core/Misc/observable";

import { AssetService } from "@kumu/services/assets/asset-service";
import {
  DeviceProfile,
  DeviceService,
} from "@kumu/services/device/device-service";
import { registry } from "@kumu/registry/registry";

import { AlohaContainer } from "@kumu/core-enums";
import { Log } from "@kumu/utils";
import { CameraCreator } from "./camera-creator";
import { MorphTargetManager } from "@babylonjs/core/Morph/morphTargetManager";

export interface EngineWindowAspectChangeParams {
  width: number;
  height: number;
  isLandscape: boolean;
}

export class EngineCreator {
  static engine: Engine;
  static canvas: HTMLCanvasElement;
  static deviceProfile: DeviceProfile;

  static width: number;
  static height: number;
  static isLandscape: boolean = false;

  static onEngineWindowAspectChangeObservable = new Observable();

  static create = async (): Promise<Engine> => {
    Logger.LogLevels = Logger.NoneLogLevel;

    const container = document.getElementById(AlohaContainer.aloha3D);
    if (!container) {
      Log.throw(
        `[EngineCreator] Missing 3D container '${AlohaContainer.aloha3D}'`,
      );
    }

    if (__DEBUG__ && container.classList.contains("pointer-events-none")) {
      container.classList.remove("pointer-events-none");
    }

    const canvas = document.createElement("canvas");
    canvas.id = "d3-canvas";
    canvas.style.position = "fixed";
    canvas.style.top = "0";
    canvas.style.left = "0";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.margin = "0";
    canvas.style.padding = "0";
    canvas.style.overflow = "hidden";
    canvas.style.outline = "none";

    container.appendChild(canvas);

    const assetService = registry.getService(AssetService);
    DracoDecoder.DefaultConfiguration.wasmUrl = assetService.cgiSrc(
      "draco_wasm_wrapper_gltf.js",
    );
    DracoDecoder.DefaultConfiguration.wasmBinaryUrl = assetService.cgiSrc(
      "draco_decoder_gltf.wasm",
    );

    // Shape keys fix for Samsung S9
    MorphTargetManager.EnableTextureStorage = false;

    // no canvas MSAA: the scene draws through post-processes, never straight to the canvas.
    // Anti-aliasing is chosen in applyQuality (ANTI_ALIAS: fxaa | msaa | off).
    const engine = new Engine(canvas, false, {
      antialias: false,
      preserveDrawingBuffer: false,
      stencil: false,
    });
    engine.enableOfflineSupport = false;

    EngineCreator.engine = engine;
    EngineCreator.canvas = canvas;

    const { isLandscape } = EngineCreator.gerEngineDimentions();
    EngineCreator.isLandscape = isLandscape;

    // #1 ?? isMobile Detection
    const deviceService = registry.getService(DeviceService) as DeviceService;
    const deviceProfile = await deviceService.getDeviceProfile();

    EngineCreator.deviceProfile = deviceProfile;

    // console.log("profile", deviceProfile);

    // const deviceInfo = deviceService.getDeviceInfo();
    // const resolutionScale = isMobile ? deviceInfo.isIOS() ? 0.5 : 1.25 : 1;
    // engine.setHardwareScalingLevel(profile.resolutionScale);

    // // #2
    // const ppp = new BABYLON.PassPostProcess("pass", 1, camera)
    // ppp.samples = engine.getCaps().maxMSAASamples

    // // #3
    // const pipeline = new BABYLON.DefaultRenderingPipeline("defaultPipeline", true, scene, [camera])
    // pipeline.samples = 8
    // pipeline.fxaaEnabled = true
    // pipeline.imageProcessingEnabled = false

    window.addEventListener("resize", () => {
      EngineCreator.resize();
    });

    window.addEventListener("orientationchange", () => {
      setTimeout(() => {
        EngineCreator.resize();
      }, 100);
    });

    return engine;
  };

  static resize(): void {
    EngineCreator.engine?.resize();

    const params = EngineCreator.gerEngineDimentions();
    const { isLandscape } = params;

    if (isLandscape !== EngineCreator.isLandscape) {
      EngineCreator.isLandscape = isLandscape;
      EngineCreator.onEngineWindowAspectChangeObservable.notifyObservers(
        params,
      );
    }

    // Add resize here
    CameraCreator.resize();
    // EnvCreator.resize();
  }

  static gerEngineDimentions(): EngineWindowAspectChangeParams {
    const width = EngineCreator.engine.getRenderWidth();
    const height = EngineCreator.engine.getRenderHeight();

    const isLandscape = width / height >= 1.2;

    EngineCreator.width = width;
    EngineCreator.height = height;

    return { width, height, isLandscape };
  }
}
