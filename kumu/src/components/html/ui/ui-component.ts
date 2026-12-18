import gsap from 'gsap';

import { BaseComponent } from '@kumu/components/base-component';
import { UIAutoplayRemainingController } from '@kumu/components/html/ui/controllers/ui-autoplay-remaining-controller';
import { UIBalanceController } from '@kumu/components/html/ui/controllers/ui-balance-controller';
import { UIFreespinsController } from '@kumu/components/html/ui/controllers/ui-fs-controller';
import { UIFsMeterController } from '@kumu/components/html/ui/controllers/ui-fs-meter-controller';
import { UITextController } from '@kumu/components/html/ui/controllers/ui-text-controller';
import { UITimeController } from '@kumu/components/html/ui/controllers/ui-time-controller';
import { UITotalBetController } from '@kumu/components/html/ui/controllers/ui-total-bet-controller';
import { UIWinAmountController } from '@kumu/components/html/ui/controllers/ui-win-amount-controller';
import { UIAutoplayButton } from '@kumu/components/html/ui/ui-autoplay-button';
import { UIBuyBonusButton } from '@kumu/components/html/ui/ui-buy-bonus-button';
import {
ID_UI_CONTAINER,
KumuUiButton,
KumuUiText,
} from '@kumu/components/html/ui/ui-component-enums';
import { UIMenuButton } from '@kumu/components/html/ui/ui-menu-button';
import { UISpinButton } from '@kumu/components/html/ui/ui-spin-button';
import { UIStakeDownButton } from '@kumu/components/html/ui/ui-stake-down-button';
import { UIStakeUpButton } from '@kumu/components/html/ui/ui-stake-up-button';
import {
AlohaCanvas,
urlParamNames
} from '@kumu/core-enums';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { renderTemplate } from '@kumu/utils';

import uiHacksawDesktopTemplate from '@kumu/components/html/ui/ui-hacksaw-desktop.html.ejs';
import uiHacksawMobileTemplate from '@kumu/components/html/ui/ui-hacksaw-mobile.html.ejs';
import uiDefaultTemplate from '@kumu/components/html/ui/ui.html.ejs';
import { registry } from '@kumu/registry/registry';

/**
 * Component managing all buttons and texts displayed over the game
 */
export class UIComponent extends BaseComponent {
  /** Assest service to manage images*/
  protected assetsService: AssetService;
  /** HTML div containing the UI layer*/
  protected htmlParent: HTMLDivElement;
  /** HMTM div  containing all alements*/
  protected ui: HTMLDivElement;
  /** Map of the buttons */
  protected uiButtons: Map<KumuUiButton, HtmlDualButton>;
  /** Map of the texts */
  protected uiTexts: Map<KumuUiText, HtmlDualDiv>;

  public init(): void {
    this.assetsService = registry.getService(AssetService);
    this.create();
  }

  /**
   * Show the entire UI layer
   * @param duration - Duration of the animation
   * @param delay - Delay before starting  the animation
   * @returns Promise resolving at the end of the animation
   */
  public show(duration: number = 0.7, delay: number = 0): Promise<void> {
    return new Promise((resolve: (value?: void) => void) => {
      gsap.fromTo(
        this.ui,
        { opacity: 0 },
        {
          opacity: 1,
          duration,
          delay,
          onComplete: () => resolve(),
        }
      );
    });
  }

  /**
   * Hide the entire UI layer
   * @param duration - Duration of the animation
   * @param delay - Delay before starting  the animation
   * @returns Promise resolving at the end of the animation
   */
  public hide(duration: number = 0.7, delay: number = 0): Promise<void> {
    return new Promise((resolve: (value?: void) => void) => {
      gsap.fromTo(
        this.ui,
        { opacity: 1 },
        {
          opacity: 0,
          duration,
          delay,
          onComplete: () => resolve(),
        }
      );
    });
  }

