import { DefaultAnimationAdapter } from '@kumu/components/animation-adapter/default-animation-adapter';
import {
KumuStates
} from '@kumu/core-enums';
import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { registry } from '@kumu/registry/registry';
import { CommsService } from '@kumu/services/comms/comms-service';
import { KumuWagerResponse } from '@kumu/services/comms/data/kumu-wager-response';
import { StateServiceEvent } from '@kumu/services/services-enums';

/**
 * Text that display the counter of Free spins
 */
export class UIFreespinsController extends HtmlDualDiv {
  protected comms: CommsService;
  protected anims: DefaultAnimationAdapter;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);

    this.comms = registry.getService(CommsService);
    this.anims = registry.getComponent(DefaultAnimationAdapter);
    this.addEventListeners();
  }

  /**
   * Add actions on freespin events
   */
  protected addEventListeners(): void {
    this.eventsService.router.on(
      StateServiceEvent.onEnterState,
      (stateName: string) => {
        if (
          stateName === KumuStates.FREE_SPINS_AWARD ||
          stateName === KumuStates.FREE_SPINS_EXTRA ||
          stateName === KumuStates.START_FREE_SPINS ||
          stateName === KumuStates.FREE_SPINS_END
        ) {
          const wager = <KumuWagerResponse>(
            this.comms.gameSession().current().response
          );
          this.updateFreespin(
            wager.getFreeSpinsRemainingPostSpin(),
            wager.getFreeSpinsTotal()
          );
        }
      }
    );
  }

  /**
   * Update the amounts of the FS counter
   * @param remaining - Number of remaining FS
   * @param fsTotal - Number of total FS won
   */
  protected updateFreespin(remaining: number, fsTotal: number): void {
    this.changeDivText(`${remaining}/${fsTotal}`);
    this.anims.freeSpinsShowMeter({ showMeter: true, remaining });
  }
}
