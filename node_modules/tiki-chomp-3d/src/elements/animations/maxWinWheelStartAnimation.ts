import { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';

import { CameraCreator, CameraTimeline } from '@3d/creators/camera-creator';
import { ShaderCreator } from '@3d/creators/shader-creator';
import { Torches } from '../Torches';

export const maxWinWheelStartAnimation = (
  tn: TransformNode | AbstractMesh | Mesh,
  duration = 1,
) => {
  return new Promise<void>((resolve) => {
    const homePath = CameraCreator.getHomeCameraSettings();

    const targetPosition = tn.getAbsolutePosition().clone();

    const timelineData: CameraTimeline = {
      onTimelineStart: () => {
        if (ShaderCreator.isNight) {
          Torches.startMaxWheelTorches();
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
              targetRadius: 22,
              beta: Math.PI * 0.525,
              alpha: Math.PI * 0.965,
              duration,
              ease: 'power1.inOut',
            },
          ],
        },
      ],
    };

    CameraCreator.animateFromPath(timelineData);
  });
};
