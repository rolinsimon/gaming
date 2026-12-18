import { KumuAnimAdapterActivationStationsData } from "@kumu/components/animation-adapter/animation-adapter-interfaces";
import { promiseChain, promiseSet } from "@kumu/utils/promise";

import { PromiseFuncsType } from "@3d/babylon-types";
import { emitAnimationEvent } from "@3d/utils/emitAudioEvent";
import { getSymbolReelName } from "@3d/utils/getSymbolNames";
import { KumuReelType } from "@kumu/components/reels/reels-props";
import { cameraWinkAnimation } from "../animations/cameraWinkAnimation";
import { Mask, MASK_ANIMATIONS } from "../Mask";
import { Symbol } from "../Symbol";
import { SymbolClone } from "../SymbolClone";
import { applyMultiplierScenario } from "./applyMultiplierScenario";
import { catapultScenario } from "./catapultScenario";

export const chilliScenario = async (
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

  const animateSymbolClonesAnimation: PromiseFuncsType = [];

  for (let index = 0; index < positionsStandardReel.length; index++) {
    const removeSymbol = positionsStandardReel[index];

    if (!SymbolClone.hasSymbolClone(removeSymbol, removeSymbol.symbolId)) {
      await Symbol.scaleDownSymbol(position, 0);
      // return;
    }

    animateSymbolClonesAnimation.push(() => {
      if (["1", "2", "4", "5"].includes(removeSymbol.symbolId)) {
        emitAnimationEvent("fruitBurn_" + removeSymbol.symbolId);
      }
      return SymbolClone.showClone(removeSymbol, removeSymbol.symbolId, true);
    });
  }

  const chompClonesAnimation: PromiseFuncsType = [];

  for (let index = 0; index < positionsStandardReel.length; index++) {
    const removeSymbol = positionsStandardReel[index];

    chompClonesAnimation.push(() =>
      SymbolClone.animateToTarget(
        removeSymbol,
        removeSymbol.symbolId,
        targetCenterOfTheStandardReels,
        0,
        0.15,
      ),
    );
  }

  // STEP 2

  promiseAnimation.push(
    () =>
      // eslint-disable-next-line no-async-promise-executor
      new Promise<void>(async (resolve) => {
        Mask.playMaskAnimation(MASK_ANIMATIONS.choking);

        await gsap.delayedCall(0.5, () =>
          promiseSet(animateSymbolClonesAnimation),
        );

        await gsap.delayedCall(0.7, () => {});

        Mask.chilliStart();

        const r = Math.random() < 0.5 ? 1 : -1;

        cameraWinkAnimation(r * (Math.PI / 180) * 25, undefined, 2);

        await gsap.delayedCall(3, () => {});

        Mask.playMaskAnimation(MASK_ANIMATIONS.chokingEnd);

        await gsap.delayedCall(0.5, () => {});

        Mask.chilliStop();

        gsap.delayedCall(0.2, () => promiseSet(chompClonesAnimation));

        await gsap.delayedCall(0.5, () => resolve());
      }),
  );

  // STEP 3

  promiseAnimation.push(() => applyMultiplierScenario(data));

  await promiseChain(promiseAnimation);
};
