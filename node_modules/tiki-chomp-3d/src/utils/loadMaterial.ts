import { NodeMaterial } from "@babylonjs/core/Materials/Node/nodeMaterial";

import { AssetService } from "@kumu/services/assets/asset-service";
import { registry } from "@kumu/registry/registry";

import { SceneCreator } from "@3d/creators/scene-creator";

export const loadMaterial = async (
  materialKey: string,
  name: string = "",
): Promise<NodeMaterial> => {
  const assetService = registry.getService(AssetService);

  return new Promise((resolve) => {
    const key = name ? name : materialKey;

    // let material: NodeMaterial;

    // if (key === SHADERS.belt) {
    //   material = getBeltMaterial(SHADERS.belt);
    // } else {

    NodeMaterial.ParseFromFileAsync(
      key,
      assetService.cgiSrc(`${materialKey}.json`),
      SceneCreator.scene,
      undefined,
      false,
    ).then((material) => {
      resolve(material);
    });

    // }
  });
};
