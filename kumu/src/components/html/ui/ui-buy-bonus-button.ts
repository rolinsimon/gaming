import { HtmlMenuContainerComponent } from '@kumu/components/html/menu/html-menu-container-component';
import { KumuMenuContentIds } from '@kumu/components/html/menu/html-menu-enums';
import { KumuStates } from '@kumu/core-enums';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { registry } from '@kumu/registry/registry';

/**
 * Button that display the BuyBonus Menu
 */
export class UIBuyBonusButton extends HtmlDualButton {
  /** HtmlMenuContainerComponent {@link HtmlMenuContainerComponent} */
  protected menu: HtmlMenuContainerComponent;

  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
    this.menu = registry.getComponent(HtmlMenuContainerComponent);
  }

  protected onButtonPressHandler(): boolean {
    if (super.onButtonPressHandler() === false) {
      return false;
    }
    if (this.stateService.getCurrentState().name !== KumuStates.IDLE) {
      return true;
    }
    this.menu.reset(KumuMenuContentIds.BUY_BONUS_CONTAINER);
    this.menu.show();
    return true;
  }
}
