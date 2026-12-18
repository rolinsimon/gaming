import { AbstractMenuContent } from '@kumu/components/html/menu/content/abstract-menu-content';
import {
  ATT_MENU_HEIGHT,
  ATT_MENU_WIDTH,
  ATT_HTML_TITLE,
} from '@kumu/components/debug-tool/debug-tool-enums';
import {
  RulesContentBtnIds,
  KumuMenuContentIds,
} from '@kumu/components/html/menu/html-menu-enums';
import rulesContainerTemplate from '@kumu/components/html/menu/content/default-rules-content.html.ejs';

import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { renderTemplate } from '@kumu/utils';

/**
 * Content for the Rule page
 */
export class RulesContent extends AbstractMenuContent {
  protected createContent(): string {
    return renderTemplate(rulesContainerTemplate, {
      id_rules_container: this.id,
      id_rule_close_button: RulesContentBtnIds.CLOSE_BUTTON,
      menu_height: ATT_MENU_HEIGHT,
      menu_width: ATT_MENU_WIDTH,
      menu_title: ATT_HTML_TITLE,
      rules_title_text: this.getRulesTitle(),
      rules_content: this.createRulesContent(),
    });
  }

  /**
   * Game implementations should override this to provide localized rule markup.
   */
  protected createRulesContent(): string {
    return '';
  }

  protected getRulesTitle(): string {
    return this.i18nService.get('game_rules');
  }

  protected createListeners(): void {
    addKumuClickListeners(
      document.getElementById(RulesContentBtnIds.CLOSE_BUTTON),
      () =>
        this.menuComponent.changeContentTo(KumuMenuContentIds.BUTTONS_CONTAINER)
    );
  }
}
