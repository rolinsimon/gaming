import gsap from 'gsap';

import {
  Container,
  FillGradient,
  GradientOptions,
  Rectangle,
  Text,
} from 'pixi.js';

import { isObject, promiseChain, promiseDelay, promiseWrap } from '@kumu/utils';

import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { KumuBigWinTier } from '@kumu/components/win-ceremony/base/base-win-ceremony-interfaces';
import {
  defaultStandardWinCeremonyProps,
  IStandardWinCeremonyProps,
} from '@kumu/components/win-ceremony/standard/standard-win-ceremony-props';
import { FadeIn } from '@kumu/global/scenes/transitions/fade-in';
import { FadeOut } from '@kumu/global/scenes/transitions/fade-out';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { Financial } from '@kumu/services/game-settings/financial';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { WinCeremonyEvent } from '@kumu/services/services-enums';

export class StandardWinCeremonyComponent extends BaseWinCeremony<IStandardWinCeremonyProps> {
  protected defaultProperties: IStandardWinCeremonyProps =
    defaultStandardWinCeremonyProps;
  declare protected properties: IStandardWinCeremonyProps;
  protected gameSettingsService: GameSettingsService;
  protected localisation: LocalisationService;
  protected anims: DefaultAnimationAdapter;
  protected financial: Financial;
  protected i18n: i18nService;
  protected winText: Text;
  protected winValueText: Text;
  protected winValueTweenObj: { value: number; bigWinMultiplier: number };
  protected winValueTextFadeIn: FadeIn;
  protected winValueTextFadeOut: FadeOut;

  constructor(props?: DeepPartial<IStandardWinCeremonyProps>) {
    super(new Container({ label: 'StandardWinCeremony-View' }), props);
  }

  public init(): void {
    super.init();

    this.setBounds(new Rectangle(0, 0, 1920, 1080));

    this.gameSettingsService = registry.getService(GameSettingsService);
    this.localisation = registry.getService(LocalisationService);
    this.financial = this.gameSettings.getFinancial();
    this.i18n = registry.getService(i18nService);

    this.anims = registry.getComponent(DefaultAnimationAdapter);

    this.createWinText();
    this.createWinValue();

    this.winValueTextFadeIn = new FadeIn(this.winValueText);

    this.winValueTextFadeOut = new FadeOut(this.winValueText);

    this.reset();
  }

  /**
   * @override
   */
  public reset(): void {
    this.winValueTweenObj = { value: 0, bigWinMultiplier: 0 };
    this.winText.text = this.i18n.get(this.properties.winText.i18nKey);
    registry
      .getComponent(DefaultAnimationAdapter)
      .winValueUpdate({ amountTo: 0 });
  }

