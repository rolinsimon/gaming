import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";

export class LightCreator {
  static light: DirectionalLight;

  static create = async (): Promise<void> => {
    // Same light as the POC: its shadow direction [0, -0.577, -0.577] (glTF space), turned with the
    // env/reels (rotation.y = -90deg). The direction is where the light travels, so "from above" is
    // negative Y. applyQuality takes the shadow direction from this light.
    const directionalLight = new DirectionalLight(
      "Light",
      new Vector3(0.5773503, -0.5773503, 0),
    );
    directionalLight.diffuse = Color3.FromHexString("#ffffff");
    directionalLight.specular = Color3.FromHexString("#ffffff");
    directionalLight.intensity = 1;
    directionalLight.shadowEnabled = false;

    LightCreator.light = directionalLight;

    // LightCreator.eventService = registry.getService(EventsService);
    // const light = new HemisphericLight('light', new Vector3(0, 1, 0));
    // light.intensity = 0.2;
    // // light.isEnabled(false);
    // LightCreator.light = light;
  };

  static dispose = (): void => {
    if (LightCreator.light) {
      LightCreator.light.dispose();
    }
  };
}