  /**
   * Show UI button and texts.
   * @param duration - Duration of the animation
   * @param delay - Delay before starting  the animation
   * @param exceptButtons - Button to not show
   * @param exceptTexts - Text to not show
   */
  public showUiButtonsAndTexts(
    duration: number = 0.3,
    delay: number = 0,
    exceptButtons: KumuUiButton[] = [],
    exceptTexts: KumuUiText[] = []
  ): void {
    this.uiButtons.forEach((button: HtmlDualButton, idButton: KumuUiButton) => {
      if (exceptButtons.length !== 0 && exceptButtons.includes(idButton)) {
        return;
      }
      button.show(duration, delay);
    });
    this.uiTexts.forEach((text: HtmlDualDiv, idText: KumuUiText) => {
      if (exceptTexts.length !== 0 && exceptTexts.includes(idText)) {
        return;
      }
      text.show(duration, delay);
    });
  }

  /**
   * Hide UI button and texts.
   * @param duration - Duration of the animation
   * @param delay - Delay before starting  the animation
   * @param exceptButtons - Button to not hide
   * @param exceptTexts - Text to not hide
   */
  public hideUiButtonsAndTexts(
    duration: number = 0.5,
    delay: number = 0,
    exceptButtons: KumuUiButton[] = [],
    exceptTexts: KumuUiText[] = [
      KumuUiText.FREESPINS,
      KumuUiText.FS_CONTAINER,
      KumuUiText.BALANCE_CLASS,
      KumuUiText.WIN_CLASS,
      KumuUiText.TIME_CLASS,
      KumuUiText.AUTOPLAY_CLASS,
      KumuUiText.TOTAL_BET_TITLE,
      KumuUiText.TOTAL_BET_CLASS,
    ]
  ): void {
    this.uiButtons.forEach((button: HtmlDualButton, idButton: KumuUiButton) => {
      if (exceptButtons.length !== 0 && exceptButtons.includes(idButton)) {
        return;
      }
      button.hide(duration, delay);
    });
    this.uiTexts.forEach((text: HtmlDualDiv, idText: KumuUiText) => {
      if (exceptTexts.length !== 0 && exceptTexts.includes(idText)) {
        return;
      }
      text.hide(duration, delay);
    });
  }

  /**
   * Change the image of a button
   * @param idButton - Id of the buttton to change the Image
   * @param svgName - Name of the svg to diplay
   */
  public changeUiButtons(idButton: KumuUiButton, svgName: string) {
    this.uiButtons.get(idButton).changeImage(svgName);
  }

  /**
   * Change the display of one button
   * @param idButton - Id of the buttton to change the Image
   */
  public showUiButton(idButton: KumuUiButton) {
    this.uiButtons.get(idButton).show();
  }

  /**
   * Change the display of one button
   * @param idButton - Id of the buttton to change the Image
   */
  public hideUiButton(idButton: KumuUiButton) {
    this.uiButtons.get(idButton).hide();
  }

  /**
   * Create the HTML content and insert it
   */
  protected create(): void {
    const i18n = registry.getService(i18nService);

    const dataTemplate = {
      id_ui_container: ID_UI_CONTAINER,
      balance_title: i18n.get('ui_balance'),
      balance_class: KumuUiText.BALANCE_CLASS,
      win_title: i18n.get('ui_win'),
      win_class: KumuUiText.WIN_CLASS,
      total_bet_title: i18n.get('ui_total_bet'),
      total_bet_title_class: KumuUiText.TOTAL_BET_TITLE,
      total_bet_class: KumuUiText.TOTAL_BET_CLASS,
      time_class: KumuUiText.TIME_CLASS,
      // src_img_logo: this.assets.getHtmlSrcFromAtlas('Tiki In Game Logo'),
      spin_class: KumuUiButton.SPIN,
      menu_class: KumuUiButton.MENU,
      autoplay_class: KumuUiButton.AUTOPLAY,
      stake_up_class: KumuUiButton.STAKE_UP,
      stake_down_class: KumuUiButton.STAKE_DOWN,
      buy_button_class: KumuUiButton.BUY_BONUS,
      fs_title: i18n.get('free_spins'),
      fs_container_class: KumuUiText.FS_CONTAINER,
      fs_class: KumuUiText.FREESPINS,
      autoplay_remaining_class: KumuUiText.AUTOPLAY_CLASS,
      autoplay_infinity_class: KumuUiButton.AUTOPLAY_INFINITY_CLASS,
    };

    let overlay: string;
    if (__DEBUG__ || __STAGING__) {
      const uiParam = new URLSearchParams(window.location.search).get(
        urlParamNames.ui
      );
      if (uiParam !== null && uiParam === 'hacksaw-desktop') {
        overlay = renderTemplate(uiHacksawDesktopTemplate, dataTemplate);
      } else if (uiParam !== null && uiParam === 'hacksaw-mobile') {
        overlay = renderTemplate(uiHacksawMobileTemplate, dataTemplate);
      } else {
        overlay = renderTemplate(uiDefaultTemplate, dataTemplate);
      }
    } else {
      overlay = renderTemplate(uiDefaultTemplate, dataTemplate);
    }

    this.htmlParent = registry.getService(CanvasService).getHtmlStage(AlohaCanvas.canvasHtml);
    this.htmlParent.insertAdjacentHTML('beforeend', overlay);

    this.ui = document.getElementById(ID_UI_CONTAINER) as HTMLDivElement;

    this.createButtons();
    this.createController();
    this.createTimeTicker();
  }

