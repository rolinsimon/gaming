import { BaseWinCeremony } from '@kumu/components/win-ceremony/base/base-win-ceremony';
import { registry } from '@kumu/registry/registry';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { KumuAction } from '@kumu/services/comms/schema/request/kumu-action-data';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { IncomingVendorEvent } from '@kumu/services/services-enums';
import { IShowGambleStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';
import { promiseDelay } from '@kumu/utils';

export class ShowGambleState extends State<IShowGambleStateProps> {
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();

    this.eventsService.router.once(
      IncomingVendorEvent.betContinueAccepted,
      () => {
        this.continueAfterChoiceResponse(wager);
      },
    );

    const localisation = registry.getService(LocalisationService);
    const totalWin = localisation.toMoney(wager.gamble.request.amountFrom);
    await this.animationAdapter.showGambleChoice({
      amountFrom: totalWin,
      scenarioAlreadyGambled: wager.gamble.response !== undefined,
      continueFunction: () => {
        this.continueAfterChoiceResponse(wager);
      },
    });
  }

  protected async continueAfterChoiceResponse(wager: KumuWagerResponse) {
    if (wager.gamble.response === undefined) {
      await this.commsService.sendRequest({
        kumu: { action: KumuAction.gamble, wager: wager },
      });
    }
    const amountFrom = wager.gamble.request.amountFrom;
    const { amountTo, isGambleWin } = wager.gamble.response;

    if (amountFrom !== amountTo) {
      await this.animationAdapter.showGamble({
        amountFrom,
        amountTo,
        isGambleWin,
      });
      await this.payGamble(amountFrom, amountTo);
      await this.animationAdapter.hideGamble();
    } else if (amountTo !== 0) {
      await this.payGamble(amountFrom, amountTo);
    }
    this.complete();
  }

  /** Swaps the gambled amount for the result on the round win and balance. */
  protected async payGamble(amountFrom: number, amountTo: number) {
    const financial = registry.getService(GameSettingsService).getFinancial();
    void financial.updateWin(amountTo);
    void financial.updateBalance(
      Number((financial.getBalance() - amountFrom + amountTo).toFixed(2)),
    );

    const winCeremony = registry.getComponent(BaseWinCeremony);
    if (amountTo !== 0) {
      winCeremony.reset();
      await winCeremony.showCeremony(amountTo);
    } else {
      await promiseDelay(1);
    }
  }
}
