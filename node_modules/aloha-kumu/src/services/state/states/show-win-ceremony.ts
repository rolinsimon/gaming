import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { registry } from '@kumu/registry/registry';
import { Autoplay } from '@kumu/services/game-settings/autoplay';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { IStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class ShowWinCeremonyState<
  P extends IStateProps = IStateProps,
> extends State {
  protected autoplay: Autoplay;
  protected winCeremony: BaseWinCeremony;

  constructor(props: P) {
    super(props);
    this.winCeremony = registry.getComponent(BaseWinCeremony);

    const gameSettingsService = registry.getService(GameSettingsService);
    this.autoplay = gameSettingsService.getAutoplay();
  }

  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    const totalWin = wager.getTotalWin();

    if (totalWin > 0) {
      await this.playWin(totalWin);
    }

    if (this.autoplay.hasAutoplay() === false) {
      this.complete();
    } else {
      this.autoplay.consumeAutoplay();
      await this.winCeremony.showWinValue(false, 0.1);
      this.winCeremony.reset();
      this.alternate();
    }

    this.eventsService.router.emit(OutgoingVendorEvent.onDisplayResult);
  }

  protected async playWin(totalWin: number): Promise<void> {
    if (this.winCeremony.isBigWin(totalWin)) {
      await this.winCeremony.showWinValue(false, 0.1);
      await this.winCeremony.showCeremony(totalWin);
    } else {
      await this.winCeremony.showIndividualWin(totalWin);
    }
  }
}
