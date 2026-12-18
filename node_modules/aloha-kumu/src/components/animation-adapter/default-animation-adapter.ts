import { AbstractAnimationAdapter } from '@kumu/components/animation-adapter/abstract-animation-adapter';
import {
  KumuAnimAdapterActivationStationsData,
  KumuAnimAdapterAnticipationData,
  KumuAnimAdapterFreeSpinsData,
  KumuAnimAdapterFreeSpinsTrailData,
  KumuAnimAdapterGambleChoiceData,
  KumuAnimAdapterMaxWinData,
  KumuAnimAdapterMultipliersData,
  KumuAnimAdapterRemoveRoyalsData,
  KumuAnimAdapterWinCeremonyShowData,
  KumuAnimAdapterWinCeremonyUpdateData,
  KumuAnimAdapterWinValueData,
} from '@kumu/components/animation-adapter/animation-adapter-interfaces';
import { HtmlOverlayComponent } from '@kumu/components/html/overlay/html-overlay-component';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { IBaseSymbolBehaviourProps } from '@kumu/components/reels/symbol/behaviours/base-symbol-behaviour';
import { KumuSymbolBehaviourName } from '@kumu/components/reels/symbol/symbol-props';
import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { KumuPopups } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { KumuCardResult } from '@kumu/services/comms/data/wins/kumu-card-win';
import { KumuPackLuckWin } from '@kumu/services/comms/data/wins/kumu-pack-luck-win';
import {
  KumuGambleResponse,
  KumuWheelData,
} from '@kumu/services/comms/schema/response/kumu-wager-feature-schema';
import { KumuMultiplierSymbolPosition } from '@kumu/services/comms/schema/response/kumu-wager-response-data-schema';
import { EventsService } from '@kumu/services/events/events-service';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { SpinBehavior } from '@kumu/services/game-settings/spin-behavior';
import { StateServiceEvent } from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import { Log } from '@kumu/utils';
import { PopupDefaultContent } from '../html/popup/popup-default-content';
import { KumuReelType } from '../reels/reels-props';

export class DefaultAnimationAdapter extends AbstractAnimationAdapter {
  /** EventsService {@link EventsService}*/
  declare protected eventsService: EventsService;
  /** StateService {@link StateService}*/
  protected stateService: StateService;
  /** spin behavior from GameSettingsService {@link SpinBehavior} */
  protected spinBehavior: SpinBehavior;
  protected winCeremony: BaseWinCeremony;

  public init(): void {
    this.eventsService = registry.getService(EventsService);

    this.winCeremony = registry.getComponent(BaseWinCeremony);
    this.stateService = registry.getService(StateService);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.spinBehavior = gameSettingsService.getSpinBehavior();
  }
  /**
   * Trigger a symbol animation/behaviour
   *
   * @param position - The symbols positio on the reels
   * @param behaviourName - The name of the behaviour to execute
   * @param overrideProps - Any supporting data
   */
  public async symbolExecuteBehaviour<
    N extends KumuSymbolBehaviourName = KumuSymbolBehaviourName,
    T extends IBaseSymbolBehaviourProps = IBaseSymbolBehaviourProps,
  >(
    position: KumuMultiplierSymbolPosition,
    behaviourName: N,
    overrideProps?: T,
  ): Promise<void> {
    const symbol = registry
      .getComponent(ReelsComponent)
      .getReel(
        position.position.reelType as KumuReelType,
        position.position.reelIndex,
      )
      .getSymbol(position.position.symbolIndex);
    await symbol.executeBehaviour(behaviourName, overrideProps);
  }

