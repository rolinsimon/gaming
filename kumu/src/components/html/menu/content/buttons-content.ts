import {
  ATT_MENU_HEIGHT,
  ATT_MENU_WIDTH,
  ATT_HTML_TITLE,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { AbstractMenuContent } from '@kumu/components/html/menu/content/abstract-menu-content';
import {
  ButtonsContentBtnIds,
  KumuMenuContentIds,
} from '@kumu/components/html/menu/html-menu-enums';
import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { renderTemplate } from '@kumu/utils';
import buttonsContainerTemplate from '@kumu/components/html/menu/content/default-buttons-content.html.ejs';

/**
 * Content for the Main page of the menu, only buttons to access other content
 */
export class ButtonsContent extends AbstractMenuContent {
  protected createContent(): string {
    return renderTemplate(buttonsContainerTemplate, {
      id_menu_buttons_container: this.id,
      id_menu_btn_game_rules: ButtonsContentBtnIds.GAME_RULES,
      id_menu_btn_paytable: ButtonsContentBtnIds.PAYTABLE,
      id_menu_btn_settings: ButtonsContentBtnIds.SETTINGS,
      id_menu_btn_autoplay: ButtonsContentBtnIds.AUTOPLAY,
      id_menu_btn_buy_bonus: ButtonsContentBtnIds.BUY_BONUS,
      id_menu_btn_leave_game: ButtonsContentBtnIds.LEAVE_GAME,
      game_rules_text: this.i18nService.get('game_rules'),
      paytable_text: this.i18nService.get('paytable'),
      menu_settings_text: this.i18nService.get('settings'),
      menu_autoplay_text: this.i18nService.get('autoplay_titre'),
      menu_buy_bonus_text: this.i18nService.get('buy_bonus'),
      leave_game_text: this.i18nService.get('leave_game'),
      menu_height: ATT_MENU_HEIGHT,
      menu_width: ATT_MENU_WIDTH,
      menu_title: ATT_HTML_TITLE,
    });
  }

  protected createListeners(): void {
    addKumuClickListeners(
      document.getElementById(ButtonsContentBtnIds.GAME_RULES),
      () =>
        this.menuComponent.changeContentTo(KumuMenuContentIds.RULES_CONTAINER)
    );

    addKumuClickListeners(
      document.getElementById(ButtonsContentBtnIds.SETTINGS),
      () =>
        this.menuComponent.changeContentTo(
          KumuMenuContentIds.SETTINGS_CONTAINER
        )
    );

    addKumuClickListeners(
      document.getElementById(ButtonsContentBtnIds.PAYTABLE),
      () =>
        this.menuComponent.changeContentTo(
          KumuMenuContentIds.PAYTABLE_CONTAINER
        )
    );

    addKumuClickListeners(
      document.getElementById(ButtonsContentBtnIds.AUTOPLAY),
      () =>
        this.menuComponent.changeContentTo(
          KumuMenuContentIds.AUTOPLAY_CONTAINER
        )
    );

    addKumuClickListeners(
      document.getElementById(ButtonsContentBtnIds.BUY_BONUS),
      () =>
        this.menuComponent.changeContentTo(
          KumuMenuContentIds.BUY_BONUS_CONTAINER
        )
    );

    addKumuClickListeners(
      document.getElementById(ButtonsContentBtnIds.LEAVE_GAME),
      () => this.leaveGame()
    );
  }

  /**
   * Refresh the page
   */
  protected leaveGame(): void {
    window.location.reload();
  }
}