  /**
   * Create all the buttons
   */
  protected createButtons(): void {
    this.uiButtons = new Map<KumuUiButton, HtmlDualButton>([
      [KumuUiButton.SPIN, new UISpinButton(this.ui, KumuUiButton.SPIN)],
      [KumuUiButton.MENU, new UIMenuButton(this.ui, KumuUiButton.MENU)],
      [
        KumuUiButton.AUTOPLAY,
        new UIAutoplayButton(this.ui, KumuUiButton.AUTOPLAY),
      ],
      [
        KumuUiButton.STAKE_UP,
        new UIStakeUpButton(this.ui, KumuUiButton.STAKE_UP),
      ],
      [
        KumuUiButton.STAKE_DOWN,
        new UIStakeDownButton(this.ui, KumuUiButton.STAKE_DOWN),
      ],
      [
        KumuUiButton.BUY_BONUS,
        new UIBuyBonusButton(this.ui, KumuUiButton.BUY_BONUS),
      ],
    ]);
  }

  public addAroundButton(
    nextToButton: KumuUiButton,
    newElement: HtmlDualButton | HtmlDualDiv
  ) {
    const button = this.uiButtons.get(nextToButton);
    button.addButtonOrText(newElement);
  }

  /**
   * Create All the texts
   */
  protected createController(): void {
    this.uiTexts = new Map<KumuUiText, HtmlDualDiv>([
      [
        KumuUiText.FREESPINS,
        new UIFreespinsController(this.ui, KumuUiText.FREESPINS),
      ],
      [
        KumuUiText.FS_CONTAINER,
        new UIFsMeterController(this.ui, KumuUiText.FS_CONTAINER),
      ],
      [
        KumuUiText.BALANCE_CLASS,
        new UIBalanceController(this.ui, KumuUiText.BALANCE_CLASS),
      ],
      [
        KumuUiText.WIN_CLASS,
        new UIWinAmountController(this.ui, KumuUiText.WIN_CLASS),
      ],
      [
        KumuUiText.TOTAL_BET_TITLE,
        new UITextController(this.ui, KumuUiText.TOTAL_BET_TITLE),
      ],
      [
        KumuUiText.TOTAL_BET_CLASS,
        new UITotalBetController(this.ui, KumuUiText.TOTAL_BET_CLASS),
      ],
      [
        KumuUiText.TIME_CLASS,
        new UITimeController(this.ui, KumuUiText.TIME_CLASS),
      ],
      [
        KumuUiText.AUTOPLAY_CLASS,
        new UIAutoplayRemainingController(this.ui, KumuUiText.AUTOPLAY_CLASS),
      ],
    ]);
  }

  public changeText(Uitext: KumuUiText, newText: string) {
    const text = this.uiTexts.get(Uitext);
    text.changeDivText(newText);
  }

  public getText(text: KumuUiText) {
    return this.uiTexts.get(text);
  }

  /**
   * Initialise the display of TIME
   */
  protected createTimeTicker(): void {
    const updateTime = () => {
      (
        this.uiTexts.get(KumuUiText.TIME_CLASS) as UITimeController
      ).updateTime();
    };

    setInterval(updateTime, 10000);

    updateTime();
  }
}
