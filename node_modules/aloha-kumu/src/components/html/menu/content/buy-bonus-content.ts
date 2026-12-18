import {
ATT_HTML_TITLE,
ATT_MENU_HEIGHT,
ATT_MENU_HEIGHT_LANDSCAPE,
ATT_MENU_WIDTH,
ATT_MENU_WIDTH_LANDSCAPE,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { AbstractMenuContent } from '@kumu/components/html/menu/content/abstract-menu-content';
import rulesContainerTemplate from '@kumu/components/html/menu/content/default-buy-bonus-content.html.ejs';
import featureContentTemplate from '@kumu/components/html/menu/content/default-buy-bonus-feature-content.html.ejs';
import {
BuyBonusContentIds,
KumuMenuContentIds,
} from '@kumu/components/html/menu/html-menu-enums';
import { KumuStates } from '@kumu/core-enums';
import { HtmlSliderDiv } from '@kumu/global/classes/html/html-slider-div';
import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { BuyBonus } from '@kumu/services/game-settings/buy-bonus';
import { Financial } from '@kumu/services/game-settings/financial';
import { LocalisationService } from '@kumu/services/localisation/localisation-service';
import { GameSettingsEvent } from '@kumu/services/services-enums';
import { BuyBonusFeature } from '@kumu/services/services-interfaces';
import { StateService } from '@kumu/services/state/state-service';
import { renderTemplate } from '@kumu/utils';

/**
 * Content for the BuyBonus page
 */
export class BuyBonusContent extends AbstractMenuContent {
  /** asset service to access images */
  protected assetService: AssetService;
  /** location Service to access money formating */
  protected locationService: LocalisationService;
  /** BuyBonus service from game settings services */
  protected buyBonus: BuyBonus;
  /** Financial service from game settings services */
  protected financial: Financial;
  /** Div to display the bet amount selected */
  protected divBetAmount: HTMLDivElement;
  /** Array of bonuses display for selection */
  protected features: BuyBonusFeature[];
  /** Container for all the bonuses */
  protected divFeatureContainer: HTMLDivElement;
  /** Div to display the total price */
  protected divTotalPriceAmount: HTMLDivElement;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    protected divMenuContainer: HTMLDivElement,
    protected hideMenuCallback: () => void
  ) {
    super(id, contentContainer);

    this.assetService = registry.getService(AssetService);
    this.locationService = registry.getService(LocalisationService);

    this.buyBonus = this.gameSettingsService.getBuyBonus();
    this.financial = this.gameSettingsService.getFinancial();

    const divFeatureContainer = document.getElementById(
      BuyBonusContentIds.FEATURES_CONTAINER
    ) as HTMLDivElement;
    const svgFeaturesIndex = document.getElementById(
      BuyBonusContentIds.FEATURES_INDEX
    ) as HTMLOrSVGImageElement;
    const leftArrow = document.getElementById(
      BuyBonusContentIds.FEATURE_LEFT_ARROW
    ) as HTMLOrSVGElement;
    const rightArrow = document.getElementById(
      BuyBonusContentIds.FEATURE_RIGHT_ARROW
    ) as HTMLOrSVGElement;

    const bonuses = this.buyBonus.getBonuses();
    bonuses.forEach((feature: BuyBonusFeature) => {
      const bonus = this.createfeature(feature, bonuses.length);

      divFeatureContainer.firstElementChild.insertAdjacentHTML(
        'beforeend',
        bonus
      );
    });

    new HtmlSliderDiv(
      divFeatureContainer,
      svgFeaturesIndex as SVGImageElement,
      leftArrow as SVGElement,
      rightArrow as SVGElement,
      true,
      (newPosition) => this.onSliderChangedCallback(newPosition)
    );

    this.divBetAmount = document.getElementById(
      BuyBonusContentIds.BET_AMOUNT
    ) as HTMLDivElement;
    this.divBetAmount.innerHTML = '' + this.financial.getTotalBet();

    this.divTotalPriceAmount = document.getElementById(
      BuyBonusContentIds.TOTAL_PRICE
    ) as HTMLDivElement;
    this.divTotalPriceAmount.innerHTML = this.getTotalAmount();

    this.content.getAttribute(ATT_MENU_WIDTH);
    if (!window.matchMedia('(orientation: portrait)').matches) {
      this.reversePortraitAndLanscapeSize();
    }

    window
      .matchMedia('(orientation: portrait)')
      .addEventListener('change', () => this.reversePortraitAndLanscapeSize());
  }

  /**
   * Change the sizes of the menu between portrait and landscape
   */
  protected reversePortraitAndLanscapeSize() {
    const portraitHeight = this.content.getAttribute(ATT_MENU_HEIGHT);
    this.content.setAttribute(
      ATT_MENU_HEIGHT,
      this.content.getAttribute(ATT_MENU_HEIGHT_LANDSCAPE)
    );
    this.content.setAttribute(ATT_MENU_HEIGHT_LANDSCAPE, portraitHeight);

    const portraitWidth = this.content.getAttribute(ATT_MENU_WIDTH);
    this.content.setAttribute(
      ATT_MENU_WIDTH,
      this.content.getAttribute(ATT_MENU_WIDTH_LANDSCAPE)
    );
    this.content.setAttribute(ATT_MENU_WIDTH_LANDSCAPE, portraitWidth);

    if (this.content.style.display !== 'none') {
      this.divMenuContainer.style.width =
        this.content.getAttribute(ATT_MENU_WIDTH);
      this.divMenuContainer.style.height =
        this.content.getAttribute(ATT_MENU_HEIGHT);
    }
  }

  protected createContent(): string {
    return renderTemplate(rulesContainerTemplate, {
      id_buy_bonus_container: this.id,
      id_features_container: BuyBonusContentIds.FEATURES_CONTAINER,
      id_features_index: BuyBonusContentIds.FEATURES_INDEX,
      id_buy_bonus_close_button: BuyBonusContentIds.CLOSE_BUTTON,
      price_text: this.i18nService.get('price'),
      bet_text: this.i18nService.get('upper_bet'),
      total_price_text: this.i18nService.get('total_price'),
      buy_text: this.i18nService.get('buy'),
      id_buy_less_bet_button: BuyBonusContentIds.BET_LESS_BUTTON,
      id_buy_bet_amount: BuyBonusContentIds.BET_AMOUNT,
      id_buy_more_bet_button: BuyBonusContentIds.BET_MORE_BUTTON,
      id_buy_bonus_button: BuyBonusContentIds.BUY_BET_BUTTON,
      id_total_price_amount: BuyBonusContentIds.TOTAL_PRICE,
      menu_height: ATT_MENU_HEIGHT,
      menu_width: ATT_MENU_WIDTH,
      menu_height_lanscape: ATT_MENU_HEIGHT_LANDSCAPE,
      menu_width_lanscape: ATT_MENU_WIDTH_LANDSCAPE,
      menu_title: ATT_HTML_TITLE,
      left_arrow_index: BuyBonusContentIds.FEATURE_LEFT_ARROW,
      right_arrow_index: BuyBonusContentIds.FEATURE_RIGHT_ARROW,
    });
  }

  protected getFeatureImageSrc(feature: BuyBonusFeature): string {
    if (feature.html_img) {
      return feature.html_img;
    }
    if (!feature.texture_name) {
      return '';
    }
    try {
      return this.assetService.getHtmlSrcFromAtlas(
        feature.texture_name,
        feature.atlas
      );
    } catch {
      return '';
    }
  }

  /**
   * Create individual feature
   * @param feature - data concerning the feature to create
   * @typeParam feature - {@link BuyBonusFeature}
   * @param totalFeatures -total amount of features
   * @returns HTML string to insert into the container
   */
  protected createfeature(
    feature: BuyBonusFeature,
    totalFeatures: number
  ): string {
    return renderTemplate(featureContentTemplate, {
      feature_name_text: this.i18nService.get(feature.name),
      id_feature_image: BuyBonusContentIds.FEATURE_IMAGE + feature.name,
      src_feature_image: this.getFeatureImageSrc(feature),
      feature_description_text: this.i18nService.get(feature.description),
      feature_price_text: feature.price + 'x',
      landscape_feature_width: Math.round(100 / totalFeatures) + '%',
      feature_selected: BuyBonusContentIds.FEATURE_SELECTED,
      image_selected: BuyBonusContentIds.IMAGE_SELECTED,
    });
  }

  protected createListeners(): void {
    addKumuClickListeners(
      document.getElementById(BuyBonusContentIds.CLOSE_BUTTON),
      () =>
        this.menuComponent.changeContentTo(KumuMenuContentIds.BUTTONS_CONTAINER)
    );

    addKumuClickListeners(
      document.getElementById(BuyBonusContentIds.BET_LESS_BUTTON),
      () => this.financial.setPreviousBet()
    );

    addKumuClickListeners(
      document.getElementById(BuyBonusContentIds.BET_MORE_BUTTON),
      () => this.financial.setNextBet()
    );

    addKumuClickListeners(
      document.getElementById(BuyBonusContentIds.BUY_BET_BUTTON),
      () => this.onBuyBetEvent()
    );

    this.eventsService.router.on(
      GameSettingsEvent.onTotalBetUpdated,
      (totalBet: number) => {
        this.updateTotalBet(totalBet);
      }
    );
  }

  /**
   * Update on event the total bet displayed
   * @param totalBetNumber - totalbet selected
   */
  protected updateTotalBet(totalBetNumber: number): void {
    this.divBetAmount.innerHTML = '' + totalBetNumber;
    this.divTotalPriceAmount.innerHTML = this.getTotalAmount();
  }

  /**
   * Send action on click buybonus event
   * @returns Promise resolve after closing the menu
   */
  protected async onBuyBetEvent(): Promise<void> {
    await this.hideMenuCallback();
    const stateService = registry.getService(StateService);
    if (stateService.getCurrentState().name !== KumuStates.IDLE) {
      return;
    }
    stateService.skip();
  }

  /**
   * Get Total price = Bet x Selected Bonus
   * @returns Formatted amounts
   */
  protected getTotalAmount(): string {
    return this.localisationService.toCurrency(
      this.buyBonus.getCurrentPrice()
    );
  }

  /**
   * Updates when moving from one feature to the other
   * @param position - posistion of the slider or bonus selected
   */
  protected onSliderChangedCallback(position: number): void {
    this.buyBonus.setCurrentFeatureIndex(position);
    this.divTotalPriceAmount.innerHTML = this.getTotalAmount();
  }
}
