import { KumuAnimAdapterActivationStationsData } from "@kumu/components/animation-adapter/animation-adapter-interfaces";

import { Mask, MASK_ANIMATIONS } from "../Mask";
import { MaskMultiplier } from "../MaskMultiplier";

export const applyMultiplierScenario = (
  data: KumuAnimAdapterActivationStationsData,
): Promise<void> => {
  // eslint-disable-next-line no-async-promise-executor
  return new Promise<void>(async (resolve) => {
    await gsap.delayedCall(0.3, () => {});

    await MaskMultiplier.show(true, `x${data.multiplier}`);

    await gsap.delayedCall(0.5, () => {});

    Mask.playMaskAnimation(MASK_ANIMATIONS.chompOpen);

    await gsap.delayedCall(0.5, () => resolve());
  });
};
