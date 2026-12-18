import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Scene } from "@babylonjs/core/scene";

import { EngineCreator } from "@3d/creators/engine-creator";

export const SCENE_COLOR = Color3.FromHexString("#000000");

export class SceneCreator {
  static scene: Scene;

  static create = async (): Promise<Scene> => {
    const scene = new Scene(EngineCreator.engine);

    scene.useRightHandedSystem = true;
    scene.disablePhysicsEngine();

    scene.skipPointerMovePicking = true;
    scene.skipPointerDownPicking = true;
    scene.skipPointerUpPicking = true;
    scene.autoClear = true;
    scene.autoClearDepthAndStencil = false;
    scene.blockMaterialDirtyMechanism = true;
    scene.collisionsEnabled = false;
    scene.shadowsEnabled = false;
    scene.fogEnabled = false;

    // This removes bone animation blending, but adds performance if we do not use them.
    // scene.animationPropertiesOverride = new AnimationPropertiesOverride();
    // scene.animationPropertiesOverride.enableBlending = false;

    scene.audioEnabled = false;

    scene.clearColor = Color4.FromColor3(SCENE_COLOR);

    if (__DEBUG__) {
      window.addEventListener("keydown", async (ev) => {
        // I
        if (ev.keyCode === 73) {
          await Promise.all([
            import("@babylonjs/core/Helpers/sceneHelpers"),
            import("@babylonjs/core/Debug/debugLayer"),
            import("@babylonjs/inspector"),
            import("@babylonjs/node-editor"),
          ]);

          if (scene.debugLayer.isVisible()) {
            scene.debugLayer.hide();
          } else {
            await scene.debugLayer.show({
              overlay: true,
              embedMode: true,
              enablePopup: true,
            });
            // scene.debugLayer.popupEmbed();
          }
        }
      });
    }

    SceneCreator.scene = scene;

    return scene;
  };
}
