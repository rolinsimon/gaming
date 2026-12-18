import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

import { CameraCreator, CameraTimeline } from "@3d/creators/camera-creator";
import { ShaderCreator } from "@3d/creators/shader-creator";
import { Torches } from "../Torches";

export const gambleWheelStartAnimation = (
  tn: TransformNode | AbstractMesh | Mesh,
  duration = 1,
) => {
  return new Promise<void>((resolve) => {
    const homePath = CameraCreator.getHomeCameraSettings();

    const targetPosition = tn.getAbsolutePosition().clone();
    targetPosition.y -= 2.5;

    const timelineData: CameraTimeline = {
      onTimelineStart: () => {
        if (ShaderCreator.isNight) {
          Torches.startGambleWheelTorches();
        }
      },
      onTimelineComplete: () => {
        CameraCreator.startAnimation(true);

        resolve();
      },
      paths: [
        {
          showingProbability: 1,
          path: [
            {
              ...homePath,
              targetPosition,
              targetRadius: 20,
              beta: Math.PI * 0.45,
              alpha: Math.PI * 0.75,
              duration,
              ease: "power1.inOut",
            },
          ],
        },
      ],
    };

    CameraCreator.animateFromPath(timelineData);
  });
};