  public async showHighlights(
    positions: KumuMultiplierSymbolPosition[],
  ): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] showHighlights not implemented.`,
      positions,
    );
  }

  /**
   * GAME INTRO
   */
  public async sceneSkipGameIntro(): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] sceneSkipGameIntro not implemented.`);
  }

  public async sceneShowGameIntro(): Promise<void> {
    await this.getPopupInstance(KumuPopups.INTRO).show();
  }
  protected getPopupInstance(popupType: KumuPopups): PopupDefaultContent {
    const PopupClass = registry.getClass<PopupDefaultContent>(popupType);

    return new PopupClass();
  }

  /**
   * FREE SPINS
   */
  public async freeSpinsAward(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] freeSpinsAward not implemented.`, data);
    await this.getPopupInstance(KumuPopups.START_FREE_SPINS).show();
  }

  public async freeSpinsEnd(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] freeSpinsEnd not implemented.`, data);
    await this.getPopupInstance(KumuPopups.END_FREE_SPINS).show();
  }

  public async freeSpinsIntro(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] freeSpinsIntro not implemented.`, data);
  }

  public async freeSpinsExtra(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] freeSpinsExtra not implemented.`, data);
  }

  public async freeSpinsExit(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] freeSpinsExit not implemented.`, data);
  }

  public async freeSpinsShowMeter(
    data: Partial<KumuAnimAdapterFreeSpinsData>,
  ): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] freeSpinsShowMeter not implemented.`,
      data,
    );
  }

  public async sceneShowFreeSpinsTrail(
    data: KumuAnimAdapterFreeSpinsTrailData,
  ): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] sceneShowFreeSpinsTrail not implemented.`,
      data,
    );
  }

  public async sceneClearFreeSpinsTrail(): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] sceneClearFreeSpinsTrail not implemented.`,
    );
  }

  /**
   * ANTICIPATION
   */
  public async showAnticipation(
    data: KumuAnimAdapterAnticipationData,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] showAnticipation not implemented.`, data);
  }

  /**
   * ACTIVATION STATIONS
   */
  public async animateActivationStations(
    data: KumuAnimAdapterActivationStationsData,
  ): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] animateActivationStations not implemented.`,
      data,
    );
  }

  /**
   * ROYAL REMOVALS
   */
  public async sceneRemoveRoyals(
    data: KumuAnimAdapterRemoveRoyalsData,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] sceneRemoveRoyals not implemented.`, data);
  }

  public async sceneClearRoyals(): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] sceneClearRoyals not implemented.`);
  }

  /**
   * MULTIPLIERS
   */
  public async sceneShowMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] sceneShowMultipliers not implemented.`,
      data,
    );
  }

  public async sceneApplyMultipliers(
    data: KumuAnimAdapterMultipliersData,
  ): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] sceneApplyMultipliers not implemented.`,
      data,
    );
  }

  public async sceneClearMultipliers(): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] sceneClearMultipliers not implemented.`);
  }

  /**
   * MAX WIN
   */
  public async showMaxWin(
    data: Partial<KumuAnimAdapterMaxWinData>,
  ): Promise<void> {
    Log.i('[DefaultAnimationAdapter] showMaxWin', data.amount);
    await this.getPopupInstance(KumuPopups.MAX_WIN).show();
  }

  /**
   * WIN CEREMONY
   */
  public async winValueShow(
    data: Partial<KumuAnimAdapterWinValueData>,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] winValueShow not implemented.`, data);
  }

  public async winValueUpdate(
    data: Partial<KumuAnimAdapterWinValueData>,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] winValueUpdate not implemented.`, data);
  }

  /**
   * WIN CEREMONY
   */
  public async winCeremonyShow(
    data: KumuAnimAdapterWinCeremonyShowData,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] winCeremonyShow not implemented.`, data);
  }

  public async winCeremonyUpdate(
    data: KumuAnimAdapterWinCeremonyUpdateData,
  ): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] winCeremonyUpdate not implemented.`, data);
  }

  public async sceneBeforeTransformation(): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] sceneBeforeTransformation not implemented.`,
    );
  }
  public async sceneAfterTransformation(): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] sceneAfterTransformation not implemented.`,
    );
  }

  public async showWheel(data: KumuWheelData): Promise<void> {
    Log.i('[DefaultAnimationAdapter] showWheel', data.prizeMultiplier);
  }

  public async showWheelPopup(): Promise<void> {
    Log.i('[DefaultAnimationAdapter] showWheel');
    await this.getPopupInstance(KumuPopups.MAX_WHEEL_WIN).show();
  }

  public async showGambleChoice(
    data: Partial<KumuAnimAdapterGambleChoiceData>,
  ): Promise<void> {
    void data;
    await this.getPopupInstance(KumuPopups.GAMBLE_CHOICE).show();
  }

  public async showGamble(data: KumuGambleResponse): Promise<void> {
    Log.i('[DefaultAnimationAdapter] showGamble', data);
    // await this.waitForOverlayContinue();
  }

  public async hideGamble(): Promise<void> {
    Log.i('[DefaultAnimationAdapter] hideGamble');
    // await this.waitForOverlayContinue();
  }

  protected async waitForOverlayContinue(): Promise<void> {
    const overlay = registry.getComponent(HtmlOverlayComponent);
    await new Promise<void>((resolve) => {
      this.eventsService.router.once(
        StateServiceEvent.onOverlayContinueClick,
        () => resolve(),
      );
      void overlay.show({
        opacity: 0.45,
        continue: true,
        duration: 0.3,
        delay: 0,
      });
    });
  }

  /**
   * PackLuck
   */
  public async animatePackLuck(
    packLuckData: KumuPackLuckWin,
    cardsData: KumuCardResult[],
  ): Promise<void> {
    Log.d(
      `[DefaultAnimationAdapter] animatePackLuck not implemented.`,
      packLuckData,
      cardsData,
    );
  }

  /**
   * Card
   */
  public async animateCardLuck(data: KumuCardResult[]): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] animateCardLuck not implemented.`, data);
  }

  public async spinJustStarted(): Promise<void> {
    Log.d(`[DefaultAnimationAdapter] spinJustStarted not implemented.`);
  }
}
