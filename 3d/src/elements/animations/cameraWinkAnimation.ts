import { ANIMATION_NORMAL } from "@3d/creators/animation-creator";
import { CameraCreator, CameraTimeline } from "@3d/creators/camera-creator";

export const ANGLE = Math.PI / 12;

export const cameraWinkAnimation = (
  alphaMove: number = 0,
  betaMove: number = 0,
  duration: number = ANIMATION_NORMAL,
) => {
  return new Promise<void>((resolve) => {
    const homePath = CameraCreator.getHomeCameraSettings();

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
              alpha: homePath.alpha + alphaMove,
              beta: homePath.beta + betaMove,
              duration: duration,
              ease: "sine.out",
            },
          ],
        },
      ],
    };

    CameraCreator.animateFromPath(timelineData);
  });
};
