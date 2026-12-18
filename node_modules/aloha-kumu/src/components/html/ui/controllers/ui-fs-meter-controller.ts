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
 * Text that display the Freespins text container
 */
export class UIFsMeterController extends HtmlDualDiv {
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
        if (stateName === KumuStates.FREE_SPINS_AWARD) {
          this.immediateShow();
        }
      }
    );

    this.eventsService.router.on(
      StateServiceEvent.onEnterState,
      (stateName: string) => {
        if (stateName === KumuStates.FREE_SPINS_END) {
          this.immediateHide();
        }
      }
    );
  }

  /**
   * Show the FS texts when FS starts
   */
  protected immediateShow() {
    for (let i = 0; i < this.divs.length; i++) {
      this.divs[i].style.display = 'flex';
    }
    const wager = <KumuWagerResponse>(
      this.comms.gameSession().current().response
    );
    const awarded = wager.getFreeSpinsAwarded();
    this.anims.freeSpinsShowMeter({
      showMeter: true,
      remaining: awarded,
    });
  }

  /**
   * Hide the FS texts when FS ends
   */
  protected immediateHide() {
    for (let i = 0; i < this.divs.length; i++) {
      this.divs[i].style.display = 'none';
    }
    this.anims.freeSpinsShowMeter({ showMeter: false });
  }
}
