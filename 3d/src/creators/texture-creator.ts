import { Texture } from "@babylonjs/core/Materials/Textures/texture";

// import { AssetService } from '@aloha-kumu/services/assets/asset-service';
// import { registry } from '@aloha-kumu/registry/registry';

import { flare } from "@3d/elements/fixtures/flare";

export class TextureCreator {
  static textures: Record<string, Texture> = {};

  static async create(): Promise<void> {
    return new Promise((resolve) => {
      // const assetService = registry.getService(AssetService);

      const promises = [];

      promises.push(
        new Promise<void>((resolveIn) => {
          const flareTexture = new Texture(flare, null, true, false, 3, () => {
            flareTexture.name = "flare";
            TextureCreator.textures.flare = flareTexture;

            resolveIn();
          });
        }),
      );

      /*
      promises.push(
        new Promise<void>((resolveIn) => {
          const textureBelt = new Texture(
            assetService.cgiSrc('belt_normal.jpg'),
            null,
            true,
            false,
            3,
            () => {
              textureBelt.name = 'belt';
              textureBelt.uAng = Math.PI;
              textureBelt.wrapV = 0;
              textureBelt.wrapU = 0;

              TextureCreator.textures.belt = textureBelt;

              resolveIn();
            }
          );
        })
      );
      */

      Promise.all(promises)
        .then(() => {
          resolve();
        })
        .catch((error) => {
          console.error("TextureCreator failed:", error);
        });
    });
  }
}
