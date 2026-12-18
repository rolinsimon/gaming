import { registry } from "@kumu/registry/registry";
import { AssetService } from "@kumu/services/assets/asset-service";
import { GameSettingsService } from "@kumu/services/game-settings/game-settings-service";
import { BaseSetup } from "@kumu/setup/base-setup";
import { Log } from "@kumu/utils";

import { BabylonComponent } from "@3d/babylon-component";
import { BABYLON_BUNDLE_ID } from "@3d/babylon-types";
import { Chomp3DAnimationAdapter } from "@3d/components/chomp-3d-animation-adapter";

export class Chomp3DSetup extends BaseSetup {
  public registerComponents(): void {
    const gameSettingsService = registry.getService(GameSettingsService);
    const reelProps = gameSettingsService.getBabylonReelsProps();
    if (__DEBUG__) {
      Log.d("[Chomp3DSetup] Init Babylon propreties", reelProps);
    }

    registry.addComponent(new BabylonComponent(reelProps), "main");

    registry.replaceComponent(new Chomp3DAnimationAdapter());
  }

  public registerAssets(): void {
    // Preloader parts
    const assets = registry.getService(AssetService);
    assets.loader.registerManualLoadBundle(BABYLON_BUNDLE_ID, 13);
  }
}
