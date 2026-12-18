import { ReelsCreator } from '@3d/creators/reels-creator';
import { Flowers } from '@3d/elements/Flowers';
import { Mask } from '@3d/elements/Mask';
import { maxWinWheelScenario } from '@3d/elements/scenatios/maxWinWheelScenario';
import { Symbol } from '@3d/elements/Symbol';
import { SymbolClone } from '@3d/elements/SymbolClone';
import { getSymbolReelNameFromPosition } from '@3d/utils/getSymbolNames';
import { ChompAnimationAdapter } from '@game/components/chomp-animation-adapter';
import { KumuAnimAdapterActivationStationsData } from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import {
  KumuSymbolBehaviour,
  KumuSymbolBehaviourName,
} from '@kumu/components/reels/symbol/symbol-props';
import {
  KumuCollectMeterData,
  KumuGambleResponse,
  KumuWheelData,
} from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { KumuMultiplierSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { Log } from '@kumu/utils/log';
import { promiseDelay, promiseSet } from '@kumu/utils/promise';

import { PromiseFuncsType } from '@3d/babylon-types';
import { FCU_other } from '@3d/creators/model-creator';
import { ShaderCreator } from '@3d/creators/shader-creator';
import { homeAnimation } from '@3d/elements/animations/homeAnimation';
import { MaskMultiplier } from '@3d/elements/MaskMultiplier';
import { blackHoleScenario } from '@3d/elements/scenatios/blackHoleScenario';
import { blankBoxScenario } from '@3d/elements/scenatios/blankBoxScenario';
import { chilliScenario } from '@3d/elements/scenatios/chilliScenario';
import { gambleWheelScenario } from '@3d/elements/scenatios/gambleWheelScenario';
import { goldenAppleScenario } from '@3d/elements/scenatios/goldenAppleScenario';
import { Volcano } from '@3d/elements/Volcano';
import { emitAnimationEvent } from '@3d/utils/emitAudioEvent';
import { AudioEvent, WinCeremonyEvent } from '@kumu/services/services-enums';

export class Chomp3DAnimationAdapter extends ChompAnimationAdapter {
  public init(): void {
    super.init();
    this.eventsService.router.on(WinCeremonyEvent.onWinCeremonyStart, () => {
      this.vulcanoFire();
    });
  }

  public async symbolExecuteBehaviour<
    N extends KumuSymbolBehaviourName = KumuSymbolBehaviourName,
  >(data: KumuMultiplierSymbolPosition, behaviourName: N): Promise<void> {
    switch (behaviourName) {
      case KumuSymbolBehaviour.HIGHLIGHT:
        Log.i(`[3DAnimationAdapter] '${behaviourName}'`, data);

        // const name = getSymbolReelNameFromPosition(data.position);

        emitAnimationEvent('highlight_' + data.symbolId);
        await ReelsCreator.highlights[
          getSymbolReelNameFromPosition(data.position)
        ].start(1, 1);
        return;
      case KumuSymbolBehaviour.CASCADE_OUT:
        Log.i(`[3DAnimationAdapter] '${behaviourName}'`, data);

        await this.cascadeOutSymbolAtPosition(data);
        break;
      case KumuSymbolBehaviour.REMOVE:
        Log.i(`[3DAnimationAdapter] '${behaviourName}'`, data);

        await this.removeSymbolAtPosition(data);
        break;
      default:
        await Promise.resolve();
    }
    await Promise.resolve();
  }

  private async cascadeOutSymbolAtPosition(
    data: KumuMultiplierSymbolPosition,
  ): Promise<void> {
    const { symbolId, position } = data;

    const promiseFuncs: PromiseFuncsType = [];

    if (!SymbolClone.hasSymbolClone(position, symbolId)) {
      await Symbol.scaleDownSymbol(position, 0);
      return;
    }

    promiseFuncs.push(() => SymbolClone.showClone(position, symbolId));

    promiseFuncs.push(() => SymbolClone.cascadeClone(position, symbolId, 0));

    // This adds time to separet cascades
    promiseFuncs.push(() => promiseDelay(0.1));

    await promiseSet(promiseFuncs);
  }

  // Remove
  private async removeSymbolAtPosition(
    data: KumuMultiplierSymbolPosition,
  ): Promise<void> {
    if (!data.position) return;

    const { position, symbolId } = data;

    const promiseFuncs: PromiseFuncsType = [];

    if (!SymbolClone.hasSymbolClone(position, symbolId)) {
      await Symbol.scaleDownSymbol(position, 0);
      return;
    }

    promiseFuncs.push(() => SymbolClone.showClone(position, symbolId));

    // promiseFuncs.push(() =>
    //   promiseDelay(ANIM_PROPS[this.currentModePlay].delayRemoveSymbol)
    // );

    promiseFuncs.push(() => SymbolClone.cascadeClone(position, symbolId, 0));

    await promiseSet(promiseFuncs);
  }

  // Max Win Wheel
  public async showWheel(data: KumuWheelData): Promise<void> {
    Log.i('[3DAnimationAdapter] showWheel', data);

    await maxWinWheelScenario(data);

    return Promise.resolve();
  }

  public async showGamble(data: KumuGambleResponse): Promise<void> {
    Log.i('[3DAnimationAdapter] showGamble', data);

    await gambleWheelScenario(data);

    return Promise.resolve();
  }

  public async returnToMask(): Promise<void> {
    Log.i('[3DAnimationAdapter] returnToMask');

    emitAnimationEvent('startCameraMovement');
    await homeAnimation(2);
  }

  // Flowers

  public async sceneShowFreeSpinsTrail(
    data: KumuCollectMeterData,
  ): Promise<void> {
    Log.i('[3DAnimationAdapter] sceneShowFreeSpinsTrail', data);

    Flowers.setGlow(data.collected);

    return Promise.resolve();
  }

  // Multiplier

  public async applyMultipliers(multiplier: number): Promise<void> {
    MaskMultiplier.show(true, `x${multiplier}`, true);

    return Promise.resolve();
  }

  // Flowers and Multipliers clean up

  public async sceneClearMultipliers(): Promise<void> {
    Log.i('[3DAnimationAdapter] sceneClearMultipliers');

    MaskMultiplier.show(true, 'x1', true);
    await gsap.delayedCall(0.3, () => {});
    // Mask.blink();

    Flowers.setGlow(0);

    return Promise.resolve();
  }

  // Chomp

  public async openTotemMouth(): Promise<void> {
    Log.i('[3DAnimationAdapter] openTotemMouth');

    this.eventsService.router.emit(
      AudioEvent.onAnimationPlayed,
      'openTotemMouth',
    );

    Mask.chomp();

    return Promise.resolve();
  }

  public async vulcanoFire(): Promise<void> {
    Log.i('[3DAnimationAdapter] vulcanoFire');

    Volcano.startVolcanoFire();

    return Promise.resolve();
  }

  public async vulcanoPuff(): Promise<void> {
    Log.i('[3DAnimationAdapter] vulcanoPuff');

    Volcano.startVolcanoPuff();

    return Promise.resolve();
  }

  public async animateActivationStations(
    data: KumuAnimAdapterActivationStationsData,
  ): Promise<void> {
    Log.i(`[3DAnimationAdapter] animateActivationStations`, data);
    const symbolId = data.activationStations[0].symbolId as FCU_other;

    if ([FCU_other.CH5, FCU_other.CH10, FCU_other.CH25].includes(symbolId)) {
      emitAnimationEvent('chilliScenario');
      await chilliScenario(data);
    } else if (
      [FCU_other.RA, FCU_other.RK, FCU_other.RQ, FCU_other.BL].includes(
        symbolId,
      )
    ) {
      await blankBoxScenario(data);
    } else if ([FCU_other.GA, FCU_other.MW].includes(symbolId)) {
      await goldenAppleScenario(data);
      if (FCU_other.GA === symbolId) {
        emitAnimationEvent('goldenAppleScenario');
      }
    } else if ([FCU_other.BH].includes(symbolId)) {
      await blackHoleScenario(data);
    } else {
      return Promise.resolve();
    }

    void Mask.openMouth();
  }

  public async spinJustStarted(): Promise<void> {
    Log.i(`[3DAnimationAdapter] spinJustStarted.`);

    const r = Math.floor(Math.random() * 4);

    if (r === 0) {
      Mask.wink();
    } else if (r === 1) {
      Mask.winkLeft();
    } else if (r === 2) {
      Mask.winkRight();
    } else {
      Mask.blink();
    }

    return Promise.resolve();
  }

  /**
   * WIN COUNT UP
   */

  // public async winValueShow(): Promise<void> {}

  // public async winValueUpdate(): Promise<void> {}

  /**
   * FREE SPINS
   */

  public async freeSpinsIntro(): Promise<void> {
    Log.i(`[3DAnimationAdapter] freeSpinsIntro`);

    Volcano.startVolcanoFire();

    await ShaderCreator.setNight(true);
    await Promise.resolve();
  }

  public async freeSpinsExit(): Promise<void> {
    Log.i(`[3DAnimationAdapter] freeSpinsExit`);

    Volcano.startVolcanoPuff();

    await ShaderCreator.setNight(false);
    await Promise.resolve();
  }
}
