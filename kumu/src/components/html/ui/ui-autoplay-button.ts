import { HtmlMenuContainerComponent } from '@kumu/components/html/menu/html-menu-container-component';
import { KumuMenuContentIds } from '@kumu/components/html/menu/html-menu-enums';
import {
KumuStates
} from '@kumu/core-enums';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { registry } from '@kumu/registry/registry';
import { StateService } from '@kumu/services/state/state-service';

/**
 * Button that display the Autoplay Menu
 */
export class UIAutoplayButton extends HtmlDualButton {
  /** StateService {@link StateService} */
  protected declare stateService: StateService;
  /** HtmlMenuContainerComponent {@link HtmlMenuContainerComponent} */
  protected menu: HtmlMenuContainerComponent;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
    this.stateService = registry.getService(StateService);
    this.menu = registry.getComponent(HtmlMenuContainerComponent);
  }

  protected onButtonPressHandler(): boolean {
    if (super.onButtonPressHandler() === false) {
      return false;
    }
    if (this.stateService.getCurrentState().name !== KumuStates.IDLE) {
      return true;
    }
    this.menu.reset(KumuMenuContentIds.AUTOPLAY_CONTAINER);
    this.menu.show();
    return true;
  }
}
