import { ANIMATION_NORMAL } from "@3d/creators/animation-creator";
import { CameraCreator, CameraTimeline } from "@3d/creators/camera-creator";

export const ANGLE = Math.PI / 12;

export const cameraBlackHoleWinkAnimation = (
  alphaMove: number = 0,
  betaMove: number = 0,
  duration: number = ANIMATION_NORMAL,
  postDelay: number = 0,
) => {
  return new Promise<void>((resolve) => {
    let fov = 0.1;
    let zOffset = 5;

    if (CameraCreator.camera.fovMode) {
      fov = 0.85;
      zOffset = 0;
    }

    const homePath = CameraCreator.getHomeCameraSettings();

    const homeTargetPosition = homePath.targetPosition;

    const zoomPosition = homePath.targetPosition.clone();
    zoomPosition.x += zOffset;

    const timelineData: CameraTimeline = {
      onTimelineComplete: () => {
        CameraCreator.onPointerUp();
        resolve();
      },
      paths: [
        {
          showingProbability: 1,
          path: [
            {
              ...homePath,
              targetPosition: zoomPosition,
              alpha: homePath.alpha + alphaMove,
              beta: homePath.beta + betaMove,
              duration,
              fov: fov ?? homePath.fov,
              ease: "sine.in",
            },
            {
              ...homePath,
              targetPosition: homeTargetPosition,
              alpha: homePath.alpha + alphaMove,
              beta: homePath.beta + betaMove,
              duration: 1.2,
              fov: homePath.fov,
              delay: postDelay,
            },
          ],
        },
      ],
    };

    CameraCreator.animateFromPath(timelineData);
  });
};
