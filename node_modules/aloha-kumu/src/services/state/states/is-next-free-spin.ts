import { UIComponent } from '@kumu/components/html/ui/ui-component';
import { KumuUiButton } from '@kumu/components/html/ui/ui-component-enums';
import { registry } from '@kumu/registry/registry';
import { KumuFreeSpin } from '@kumu/services/comms/data/kumu-free-spin';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import { SpinBehavior } from '@kumu/services/game-settings/spin-behavior';
import { OutgoingVendorEvent } from '@kumu/services/services-enums';
import { IStateProps } from '@kumu/services/services-interfaces';
import { State } from '@kumu/services/state/state';

export class IsNextFreeSpinState<
  P extends IStateProps = IStateProps,
> extends State {
  /** spin behavior from GameSettingsService {@link SpinBehavior} */
  declare protected spinBehavior: SpinBehavior;
  protected ui: UIComponent;
  constructor(props: P) {
    super(props);
    const gameSettingsService = registry.getService(GameSettingsService);
    this.spinBehavior = gameSettingsService.getSpinBehavior();
    if (registry.hasComponent(UIComponent)) {
      this.ui = registry.getComponent(UIComponent);
    }
  }
  public async onEnter(): Promise<void> {
    const wager = this.getCurrentWagerResponse();
    if (wager.isInFreeSpins()) {
      const spin = wager.getCurrentSpin();
      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureRoundCompleted,
        {
          winAmount: spin.getTotalWin(),
        }
      );
      this.eventsService.router.emit(
        OutgoingVendorEvent.onFeatureUpdateTotalWin,
        {
          totalWin: wager.getCurrentWin(),
        }
      );
    }
    const next = this.getNextSpin(false);
    if (next instanceof KumuFreeSpin) {
      if (this.spinBehavior.isSkipAuthorised() === true) {
        this.spinBehavior.resetSpinSkipped();
        if (this.ui) {
          this.ui.changeUiButtons(KumuUiButton.SPIN, 'button_skip');
          this.ui.showUiButton(KumuUiButton.SPIN);
        }
      }

      this.getNextSpin();
      this.complete();
    } else {
      this.alternate();
    }
  }
}
