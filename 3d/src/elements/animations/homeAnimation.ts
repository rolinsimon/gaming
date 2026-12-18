import { CameraCreator, CameraTimeline } from "@3d/creators/camera-creator";
import { ShaderCreator } from "@3d/creators/shader-creator";
import { Torches } from "../Torches";

export const homeAnimation = (duration = 1) => {
  return new Promise<void>((resolve) => {
    const homePath = CameraCreator.getHomeCameraSettings();

    const timelineData: CameraTimeline = {
      onTimelineComplete: () => {
        resolve();
      },
      paths: [
        {
          showingProbability: 1,
          path: [
            {
              ...homePath,
              duration,
              ease: "power1.inOut",
              onComplete: () => {
                if (ShaderCreator.isNight) {
                  Torches.stopOtherTorches();
                }
              },
            },
          ],
        },
      ],
    };

    CameraCreator.animateFromPath(timelineData);
  });
};
