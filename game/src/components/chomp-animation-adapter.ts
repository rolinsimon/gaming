import gsap from 'gsap';
import CustomEase from 'gsap/CustomEase';

gsap.registerPlugin(CustomEase);

import {
  KumuAnimAdapterActivationStationsData,
  KumuAnimAdapterFreeSpinsData,
  KumuAnimAdapterGambleChoiceData,
  KumuAnimAdapterMaxWinData,
  KumuAnimAdapterMultipliersData,
} from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { deepMerge, Log } from '@kumu/utils';

import { IChompFsSpinePopupProps } from '@game/components/chomp-fs-spine-popup';
import { chompFsEndProps } from '@game/setup/props/chomp-fs-end-props';
import { chompFsExtraProps } from '@game/setup/props/chomp-fs-extra-props';
import { chompFsStartProps } from '@game/setup/props/chomp-fs-start-props';
import { chompGambleChoiceProps } from '@game/setup/props/chomp-gamble-choice-props';
import { chompIntroProps } from '@game/setup/props/chomp-intro-props';
import { chompWheelTriggerProps } from '@game/setup/props/chomp-wheel-triggered-props';
import { KumuPopups } from '@kumu/core-enums';
import { OutgoingVendorEvent } from '@kumu/services/services-enums';

export class ChompAnimationAdapter extends DefaultAnimationAdapter {
  public async openTotemMouth(): Promise<void> {
    Log.d(`[ChompAnimationAdapter] showAnticipation not implemented.`);
  }

  public async animateActivationStations(
    data: KumuAnimAdapterActivationStationsData,
  ): Promise<void> {
    Log.d(
      `[ChompAnimationAdapter] animateActivationStations not implemented.`,
      data,
    );
  }

  public async sceneShowMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void> {
    Log.d(
      `[ChompAnimationAdapter] sceneShowMultipliers not implemented.`,
      data,
    );
  }

  public async sceneApplyMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void> {
    Log.d(
      `[ChompAnimationAdapter] sceneShowMultipliers not implemented.`,
      data,
    );
  }

  public async sceneClearMultipliers(): Promise<void> {
    Log.d(`[ChompAnimationAdapter] sceneShowMultipliers not implemented.`);
  }

  /** Moves the view back from a wheel to the mask. */
  public async returnToMask(): Promise<void> {
    Log.d(`[ChompAnimationAdapter] returnToMask not implemented.`);
  }

  public async sceneShowGameIntro(): Promise<void> {
    await new Promise<void>((resolve: () => void) => {
      this.getPopupInstance(KumuPopups.INTRO).show(
        () => resolve(),
        chompIntroProps,
      );
    });
  }

  public async showWheelPopup(): Promise<void> {
    Log.i('[DefaultAnimationAdapter] showWheelPopup');
    await new Promise<void>((resolve: () => void) => {
      this.getPopupInstance(KumuPopups.MAX_WHEEL_WIN).show(
        () => resolve(),
        deepMerge(chompWheelTriggerProps, {}),
      );
    });
  }

  public async freeSpinsAward(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    await new Promise<void>((resolve: () => void) => {
      this.getPopupInstance(KumuPopups.START_FREE_SPINS).show(
        () => resolve(),
        deepMerge(chompFsStartProps, {
          featureName: data.featureName,
          awarded: data.awarded,
        }),
      );
    });
  }

  public async freeSpinsExtra(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    await new Promise<void>((resolve: () => void) => {
      this.getPopupInstance(KumuPopups.EXTRA_FREE_SPINS).show(
        () => resolve(),
        deepMerge(chompFsExtraProps, {
          awarded: data.awarded,
        }),
      );
    });
  }

  public async freeSpinsEnd(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    await new Promise<void>((resolve: () => void) => {
      this.getPopupInstance(KumuPopups.END_FREE_SPINS).show(
        () => resolve(),
        deepMerge(chompFsEndProps, {
          awarded: data.awarded,
          totalWin: data.totalWin,
        }),
      );
    });
  }

  public async showGambleChoice(
    data: Partial<KumuAnimAdapterGambleChoiceData>,
  ): Promise<void> {
    await new Promise<void>((resolve: () => void) => {
      const popup = this.getPopupInstance(KumuPopups.GAMBLE_CHOICE);
      const choose = async (action: 'safe' | 'risk'): Promise<void> => {
        await popup.hide();
        if (!data.scenarioAlreadyGambled) {
          this.eventsService.router.emit(OutgoingVendorEvent.onBetContinue, {
            action,
          });
        } else {
          data.continueFunction();
        }
      };
      popup.show(
        () => resolve(),
        deepMerge(chompGambleChoiceProps, {
          amountFrom: data.amountFrom,
          callbackCollect: (): void => {
            void choose('safe');
          },
          callbackGamble: (): void => {
            void choose('risk');
          },
        }),
      );
    });
  }

  public async hideGamble(): Promise<void> {
    await this.returnToMask();
  }

  public async showMaxWin(
    data: Partial<KumuAnimAdapterMaxWinData>,
  ): Promise<void> {
    const props: DeepPartial<IChompFsSpinePopupProps> = {
      mode: 'maxWin',
      totalWin: data.amount,
    };
    await this.getPopupInstance(KumuPopups.MAX_WIN).show(undefined, props);
  }

  protected async playTotemChomp(
    phase: 'close' | 'open',
    intensity: 'chilli' | 'normal' = 'normal',
  ): Promise<void> {
    Log.d(
      `[ChompAnimationAdapter] playTotemChomp not implemented.`,
      phase,
      intensity,
    );
  }
}
