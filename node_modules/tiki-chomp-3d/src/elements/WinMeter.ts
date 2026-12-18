import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

import { KumuAnimAdapterWinValueData } from "@kumu/components/animation-adapter/animation-adapter-interfaces";
import { EventsService } from "@kumu/services/events/events-service";
import { WinCeremonyEvent } from "@kumu/services/services-enums";
import { registry } from "@kumu/registry/registry";
import { GameSettingsService } from "@kumu/services/game-settings/game-settings-service";

import { FCU_TN } from "@3d/babylon-types";
import { Counter } from "./Counter";
import { KillAnimations } from "@3d/creators/animation-creator";

export const WIN_MEETER_POSITION_Y_IN = -3;
const WIN_MEETER_POSITION_Y_OUT = 0;
const WIN_MEETER_SCALE_IN = 1;
const WIN_MEETER_SCALE_OUT = 0;

const WIN_MEETER_POSITION_X = -0.5;
const WIN_MEETER_POSITION_Z = 0;

export class WinMeter {
  static initialized = false;

  static tn: TransformNode;
  static counter: Counter;

  static value: number = 0;
  static valueEnd: number = 0;

  static animations: Array<gsap.core.Tween> = [];

  static onOffValue: boolean = false;

  /** EventsService {@link EventsService}*/
  static eventsService: EventsService;

  static async setEnabled(enabled: boolean): Promise<void> {
    WinMeter.tn.setEnabled(enabled);
  }

  static async create(): Promise<void> {
    WinMeter.tn = new TransformNode(FCU_TN.counter);
    WinMeter.eventsService = registry.getService(EventsService);

    WinMeter.tn.billboardMode = 7;

    WinMeter.tn.position = new Vector3(
      WIN_MEETER_POSITION_Y_OUT,
      WIN_MEETER_POSITION_X,
      WIN_MEETER_POSITION_Z,
    );

    WinMeter.counter = new Counter(`${FCU_TN.counter}`, 3);

    await WinMeter.counter.initialize();

    WinMeter.counter.setScale(1.8);
    WinMeter.counter.setPosition(0, 0, -12);
    WinMeter.counter.setRotation(0, 180, 0);
    WinMeter.counter.setParent(WinMeter.tn);

    WinMeter.initialized = true;

    WinMeter.setEnabled(false);

    WinMeter.reset();
  }

  static reset(): void {
    WinMeter.value = 0;
    WinMeter.valueEnd = 0;

    KillAnimations(WinMeter.animations);
    WinMeter.animations.length = 0;

    WinMeter.tn.position.x = WIN_MEETER_POSITION_Y_OUT;
    WinMeter.setEnabled(false);
  }

  static async set(value: number): Promise<void> {
    if (!WinMeter.initialized) {
      return;
    }

    WinMeter.value = value;
    WinMeter.valueEnd = value;

    WinMeter.counter.set(value);
  }

  static update(data: Partial<KumuAnimAdapterWinValueData>): Promise<void> {
    return new Promise((resolve: () => void) => {
      if (!WinMeter.initialized) {
        return resolve();
      }

      const delay = 0.3;
      const duration = 0.7;

      const { amountFrom, amountTo, animate } = data;
      const countDuration = data.duration ?? duration;

      if (!amountTo) {
        return resolve();
      }

      WinMeter.valueEnd = amountTo;

      WinMeter.counter.set(amountFrom ?? 0);
      WinMeter.counter.update(
        amountTo,
        amountFrom,
        countDuration,
        delay,
        animate,
      );

      const gameSettingsService = registry.getService(GameSettingsService);
      const spinBehavior = gameSettingsService.getSpinBehavior();
      const isTurboMode = spinBehavior.isTurboActived();

      KillAnimations(WinMeter.animations);
      WinMeter.animations.length = 0;

      WinMeter.animations.push(
        gsap.to(WinMeter.tn.scaling, {
          x: WIN_MEETER_SCALE_IN,
          y: WIN_MEETER_SCALE_IN,
          z: WIN_MEETER_SCALE_IN,
          duration: isTurboMode ? duration * 0.2 : duration * 0.5,
          ease: "power.inOut",
        }),
        gsap.to(WinMeter.tn.position, {
          x: WIN_MEETER_POSITION_Y_IN,
          duration: isTurboMode ? duration * 0.2 : duration * 0.5,
          ease: "power.inOut",
          onStart: () => {
            WinMeter.eventsService.router.emit(
              WinCeremonyEvent.onWinValueStart,
            );
          },
          onComplete: () => {
            WinMeter.eventsService.router.emit(
              WinCeremonyEvent.onWinValueComplete,
            );
            resolve();
          },
          onInterrupt: () => {
            resolve();
          },
        }),
      );
    });
  }

  static async onOff(on = false, duration: number = 0.7): Promise<void> {
    if (!WinMeter.initialized) {
      return;
    }

    WinMeter.onOffValue = on;

    return new Promise((resolve: () => void) => {
      KillAnimations(WinMeter.animations);

      const gameSettingsService = registry.getService(GameSettingsService);
      const spinBehavior = gameSettingsService.getSpinBehavior();
      const isTurboMode = spinBehavior.isTurboActived();

      WinMeter.animations.push(
        gsap.to(WinMeter.tn.scaling, {
          x: on ? WIN_MEETER_SCALE_IN : WIN_MEETER_SCALE_OUT,
          y: on ? WIN_MEETER_SCALE_IN : WIN_MEETER_SCALE_OUT,
          z: on ? WIN_MEETER_SCALE_IN : WIN_MEETER_SCALE_OUT,
          duration: isTurboMode ? duration * 0.3 : duration,
          ease: on ? "back.out(4)" : "power1.inOut",
        }),

        gsap.to(WinMeter.tn.position, {
          x: on ? WIN_MEETER_POSITION_Y_IN : WIN_MEETER_POSITION_Y_OUT,
          duration: isTurboMode ? duration * 0.3 : duration,
          ease: on ? "back.out(4)" : "power1.inOut",
          onStart: () => {
            WinMeter.setEnabled(true);
          },
          onComplete: () => {
            WinMeter.setEnabled(on);
            if (!on) {
              WinMeter.set(0);
            }
            resolve();
          },
          onInterrupt: () => {
            resolve();
          },
        }),
      );
    });
  }
}
