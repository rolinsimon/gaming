import { HtmlMenuContainerComponent } from '@kumu/components/html/menu/html-menu-container-component';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { registry } from '@kumu/registry/registry';

/**
 * Button that display the main menu
 */
export class UIMenuButton extends HtmlDualButton {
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
    this.menu.show();
    return true;
  }
}
