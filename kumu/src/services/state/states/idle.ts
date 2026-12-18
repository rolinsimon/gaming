import { UIComponent } from '@kumu/components/html/ui/ui-component';
import { KumuUiButton } from '@kumu/components/html/ui/ui-component-enums';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { BaseReel } from '@kumu/components/reels/reels/base/base-reel';
import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { registry } from '@kumu/registry/registry';
import { MathAnalysisService } from '@kumu/services/debug-tool/math-analysis/math-analysis-service';
import { Autoplay } from '@kumu/services/game-settings/autoplay';
import { BuyBonus } from '@kumu/services/game-settings/buy-bonus';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { SpinBehavior } from '@kumu/services/game-settings/spin-behavior';
import {
  IncomingVendorEvent,
  OutgoingVendorEvent,
} from '@kumu/services/services-enums';
import { IStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { Log } from '@kumu/utils';

export class IdleState<P extends IStateProps = IStateProps> extends State {
  protected winCeremony: BaseWinCeremony;
  protected ui: UIComponent;
  /** Autoplay from GameSettingsService {@link Autoplay} */
  protected autoplay: Autoplay;
  /** spin behavior from GameSettingsService {@link SpinBehavior} */
  declare protected spinBehavior: SpinBehavior;
  protected firstInit: boolean = true;
  protected spinTiming: number;
  protected reels: ReelsComponent;
  protected buyBonusService: BuyBonus;

  constructor(props: P) {
    super(props);
    this.winCeremony = registry.getComponent(BaseWinCeremony);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.autoplay = gameSettingsService.getAutoplay();
    this.spinBehavior = gameSettingsService.getSpinBehavior();
    this.reels = registry.getComponent(ReelsComponent);
    this.buyBonusService = registry
      .getService(GameSettingsService)
      .getBuyBonus();
  }

  public async onEnter(): Promise<void> {
    this.reels
      .getReelsArray()
      .forEach((reel) => reel.getReelStrip().allowAll());
    this.animationAdapter.freeSpinsShowMeter({
      showMeter: true,
      collected: 0,
    });

    this.addEventListeners();

    if (__DEBUG__ || __STAGING__) {
      if (!isNaN(this.spinTiming)) {
        Log.i(
          '[IdleState] Spin Time : ',
          new Date().getTime() - this.spinTiming,
        );
      }
    }
    if (this.winCeremony !== undefined) {
      this.winCeremony.showWinValue(false, 0.5).then(() => {
        this.winCeremony.updateWinValue(0);
      });
    }
    if (registry.hasComponent(UIComponent)) {
      this.ui = registry.getComponent(UIComponent);
      this.ui.show();
      this.ui.showUiButtonsAndTexts();
      this.ui.changeUiButtons(KumuUiButton.SPIN, 'button_spin');
    }

    this.spinBehavior.resetSpinSkipped();

    const reels = registry.getComponent(ReelsComponent);
    reels.getReelsArray()?.forEach((reel: BaseReel) => {
      const { type, index } = reel.getInfo();
      this.animationAdapter.showAnticipation({
        show: false,
        reelIndex: index,
        reelType: type,
      });
    });

    if (this.firstInit) {
      this.eventsService.router.emit(OutgoingVendorEvent.onGameStarted);
      this.firstInit = false;
    } else {
      this.eventsService.router.emit(OutgoingVendorEvent.onGameRoundCompleted);
    }
  }

  public async onExit(): Promise<void> {
    this.removeEventListeners();
    if (__DEBUG__ || __STAGING__) {
      this.spinTiming = new Date().getTime();
    }
    this.eventsService.router.emit(OutgoingVendorEvent.onWagerAcknowledged);
    if (this.winCeremony !== undefined) {
      this.winCeremony.reset();
      // this.winCeremony.showWinValue(false, 1).then(() => {
      //   Log.e('Ifle reset');
      // });
    }

    this.animationAdapter.sceneClearMultipliers();
    this.animationAdapter.sceneClearRoyals();

    if (this.ui) {
      if (this.autoplay.hasAutoplay() === true) {
        this.ui.hideUiButtonsAndTexts(0.5, 0, [KumuUiButton.SPIN]);
        this.ui.changeUiButtons(KumuUiButton.SPIN, 'button_stop');
      } else if (
        this.spinBehavior.isSkipAuthorised() === true &&
        this.spinBehavior.isTurboActived() === false
      ) {
        this.ui.hideUiButtonsAndTexts(0.5, 0, [KumuUiButton.SPIN]);
        this.ui.changeUiButtons(KumuUiButton.SPIN, 'button_skip');
      } else {
        this.ui.hideUiButtonsAndTexts();
      }
    }

    Promise.resolve();
  }

  protected onRoundStarted(): void {
    if (__DEBUG__ || __STAGING__) {
      if (isMathSampling()) {
        return;
      }
    }
    this.reels.spin();
    this.animationAdapter.spinJustStarted();
  }

  protected onWagerDeclined(): void {
    if (__DEBUG__ || __STAGING__) {
      if (isMathSampling()) {
        return;
      }
    }
    this.reels.inturrupt();
  }

  protected onWagerAccepted(data: {
    activeFeatureBuyData: { bonusGameId: string };
  }): void {
    if (__DEBUG__ || __STAGING__) {
      if (isMathSampling()) {
        return;
      }
    }
    const bonusGameId = data.activeFeatureBuyData?.bonusGameId;
    if (bonusGameId) {
      const bonuses = this.buyBonusService.getBonuses();
      const index = bonuses.findIndex(
        (bonus) => bonus.initNameResponse === bonusGameId,
      );
      this.buyBonusService.setCurrentFeatureIndex(index);
      this.skip();
    } else {
      this.complete();
    }
  }

  protected addEventListeners(): void {
    this.eventsService.router.on(
      IncomingVendorEvent.onRoundStarted,
      this.onRoundStarted,
      this,
    );
    this.eventsService.router.on(
      IncomingVendorEvent.onWagerAccepted,
      this.onWagerAccepted,
      this,
    );
    this.eventsService.router.on(
      IncomingVendorEvent.onWagerDeclined,
      this.onWagerDeclined,
      this,
    );
  }

  protected removeEventListeners(): void {
    this.eventsService.router.off(
      IncomingVendorEvent.onRoundStarted,
      this.onRoundStarted,
      this,
    );
    this.eventsService.router.off(
      IncomingVendorEvent.onWagerAccepted,
      this.onWagerAccepted,
      this,
    );
    this.eventsService.router.off(
      IncomingVendorEvent.onWagerDeclined,
      this.onWagerDeclined,
      this,
    );
  }
}

function isMathSampling(): boolean {
  return (
    registry.hasService(MathAnalysisService) &&
    registry.getService(MathAnalysisService).isSampling()
  );
}
