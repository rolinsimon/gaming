import { KumuGambleResponse } from "@kumu/services/comms/schema/response/kumu-wager-feature-schema";

import { EnvCreator } from "@3d/creators/env-creator";

import { emitAnimationEvent } from "@3d/utils/emitAudioEvent";
import { gambleWheelStartAnimation } from "../animations/gambleWheelStartAnimation";

const redSector = [0, 2, 4, 6];
const greendSector = [1, 3, 5, 7];

/** Flies to the wheel and spins it; the camera stays there. */
export const gambleWheelScenario = async (
  data: KumuGambleResponse,
): Promise<void> => {
  EnvCreator.gamble_wheel.rotationQuaternion = null;
  EnvCreator.gamble_wheel.rotation.z = 0;

  const mathPI = 3.14159;

  const rotationStep = (mathPI * 2) / 8;

  let rndIndex = Math.round(Math.random() * 3);
  if (rndIndex >= redSector.length) {
    rndIndex = 0;
  }

  const randomSector = data.isGambleWin
    ? greendSector[rndIndex]
    : redSector[rndIndex];

  const rotationRemaining = rotationStep * randomSector;

  const rot = Number(
    (
      (Math.round(Math.random() * 3) + 10) * (mathPI * 2) +
      (mathPI * 2 - rotationRemaining)
    ).toFixed(3),
  );

  emitAnimationEvent("startCameraMovement");
  emitAnimationEvent("startGamble");
  //  Animation
  await gambleWheelStartAnimation(EnvCreator.gamble_wheel, 2);

  await gsap.delayedCall(0.75, () => {});

  emitAnimationEvent("startGambleSpin");
  await gsap.to(EnvCreator.gamble_wheel.rotation, {
    z: -rot,
    duration: 5,
    ease: "power3.out",
  });
  if (data.isGambleWin) {
    emitAnimationEvent("stopGambleWin");
  } else {
    emitAnimationEvent("stopGambleLose");
  }

  await gsap.delayedCall(0.5, () => {});
};