  public isBigWin(amount: number): boolean {
    const totalBet = this.financial.getTotalBet();
    for (let i = 0; i < this.properties.bigWinTiers.length; i++) {
      if (amount >= this.properties.bigWinTiers[i].multiplier * totalBet) {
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
    duration: number = 0.5,
  ): Promise<void> {
    if (show) {
      this.winValueTextFadeIn.setProps({ duration });
      await this.winValueTextFadeIn.play();
    } else {
      this.winValueTextFadeOut.setProps({ duration });
      await this.winValueTextFadeOut.play();
    }
  }

  /**
   * @override
   */
  public updateWinValue(amount: number): void {
    this.winValueText.text = this.localisation.toCurrency(amount);
  }

  /**
   * @override
   */
  public async showIndividualWin(
    amount: number,
    duration: number = 1,
    finalDelay: number = 1,
  ): Promise<void> {
    await promiseChain([
      () => this.showWinValue(true, 0.1),
      () => this.countup(amount, duration, null, 0),
      () => promiseDelay(finalDelay),
      () => this.showWinValue(false, 1),
    ]);
  }

  /**
   * @override
   */
  public async showAdditionalWin(
    amount: number,
    duration: number = 1,
    finalDelay: number = 1,
  ): Promise<void> {
    const promises = [
      () => this.countup(this.winValueTweenObj.value + amount, duration),
      () => promiseDelay(finalDelay),
    ];
    if (this.winValueText.alpha !== 1) {
      promises.unshift(() => this.showWinValue(true, 0.1));
    }
    await promiseChain(promises);
  }

  /**
   * @override
   */
  public async showCeremony(
    amount: number,
    duration: number = 1,
    finalDelay: number = 1,
  ): Promise<void> {
    await promiseChain([
      () =>
        promiseWrap(() => {
          this.eventsService.router.emit(WinCeremonyEvent.onWinCeremonyStart);
        }),
      () => this.showWinValue(true, 0.1),
      () => this.countupCeremony(amount, duration, null, 0),
      () => promiseDelay(finalDelay),
      () => this.showWinValue(false, 1),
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
    ease: gsap.EaseString = 'none',
    from: number = this.winValueTweenObj.value,
  ): Promise<void> {
    await new Promise((resolve: (value?: void) => void) => {
      gsap.fromTo(
        this.winValueTweenObj,
        { value: from },
        {
          value: to,
          duration,
          ease,
          onStart: () =>
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueStart,
              to,
            ),
          onUpdate: () => this.winCountupValueUpdate(),
          onComplete: () => {
            resolve();
            this.eventsService.router.emit(WinCeremonyEvent.onWinValueUpdate);
          },
        },
      );
    });
  }

  /**
   * @override
   */
  protected async countupCeremony(
    to: number,
    duration: number = 1,
    ease: gsap.EaseString = 'none',
    from: number = this.winValueTweenObj.value,
  ): Promise<void> {
    await new Promise((resolve: (value?: void) => void) => {
      gsap.fromTo(
        this.winValueTweenObj,
        { value: from },
        {
          value: to,
          duration,
          ease,
          onStart: () =>
            this.eventsService.router.emit(
              WinCeremonyEvent.onWinValueStart,
              to,
            ),
          onUpdate: () => this.winCountupValueUpdate(true),
          onComplete: () => {
            resolve();
            this.eventsService.router.emit(WinCeremonyEvent.onWinValueUpdate);
          },
        },
      );
    });
  }

  protected winCountupValueUpdate(showAnimations: boolean = false): void {
    for (let i = this.properties.bigWinTiers.length - 1; i >= 0; i--) {
      const comparisonTier = this.properties.bigWinTiers[i];
      if (
        this.winValueTweenObj.value >=
        comparisonTier.multiplier * this.financial.getTotalBet()
      ) {
        if (
          this.winValueTweenObj.bigWinMultiplier !== comparisonTier.multiplier
        ) {
          this.winValueTweenObj.bigWinMultiplier = comparisonTier.multiplier;

          this.eventsService.router.emit(WinCeremonyEvent.onBigWinTierReached, {
            index: i,
            tier: comparisonTier,
          });

          if (showAnimations) {
            this.winCountupTierChange(comparisonTier);
          }
        }
        break;
      }
    }

    this.anims.winValueUpdate({
      amountTo: this.winValueTweenObj.value,
    });

    this.eventsService.router.emit(
      WinCeremonyEvent.onWinValueUpdate,
      this.winValueTweenObj.value,
    );
  }

  public winCountupTierChange(tier: KumuBigWinTier): void {
    this.winText.text = this.i18n.get(tier.i18nKey);
  }

  protected createWinText(): void {
    const { label, x, y, i18nKey, textOptions } = this.properties.winText;

    if (isObject(textOptions.style.fill)) {
      textOptions.style.fill = new FillGradient(
        textOptions.style.fill as GradientOptions,
      );
    }

    this.winText = new Text({
      label,
      text: this.i18n.get(i18nKey),
      ...textOptions,
    });

    this.winText.label = label;
    this.winText.position.set(x, y);
    this.view.addChild(this.winText);
  }

  protected createWinValue(): void {
    const { label, x, y, textOptions } = this.properties.winValue;
    this.winValueText = new Text({
      label,
      text: 0, //this.localisation.toCurrency(0),
      ...textOptions,
    });
    this.winValueText.position.set(x, y);
    this.view.addChild(this.winValueText);
  }
}
