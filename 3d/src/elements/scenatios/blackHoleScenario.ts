import { KumuAnimAdapterActivationStationsData } from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { promiseChain, promiseSet } from '@kumu/utils/promise';

import { PromiseFuncsType } from '@3d/babylon-types';
import { CanvasCreator } from '@3d/creators/canvas-creator';
import { emitAnimationEvent } from '@3d/utils/emitAudioEvent';
import { getSymbolReelName } from '@3d/utils/getSymbolNames';
import { KumuReelType } from '@kumu/components/reels/reels-props';
import { cameraBlackHoleWinkAnimation } from '../animations/cameraBlackHoleWinkAnimation';
import { Mask, MASK_ANIMATIONS } from '../Mask';
import { Symbol } from '../Symbol';
import { SymbolClone } from '../SymbolClone';
import { applyMultiplierScenario } from './applyMultiplierScenario';
import { catapultScenario } from './catapultScenario';

export const blackHoleScenario = async (
  data: KumuAnimAdapterActivationStationsData,
): Promise<void> => {
  // DATA PREPARATION

  const { position, removeSymbols } = data.activationStations[0];

  const targetCenterOfTheStandardReels = {
    ...SymbolClone.clonesInitialPositions[
      getSymbolReelName(KumuReelType.StandardReel, 1, 1)
    ],
  };
  targetCenterOfTheStandardReels.y += -0.5;
  targetCenterOfTheStandardReels.z += -1;

  const positionsAllToSuck = removeSymbols.filter(
    (item) =>
      !(
        item.reelType === KumuReelType.BoosterBeltReel && item.symbolIndex === 2
      ),
  );

  // DATA PREPARATION END

  // STEP 0

  const promiseAnimation: PromiseFuncsType = [];

  // STEP 0 END

  // STEP 1 END

  promiseAnimation.push(
    () =>
      new Promise<void>((resolve) => gsap.delayedCall(0.15, () => resolve())),
  );

  // STEP 2

  promiseAnimation.push(() => catapultScenario(data));

  // STEP 2 END

  promiseAnimation.push(
    () =>
      new Promise<void>((resolve) => gsap.delayedCall(0.15, () => resolve())),
  );

  // REMOVE

  const symbolsFlyTowordsCamera: PromiseFuncsType = [];
  const symbolsFlyTowordsBlackHole: PromiseFuncsType = [];

  for (let index = 0; index < positionsAllToSuck.length; index++) {
    const removeSymbol = positionsAllToSuck[index];

    if (!SymbolClone.hasSymbolClone(removeSymbol, removeSymbol.symbolId)) {
      await Symbol.scaleDownSymbol(position, 0);
    }

    symbolsFlyTowordsCamera.push(() =>
      SymbolClone.showClone(removeSymbol, removeSymbol.symbolId),
    );

    const initialAnimationPosition = {
      ...SymbolClone.clonesInitialPositions[
        getSymbolReelName(
          removeSymbol.reelType,
          removeSymbol.reelIndex,
          removeSymbol.symbolIndex,
        )
      ],
    };

    if (removeSymbol.symbolId === 'BL') {
      initialAnimationPosition.z += -3;
    } else if (removeSymbol.reelType === KumuReelType.BoosterBeltReel) {
      if (removeSymbol.symbolIndex > 2) {
        initialAnimationPosition.x += 0.5;
      } else {
        initialAnimationPosition.x += -0.5;
      }
      initialAnimationPosition.y = targetCenterOfTheStandardReels.y;
      initialAnimationPosition.z += 3;
    } else {
      initialAnimationPosition.z += 1;
    }

    symbolsFlyTowordsCamera.push(() => {
      if (['1', '2', '4', '5'].includes(removeSymbol.symbolId)) {
        emitAnimationEvent('fruitSuck_' + removeSymbol.symbolId);
      }
      return SymbolClone.animateToTarget(
        removeSymbol,
        removeSymbol.symbolId,
        initialAnimationPosition,
        1,
        removeSymbol.reelType === KumuReelType.BoosterBeltReel ? 0.7 : 2,
        undefined,
        removeSymbol.reelType === KumuReelType.BoosterBeltReel
          ? 'back.out(3)'
          : 'elastic.in(1,0.1)',
        undefined,
        removeSymbol.reelType === KumuReelType.BoosterBeltReel
          ? Math.random() * 0.1
          : Math.random() * 0.7,
        false,
      );
    });

    symbolsFlyTowordsBlackHole.push(() => {
      emitAnimationEvent('symbolSuck');
      return SymbolClone.animateToTarget(
        removeSymbol,
        removeSymbol.symbolId,
        targetCenterOfTheStandardReels,
        0,
        undefined,
        undefined,
        `back.out(2)`,
        undefined,
        removeSymbol.reelType === KumuReelType.BoosterBeltReel &&
          removeSymbol.symbolId !== 'BL'
          ? Math.random() * 0.3 + 0.6
          : Math.random() * 0.3,
      );
    });
  }

  symbolsFlyTowordsCamera.push(
    () =>
      new Promise<void>((resolve) => {
        resolve();
      }),
  );

  // REMOVE END

  // STEP 3

  promiseAnimation.push(
    () =>
      // eslint-disable-next-line no-async-promise-executor
      new Promise<void>(async (resolve) => {
        Mask.playMaskAnimation(MASK_ANIMATIONS.choking);

        await gsap.delayedCall(1, () => {});

        Mask.blackHoleStart();

        cameraBlackHoleWinkAnimation(undefined, (-Math.PI / 180) * 2, 2, 2.2);

        await gsap.delayedCall(0.7, () => {});

        promiseSet(symbolsFlyTowordsCamera);

        await gsap.delayedCall(1, () => {
          CanvasCreator.startVortex({
            x: 0.5,
            y: 0.5,
            twist: 2,
            blur: 0,
            area: 1,
            duration: 4,
            ease: 'none',
          });
        });

        await gsap.delayedCall(1.2, () => {});

        promiseSet(symbolsFlyTowordsBlackHole);

        await gsap.delayedCall(0.7, () => {});

        Mask.blackHoleStop();

        await gsap.delayedCall(0.5, () => {});

        Mask.playMaskAnimation(MASK_ANIMATIONS.chokingEnd);

        await gsap.delayedCall(0.5, () => resolve());

        CanvasCreator.stopVortex({
          duration: 0.7,
          ease: 'elastic.out(3,0.3)',
        });
      }),
  );

  // STEP 3 END

  // REMOVE ALL

  // promiseAnimation.push(() => );

  // STEP 4

  promiseAnimation.push(() => applyMultiplierScenario(data));

  await promiseChain(promiseAnimation);
};
