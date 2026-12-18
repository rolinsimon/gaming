import { registry } from '@kumu/registry/registry';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { IStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export interface IFreeSpinsEndStateProps extends IStateProps {
  skipPopup?: boolean;
}

export class FreeSpinsEndState extends State<IFreeSpinsEndStateProps> {
  // protected popupInstance: HtmlPopupDefaultContent;

  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    const awarded = wager.getFreeSpinsTotal();
    const nTotalWin = wager.getTotalWin();
    const localisation = registry.getService(LocalisationService);
    const totalWin = localisation.toMoney(nTotalWin);

    const { skipPopup } = this.properties;
    if (skipPopup !== true) {
      await this.animationAdapter.freeSpinsEnd({ awarded, totalWin });
    }
    await this.animationAdapter.freeSpinsExit({ totalWin });

    this.complete();
  }
}
