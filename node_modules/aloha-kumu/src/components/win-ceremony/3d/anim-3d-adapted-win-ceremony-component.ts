import { KumuActivationStationData } from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import {
  defaultAnim3dAdaptedWinCeremonyProps,
  IAnim3DWinCeremonyProps,
} from '@kumu/components/win-ceremony/3d/anim-3d-adapted-win-ceremony-props';
import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { registry } from '@kumu/registry/registry';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { WinCeremonyEvent } from '@kumu/services/services-enums';
import { promiseChain, promiseDelay, promiseWrap } from '@kumu/utils';

export class Anim3dAdaptedWinCeremonyComponent extends BaseWinCeremony<IAnim3DWinCeremonyProps> {
  protected defaultProperties: IAnim3DWinCeremonyProps =
    defaultAnim3dAdaptedWinCeremonyProps;
  declare protected properties: IAnim3DWinCeremonyProps;
  protected animations: DefaultAnimationAdapter;
  protected gameSettingsService: GameSettingsService;
  protected localisation: LocalisationService;
  protected anims: DefaultAnimationAdapter;
  protected financial: Financial;
  protected i18n: i18nService;
  protected winValueTweenObj: { value: number; bigWinMultiplier: number };
  protected winValueIsShowing: boolean;

  public init(): void {
    this.animations = registry.getComponent(DefaultAnimationAdapter);
    this.gameSettingsService = registry.getService(GameSettingsService);
    this.localisation = registry.getService(LocalisationService);
    this.financial = this.gameSettings.getFinancial();
    this.i18n = registry.getService(i18nService);

    this.anims = registry.getComponent(DefaultAnimationAdapter);

    this.winValueIsShowing = false;

    this.winValueTweenObj = { value: 0, bigWinMultiplier: 0 };
  }

  /**
   * @override
   */
  public reset(): void {
    this.winValueTweenObj = { value: 0, bigWinMultiplier: 0 };
    this.showWinValue(false, 0);
    this.updateWinValue(0);
  }

  public isBigWin(amount: number): boolean {
    const totalBet = this.financial.getTotalBet();
    const { bigWinTiers } = this.properties;
    for (let i = 1; i < bigWinTiers.length; i++) {
      if (amount >= bigWinTiers[i].multiplierFrom * totalBet) {
        return true;
      }
    }
    return false;
  }

  /**
   * @override
   */
  public async showWinValue(
    show: boolean = true,
    duration: number = 0.5, //eslint-disable-line
    activationStations: KumuActivationStationData[] = [],
  ): Promise<void> {
    this.winValueIsShowing = show;
    await this.anims.winValueShow({ show, activationStations });
  }

  /**
   * @override
   */
  public updateWinValue(amount: number): void {
    void this.anims.winValueUpdate({ amountTo: amount });
  }

  /**
   * @override
   */
  public async showIndividualWin(
    amount: number,
    duration: number = 0.7,
    finalDelay: number = 0.0,
    activationStations: KumuActivationStationData[] = [],
  ): Promise<void> {
    const promiseFuncs: (() => Promise<void>)[] = [
      () => this.countup(amount, duration, null, 0, activationStations),
      () => promiseDelay(finalDelay),
    ];

    if (!this.winValueIsShowing) {
      promiseFuncs.unshift(() =>
        this.showWinValue(true, 0.1, activationStations),
      );
    }

    await promiseChain(promiseFuncs);
  }

  /**
   * @override
   */
  public async showAdditionalWin(
    amount: number,
    duration: number = 0.7,
    finalDelay: number = 0.0,
    activationStations: KumuActivationStationData[] = [],
  ): Promise<void> {
    const promiseFuncs: (() => Promise<void>)[] = [
      () =>
        this.countup(
          this.winValueTweenObj.value + amount,
          duration,
          null,
          null,
          activationStations,
        ),
      () => promiseDelay(finalDelay),
    ];

    if (!this.winValueIsShowing) {
      promiseFuncs.unshift(() => this.showWinValue(true, 0.1));
    }

    await promiseChain(promiseFuncs);
  }

  /**
   * @override
   */
  public async showCeremony(
    amount: number,
    duration: number = 3, //eslint-disable-line
    finalDelay: number = 1, //eslint-disable-line
  ): Promise<void> {
    await promiseChain([
      () =>
        promiseWrap(() => {
          this.eventsService.router.emit(WinCeremonyEvent.onWinCeremonyStart);
        }),
      () => this.anims.winCeremonyShow({ show: true }),
      () => this.countupCeremony(amount, null, null, 0),
      // () => promiseDelay(finalDelay),
      () => this.anims.winCeremonyShow({ show: false }),
      () =>
        promiseWrap(() => {
          this.eventsService.router.emit(
            WinCeremonyEvent.onWinCeremonyComplete,
          );
        }),
    ]);
  }

  /**
   * @override
   */
  protected async countup(
    to: number,
    duration: number,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    ease: gsap.EaseString = 'none',
    from: number = this.winValueTweenObj.value,
    activationStations: KumuActivationStationData[] = [],
  ): Promise<void> {
    await this.animations.winValueUpdate({
      amountFrom: from,
      amountTo: to,
      animate: true,
      duration,
      activationStations,
    });
    this.winValueTweenObj.value = to;
  }

  /**
   * @override
   */
  protected async countupCeremony(
    to: number,
    duration: number,
    ease: gsap.EaseString = 'none', //eslint-disable-line
    from: number = this.winValueTweenObj.value,
  ): Promise<void> {
    const { bigWinTiers } = this.properties;
    const totalBet = this.financial.getTotalBet();

    const promiseFuncs: (() => Promise<void>)[] = [];

    for (const tier of bigWinTiers) {
      const btmThreshold = tier.multiplierFrom * totalBet;
      const topThreshold = tier.multiplierTo * totalBet;
      if (to >= btmThreshold) {
        const amountFrom = from > btmThreshold ? from : btmThreshold;
        const amountTo = to > topThreshold ? topThreshold : to;
        const portion = (amountTo - amountFrom) / to;
        const tierDuration = duration * portion;
        promiseFuncs.push(() =>
          this.anims.winCeremonyUpdate({
            amountFrom,
            amountTo,
            duration: tierDuration,
            tier: bigWinTiers.indexOf(tier),
          }),
        );
      }
    }

    await promiseChain(promiseFuncs);
  }
}
