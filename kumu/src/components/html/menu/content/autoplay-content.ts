import {
  ATT_MENU_HEIGHT,
  ATT_MENU_WIDTH,
  ATT_HTML_TITLE,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { AbstractMenuContent } from '@kumu/components/html/menu/content/abstract-menu-content';
import {
  AutoplayContentIds,
  KumuMenuContentIds,
} from '@kumu/components/html/menu/html-menu-enums';
import { Autoplay } from '@kumu/services/game-settings/autoplay';
import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { renderTemplate } from '@kumu/utils';
import autoplayContainerTemplate from '@kumu/components/html/menu/content/default-autoplay-content.html.ejs';
import autoplayButtonTemplate from '@kumu/components/html/menu/content/default-autoplay-button.html.ejs';

/**
 * Content for the Autoplay page
 */
export class AutoplayContent extends AbstractMenuContent {
  /** Autoplay {@link Autoplay} */
  protected declare autoplay: Autoplay;
  /** Array of number of spins */
  protected declare htmlNbSpinButtons: HTMLDivElement[];
  /** index of the number selected */
  protected indexButtonSelected: number;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    /** callback to hide the menu */
    protected hideMenuCallback: () => void
  ) {
    super(id, contentContainer);
    this.indexButtonSelected = null;
  }

  protected createContent(): string {
    return renderTemplate(autoplayContainerTemplate, {
      id_autoplay_container: this.id,
      id_autoplay_close_button: AutoplayContentIds.CLOSE_BUTTON,
      id_button_container: AutoplayContentIds.BUTTONS_CONTAINER_ID,
      id_play_button: AutoplayContentIds.PLAY_BUTTON,
      start_autoplay_text: this.i18nService.get('start_autoplay'),
      menu_height: ATT_MENU_HEIGHT,
      menu_width: ATT_MENU_WIDTH,
      menu_title: ATT_HTML_TITLE,
    });
  }

  /**
   * Create a button with number of spins
   * @param nbSpins - Number of spins to play
   * @returns String to inset into HTML body
   */
  protected createButton(nbSpins: number): string {
    return renderTemplate(autoplayButtonTemplate, {
      id_button: AutoplayContentIds.BUTTONS_ID_PREFIX + nbSpins,
      spin_button: AutoplayContentIds.SPIN_BUTTON_CLASS,
      data_nb_spin: AutoplayContentIds.DATA_NB_SPINS,
      nb_spin_value: nbSpins,
    });
  }

  protected createListeners(): void {
    addKumuClickListeners(
      document.getElementById(AutoplayContentIds.CLOSE_BUTTON),
      () =>
        this.menuComponent.changeContentTo(KumuMenuContentIds.BUTTONS_CONTAINER)
    );

    const btnContainer = document.getElementById(
      AutoplayContentIds.BUTTONS_CONTAINER_ID
    );
    this.htmlNbSpinButtons = [];

    this.autoplay = this.gameSettingsService.getAutoplay();
    const amountAutoplay = this.autoplay.getAmountsAutoplay();

    amountAutoplay.forEach((amount, key) => {
      const button = this.createButton(amount);
      btnContainer.insertAdjacentHTML('beforeend', button);

      const htmlButton = document.getElementById(
        AutoplayContentIds.BUTTONS_ID_PREFIX + amount
      ) as HTMLDivElement;
      this.htmlNbSpinButtons[key] = htmlButton;

      if (amount !== Infinity) {
        htmlButton.innerHTML = '' + amount;
      }

      addKumuClickListeners(htmlButton, () => {
        this.clickOnSpinButton(key);
      });
    });

    const height = Number(
      this.content.getAttribute(ATT_MENU_HEIGHT).replace('rem', '')
    );
    this.content.setAttribute(
      ATT_MENU_HEIGHT,
      height + (Math.ceil(this.htmlNbSpinButtons.length / 4) - 1) * 5 + 'rem'
    );

    addKumuClickListeners(
      document.getElementById(AutoplayContentIds.PLAY_BUTTON),
      () => this.clickOnPlayButton()
    );
  }

  /**
   * Reset Button selection
   */
  protected resetButtons(): void {
    for (let i = 0; i < this.htmlNbSpinButtons.length; i++) {
      this.htmlNbSpinButtons[i].style.borderColor = '#FFFFFF';
    }
  }

  /**
   * Action on button clicked
   * @param indexButton - Index of the button clicked
   */
  protected clickOnSpinButton(indexButton: number): void {
    this.indexButtonSelected = indexButton;
    this.resetButtons();
    this.htmlNbSpinButtons[indexButton].style.borderColor = '#FF9F00';
  }

  /**
   * Action on pay button
   */
  protected async clickOnPlayButton(): Promise<void> {
    if (this.indexButtonSelected === null) {
      return;
    }
    const nbSpin = this.htmlNbSpinButtons[
      this.indexButtonSelected
    ].getAttribute(AutoplayContentIds.DATA_NB_SPINS);
    this.autoplay.setNbAutoplay(Number(nbSpin));
    await this.hideMenuCallback();
    this.autoplay.startAutoplay();
    this.resetButtons();
    this.indexButtonSelected = null;
  }
}
