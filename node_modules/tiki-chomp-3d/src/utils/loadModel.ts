import {
  ISceneLoaderAsyncResult,
  SceneLoader,
} from "@babylonjs/core/Loading/sceneLoader.js";
import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";

import { AssetService } from "@kumu/services/assets/asset-service";
import { registry } from "@kumu/registry/registry";

import { SceneCreator } from "@3d/creators/scene-creator";

export const loadModel = async (
  modelKey: string,
): Promise<ISceneLoaderAsyncResult> => {
  const assetService = registry.getService(AssetService);

  const model: void | ISceneLoaderAsyncResult =
    await SceneLoader.ImportMeshAsync(
      undefined,
      "",
      assetService.cgiSrc(`${modelKey}.glb`),
      SceneCreator.scene,
    ).catch((error: any) => {
      console.log(error);
    });

  if (model && "meshes" in model) {
    model.meshes.forEach((mesh: AbstractMesh) => {
      if (mesh.material) {
        mesh.material.dispose(true, true);
      }
    });
  } else {
    throw new Error(`No meshes ${modelKey}`);
  }

  return model;
};
