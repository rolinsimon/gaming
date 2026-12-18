import { KumuWheelData } from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';

import { EnvCreator } from '@3d/creators/env-creator';
import { emitAnimationEvent } from '@3d/utils/emitAudioEvent';
import { maxWinWheelStartAnimation } from '../animations/maxWinWheelStartAnimation';

const wheelSectors: number[] = [1000, 500, 250, 200, 100, 50, 25, 10, 5, -2];

/** Flies to the wheel and spins it; the camera stays there. */
export const maxWinWheelScenario = async (
  data: KumuWheelData,
): Promise<void> => {
  EnvCreator.max_win_wheel.rotationQuaternion = null;
  EnvCreator.max_win_wheel.rotation.z = 0;

  const mathPI = 3.14159;

  const rotationStep = (mathPI * 2) / data.sectorCount;

  //find the index on the wheel from the prize given from server
  const wheelIndex = wheelSectors.findIndex((value) => {
    return value === data.prizeMultiplier;
  });

  const rotationRemaining =
    rotationStep * ((wheelIndex + 1) % data.sectorCount);

  const rot = Number(
    (
      (Math.round(Math.random() * 3) + 10) * (mathPI * 2) +
      (mathPI * 2 - rotationRemaining)
    ).toFixed(3),
  );

  //  Animation
  if (data.isFirstSpin) {
    emitAnimationEvent('startCameraMovement');
    await maxWinWheelStartAnimation(EnvCreator.max_win_wheel, 2);
  }

  await gsap.delayedCall(0.75, () => {});

  emitAnimationEvent('startWheel');
  await gsap.to(EnvCreator.max_win_wheel.rotation, {
    z: -rot,
    duration: 10,
    ease: CustomEase.create(
      'custom',
      'M0,0 C0.05,0.183 0.099,0.38 0.15,0.564 0.209,0.783 0.39,1 0.934,1.002 1,1.003 1,1 1,1',
    ),
  });
  emitAnimationEvent('stopWheel');

  await gsap.delayedCall(0.5, () => {});
};
