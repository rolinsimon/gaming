import type { Material } from "@babylonjs/core/Materials/material";
import type { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";

import { BaseComponent } from "@kumu/components/base-component";
import { ReelsComponent } from "@kumu/components/reels/reels-component";
import { registry } from "@kumu/registry/registry";
import { AssetService } from "@kumu/services/assets/asset-service";
import { CanvasService } from "@kumu/services/canvas/canvas-service";
import { Log } from "@kumu/utils";

import { BABYLON_BUNDLE_ID } from "./babylon-types";
import { AnimationCreator } from "./creators/animation-creator";
import { CameraCreator } from "./creators/camera-creator";
import { CanvasCreator } from "./creators/canvas-creator";
import { EngineCreator } from "./creators/engine-creator";
import { EnvCreator } from "./creators/env-creator";
import { FontCreator } from "./creators/font-creator";
import { FxCreator } from "./creators/fx-creator";
import { LightCreator } from "./creators/light-creator";
import { ModelCreator } from "./creators/model-creator";
import { PostProcessCreator } from "./creators/post-process-creator";
import { ReelsCreator } from "./creators/reels-creator";
import { SceneCreator } from "./creators/scene-creator";
import { ShaderCreator } from "./creators/shader-creator";
import { TextureCreator } from "./creators/texture-creator";

import { Mask } from "./elements/Mask";
import { Volcano } from "./elements/Volcano";
import { Symbol } from "./elements/Symbol";
import { SymbolClone } from "./elements/SymbolClone";
// import { WinMeter } from "./elements/WinMeter";

import { ANTI_ALIAS, applyQuality } from "./utils/applyQuality";
import { DeviceService } from "@kumu/services/device/device-service";

export class BabylonComponent extends BaseComponent {
  protected assets: AssetService;
  protected reelsComponent: ReelsComponent;
  protected canvasService: CanvasService;

  protected babylonProgress: number = 0;
  protected babylonTotalProgress: number;

  public tickerCallBack = (): void => {
    SceneCreator.scene?.render();
  };

  public async init(): Promise<void> {
    this.canvasService = registry.getService(CanvasService);
    this.reelsComponent = registry.getComponent(ReelsComponent);
    this.assets = registry.getService(AssetService);

    this.babylonTotalProgress =
      this.assets.loader.getManualLoadBundle(BABYLON_BUNDLE_ID).totalSteps;

    await this.create();
  }

  public async create(): Promise<void> {
    await FontCreator.create();

    await EngineCreator.create();

    await CanvasCreator.create(EngineCreator.canvas);

    await SceneCreator.create();

    await CameraCreator.create();

    await PostProcessCreator.create();

    await LightCreator.create();

    await TextureCreator.create();

    await ShaderCreator.create(() => this.updateBabylonProgress());

    await ModelCreator.create(() => this.updateBabylonProgress());

    await EnvCreator.create(() => this.updateBabylonProgress());

    await Mask.create(() => this.updateBabylonProgress());

    await Volcano.create(() => this.updateBabylonProgress());

    await ReelsCreator.create(this.initProps);

    // await WinMeter.create();

    await Symbol.create();

    await SymbolClone.create(this.initProps);

    await FxCreator.create();

    await AnimationCreator.create();

    EngineCreator.resize();

    this.reelsComponent.dirtySymbolPositions();

    const textMaterials: Material[] = [
      ShaderCreator.getShader("material_colors_red"),
      ShaderCreator.getShader("material_colors_white"),
    ].filter(Boolean);
    const isText = (mesh: AbstractMesh) =>
      !!mesh.material && textMaterials.includes(mesh.material);

    // Android phones rendering at 2x pixel density: edges are already fine, skip the AA pass
    // (iOS keeps its AA)
    const renderPolicy = registry.getService(DeviceService).getRenderPolicy();
    const isHighDensityAndroid =
      renderPolicy.platform === "android" &&
      renderPolicy.hardwareScalingLevel <= 0.5;

    const quality = applyQuality(
      SceneCreator.scene,
      [
        ...EnvCreator.tn.getChildMeshes(false),
        ...ReelsCreator.tn.getChildMeshes(false),
        //...WinMeter.tn.getChildMeshes(false),
        ...SceneCreator.scene.meshes.filter(isText),
      ],
      {
        casters: [EnvCreator.env, EnvCreator.trees, EnvCreator.mask],
        receivers: [EnvCreator.env, EnvCreator.mask],
        include: (mesh) =>
          mesh.isDescendantOf(ReelsCreator.tn) ||
          // mesh.isDescendantOf(WinMeter.tn) ||
          isText(mesh),
        light: LightCreator.light,
        antiAlias: isHighDensityAndroid ? "off" : ANTI_ALIAS.mode,
        clip: {
          boxes: () => ReelsCreator.maskBoxes,
          meshes: (mesh) => mesh.isDescendantOf(Symbol.tn),
        },
        noLines: [
          ...textMaterials,
          ...(Volcano.lavaMaterial ? [Volcano.lavaMaterial] : []),
        ],
      },
    );

    // symbol instances made after load (pool ran dry) are clipped in the same frame
    Symbol.onInstanceCreated = quality.add;

    EngineCreator.engine.runRenderLoop(() => {});
    EngineCreator.engine.maxFPS = CanvasService.TARGET_FPS;

    gsap.ticker.fps(CanvasService.TARGET_FPS);
    gsap.ticker.add(this.tickerCallBack);

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) {
        gsap.ticker.remove(this.tickerCallBack);
      } else {
        gsap.ticker.add(this.tickerCallBack);
      }
    });

    await SymbolClone.postCreate();

    Log.i(`[3D BabylonComponent] loads parts`, 1);

    this.updateBabylonProgress();

    Log.i("[BabylonComponent] scene ready");
  }

  protected updateBabylonProgress = (force?: number) => {
    if (force === undefined) {
      this.babylonProgress++;
    } else {
      this.babylonProgress = force;
    }

    if (this.assets) {
      this.assets.loader.updateBundleProgress(
        BABYLON_BUNDLE_ID,
        this.babylonProgress / this.babylonTotalProgress,
      );
    }
  };
}
