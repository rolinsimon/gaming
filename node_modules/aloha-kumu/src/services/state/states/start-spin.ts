import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { registry } from '@kumu/registry/registry';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import {
  CommsEvent,
  OutgoingVendorEvent,
} from '@kumu/services/services-enums';
import { IStartSpinStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class StartSpinState extends State<IStartSpinStateProps> {
  protected reels: ReelsComponent;
  protected i18n: i18nService;
  protected gameSettings: GameSettingsService;

  constructor(props: IStartSpinStateProps) {
    super(props);
    this.reels = registry.getComponent(ReelsComponent);
    this.i18n = registry.getService(i18nService);
    this.gameSettings = registry.getService(GameSettingsService);
  }
  public async onEnter(): Promise<void> {
    if (!this.properties.freeSpin && !this.properties.bonusBuy) {
      this.commsService.sendRequest({ kumu: { action: KumuAction.wager } });
    }

    if (this.properties.freeSpin) {
      this.startFreeSpin();
    } else {
      this.setWinAmountToZero();
    }

    // simulate incoming comms response to trigger spin stop
    if (this.properties.bonusBuy || this.properties.freeSpin) {
      this.simulateCommsResponse();
    }

    this.complete();
  }

  protected startFreeSpin(): void {
    this.reels.spin();

    const wager = this.getCurrentWagerResponse();

    this.eventsService.router.emit(OutgoingVendorEvent.onFeatureRoundStarted, {
      uistate: 'freespins',
      gameMode: wager.getCurrentFeatureId(),
    });
    this.eventsService.router.emit(OutgoingVendorEvent.onFeatureUpdateCounter, {
      counterValue: wager.getFreeSpinsRemainingPreSpin(),
      counterLabel: this.i18n.get('free_spins_uc'),
    });
  }

  protected setWinAmountToZero(): void {
    this.gameSettings.getFinancial().setWin(0);
  }

  protected simulateCommsResponse(): void {
    this.eventsService.router.emit(
      CommsEvent.onDataIn,
      this.commsService.gameSession().current().response
    );
  }
}
