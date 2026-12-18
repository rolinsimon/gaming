import { KumuAnimAdapterActivationStationsData } from "@kumu/components/animation-adapter/animation-adapter-interfaces";
import { promiseChain, promiseSet } from "@kumu/utils/promise";

import { PromiseFuncsType } from "@3d/babylon-types";
import { getSymbolReelName } from "@3d/utils/getSymbolNames";
import { Symbol } from "../Symbol";
import { SymbolClone } from "../SymbolClone";
import { KumuReelType } from "@kumu/components/reels/reels-props";
import { Mask, MASK_ANIMATIONS } from "../Mask";
import { applyMultiplierScenario } from "./applyMultiplierScenario";
import { catapultScenario } from "./catapultScenario";

export const goldenAppleScenario = async (
  data: KumuAnimAdapterActivationStationsData,
): Promise<void> => {
  // DATA PREPARATION

  const { position, removeSymbols } = data.activationStations[0];

  const targetCenterOfTheStandardReels = {
    ...SymbolClone.clonesInitialPositions[
      getSymbolReelName(KumuReelType.StandardReel, 1, 1)
    ],
  };

  const positionsStandardReel = removeSymbols.filter(
    (item) => item.reelType === KumuReelType.StandardReel,
  );

  // DATA PREPARATION END

  // STEP 1

  const promiseAnimation: PromiseFuncsType = [];

  promiseAnimation.push(() => catapultScenario(data));

  // Remove all Reels Symbols

  const promiseAnimationStep3: PromiseFuncsType = [];

  for (let index = 0; index < positionsStandardReel.length; index++) {
    const removeSymbol = positionsStandardReel[index];

    if (!SymbolClone.hasSymbolClone(removeSymbol, removeSymbol.symbolId)) {
      await Symbol.scaleDownSymbol(position, 0);
      // return;
    }

    promiseAnimationStep3.push(() =>
      SymbolClone.showClone(removeSymbol, removeSymbol.symbolId),
    );

    promiseAnimationStep3.push(() =>
      SymbolClone.animateToTarget(
        removeSymbol,
        removeSymbol.symbolId,
        targetCenterOfTheStandardReels,
        0,
        0.15,
      ),
    );
  }

  // STEP2

  promiseAnimation.push(
    () =>
      // eslint-disable-next-line no-async-promise-executor
      new Promise<void>(async (resolve) => {
        Mask.playMaskAnimation(MASK_ANIMATIONS.happy);

        await gsap.delayedCall(1.5, () => {});

        promiseSet(promiseAnimationStep3);

        resolve();
      }),
  );

  promiseAnimation.push(() => applyMultiplierScenario(data));

  await promiseChain(promiseAnimation);
};
