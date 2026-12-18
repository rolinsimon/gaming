import { IKumuMenuProps } from '@kumu/components/html/menu/html-menu-interfaces';
import { FadeIn } from '@kumu/global/scenes/transitions/fade-in';
import { FadeOut } from '@kumu/global/scenes/transitions/fade-out';

/**
 * Ids string for the Menu container
 */
export const enum KumuMenuContentIds {
  MENU_CONTAINER = 'id-html-menu',
  MENU_TITLE = 'id-menu-title',
  CONTENT_CONTAINER = 'id-content-container',
  RULES_CONTAINER = 'id-menu-rules-container',
  BUTTONS_CONTAINER = 'id-menu-buttons-container',
  SETTINGS_CONTAINER = 'id-menu-settings-container',
  BUY_BONUS_CONTAINER = 'id-buy-bonus-container',
  PAYTABLE_CONTAINER = 'id-paytable-container',
  AUTOPLAY_CONTAINER = 'AUTOPLAY_CONTAINER',
}

/**
 * Ids string for the Button Content of the menu
 */
export const enum ButtonsContentBtnIds {
  GAME_RULES = 'id-menu-btn-game-rules',
  PAYTABLE = 'id-menu-btn-paytable',
  SETTINGS = 'id-menu-btn-settings',
  BUY_BONUS = 'id-menu-btn-buy-bonus',
  LEAVE_GAME = 'id-menu-btn-leave-game',
  AUTOPLAY = 'AUTOPLAY',
}

/**
 * Ids string for the BuyBonus Content
 */
export const enum BuyBonusContentIds {
  FEATURES_CONTAINER = 'id-buy-features-container',
  FEATURES_INDEX = 'id-buy-features-index',
  FEATURE_LEFT_ARROW = 'id-buy-feature-left-arrow',
  FEATURE_RIGHT_ARROW = 'id-buy-feature-arrow-arrow',
  FEATURE_IMAGE = 'id-buy-feature-img',
  IMAGE_SELECTED = 'image-selected',
  FEATURE_SELECTED = 'feature-selected',
  CLOSE_BUTTON = 'id-buy-bonus-close-button',
  BET_LESS_BUTTON = 'id-buy-bet-less-button',
  BET_AMOUNT = 'id-buy-bet-amount',
  BET_MORE_BUTTON = 'id-buy-bet-more-button',
  TOTAL_PRICE = 'id-buy-total-price-button',
  BUY_BET_BUTTON = 'id-buy-bet-button',
}

/**
 * Ids string for the Paytable Content
 */
export const enum PaytableContentIds {
  CLOSE_BUTTON = 'id-paytable-btn-close',
  SCROLL_CONTAINER = 'id-paytable-scroll_container',
}

/**
 * Ids string for the Rule Content
 */
export const enum RulesContentBtnIds {
  CLOSE_BUTTON = 'id-rules-btn-close',
}

/**
 * Ids string for the Settings Content
 */
export const enum SettingsContentBtnIds {
  ALL_SOUNDS = 'id-settings-btn-all-sounds',
  SOUNDS_EFFET = 'id-settings-btn-sounds_effect',
  MUSIC = 'id-settings-btn-music',
  TURBO_MODE = 'id-turbo-mode-btn',
  SUPER_TURBO_MODE = 'id-super-turbo-mode-btn',
  SETTINGS_CLOSE = 'id-settings-btn-close',
  GRAPHICS_QUALITY = 'id-graphics-quality-list',
  LANGUAGE = 'id-language-list',
  REFRESH = 'id-settings-btn-refresh',
  SKIP_INTRO = 'id-btn-skip-intro',
}

/**
 * Ids string for the Optionnal Settings Content
 */
export const enum SettingsContentOptionnalIds {
  TURBO_MODE = 'id-turbo-mode-option',
  SUPER_TURBO_MODE = 'id-super-turbo-mode-option',
  LANGUAGE = 'id-language-option',
}

/**
 * Default Value for menu component properties
 */
export const defaultMenuProps: IKumuMenuProps = {
  showOverlayProps: {
    opacity: 0.5,
    duration: 0.5,
  },
  hideOverlayProps: {
    duration: 0.5,
  },
  changeContentProps: {
    duration: 1,
  },
  transitionInClass: FadeIn,
  transitionOutClass: FadeOut,
  transitionInProps: {
    duration: 0.5,
  },
  transitionOutProps: {
    duration: 0.5,
  },
};

/**
 * ID for the autoplay content
 */
export const enum AutoplayContentIds {
  CLOSE_BUTTON = 'id-autoplay-btn-close',
  BUTTONS_CONTAINER_ID = 'id-autoplay-btn-container',
  BUTTONS_ID_PREFIX = 'id-autoplay-btn-',
  DATA_NB_SPINS = 'aria-data-nb-spin',
  SPIN_BUTTON_CLASS = 'spin-button-class',
  PLAY_BUTTON = 'play-button',
}
