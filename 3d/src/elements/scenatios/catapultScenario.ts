import { KumuAnimAdapterActivationStationsData } from "@kumu/components/animation-adapter/animation-adapter-interfaces";

import { getSymbolReelName } from "@3d/utils/getSymbolNames";
import { KumuReelType } from "@kumu/components/reels/reels-props";
import { Catapult } from "../Catapult";
import { SymbolClone } from "../SymbolClone";

export const catapultScenario = (
  data: KumuAnimAdapterActivationStationsData,
): Promise<void> => {
  const { removeSymbols } = data.activationStations[0];

  const positionsActivationStation = removeSymbols.filter(
    (item) =>
      item.reelType === KumuReelType.BoosterBeltReel && item.symbolIndex === 2,
  )[0];

  const targetCenterOfTheStandardReels = {
    ...SymbolClone.clonesInitialPositions[
      getSymbolReelName(KumuReelType.StandardReel, 1, 1)
    ],
  };

  targetCenterOfTheStandardReels.z -= 2;
  targetCenterOfTheStandardReels.y += 1;

  // eslint-disable-next-line no-async-promise-executor
  return new Promise<void>(async (resolve) => {
    Catapult.shoot();

    SymbolClone.showClone(
      positionsActivationStation,
      positionsActivationStation.symbolId,
    );

    SymbolClone.animateToTarget(
      positionsActivationStation,
      positionsActivationStation.symbolId,
      targetCenterOfTheStandardReels,
      0,
      1.2,
      { x: 0, y: 2.25, z: 0 },
      CustomEase.create(
        "custom",
        "M0,0 C0.14,0 0.237,0.439 0.272,0.561 0.412,1.053 1,1 1,1 ",
      ),
      undefined,
    );

    gsap.delayedCall(1, () => resolve());
  });
};
