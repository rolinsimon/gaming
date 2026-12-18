import { Color4 } from '@babylonjs/core/Maths/math.color';
import { Scene } from '@babylonjs/core/scene';

import { AlohaContainer } from '@kumu/core-enums';
import { EngineCreator } from './engine-creator';

export class SceneCreator {
  static scene: Scene;

  static create(): Scene {
    const scene = new Scene(EngineCreator.engine);
    scene.useRightHandedSystem = true;
    scene.skipPointerMovePicking = true;
    scene.skipPointerDownPicking = true;
    scene.skipPointerUpPicking = true;
    scene.autoClear = true;
    scene.collisionsEnabled = false;
    scene.shadowsEnabled = false;
    scene.fogEnabled = false;
    scene.audioEnabled = false;
    scene.clearColor = Color4.FromHexString('#6b7280ff');

    if (__DEBUG__) {
      window.addEventListener('keydown', async (event: KeyboardEvent) => {
        if (event.key !== 'i' && event.key !== 'I') {
          return;
        }

        await Promise.all([
          import('@babylonjs/core/Debug/debugLayer'),
          import('@babylonjs/inspector'),
        ]);

        const htmlContainer = document.getElementById(AlohaContainer.alohaHTML);
        const babylonContainer = document.getElementById(
          AlohaContainer.aloha3D,
        );

        if (scene.debugLayer.isVisible()) {
          scene.debugLayer.hide();
          if (htmlContainer) {
            htmlContainer.style.pointerEvents = '';
          }
          if (babylonContainer) {
            babylonContainer.style.pointerEvents = '';
          }
        } else {
          await scene.debugLayer.show({
            embedMode: true,
            enablePopup: true,
          });
          if (htmlContainer) {
            htmlContainer.style.pointerEvents = 'none';
          }
          if (babylonContainer) {
            babylonContainer.style.pointerEvents = 'auto';
          }
        }
      });
    }

    SceneCreator.scene = scene;
    return scene;
  }
}
