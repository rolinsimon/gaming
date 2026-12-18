import gsap from 'gsap';

import { BaseComponent } from '@kumu/components/base-component';
import {
ATT_HTML_TITLE,
ATT_MENU_HEIGHT,
ATT_MENU_WIDTH,
ATT_ORIGIN_DISPLAY,
MENU_CLOSE_BUTTON,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { AutoplayContent } from '@kumu/components/html/menu/content/autoplay-content';
import { ButtonsContent } from '@kumu/components/html/menu/content/buttons-content';
import { BuyBonusContent } from '@kumu/components/html/menu/content/buy-bonus-content';
import { PaytableContent } from '@kumu/components/html/menu/content/paytable-content';
import { RulesContent } from '@kumu/components/html/menu/content/rules-content';
import { SettingsContent } from '@kumu/components/html/menu/content/settings-content';
import menuContainerTemplate from '@kumu/components/html/menu/default-menu-container.html.ejs';
import {
defaultMenuProps,
KumuMenuContentIds,
} from '@kumu/components/html/menu/html-menu-enums';
import { IKumuMenuProps } from '@kumu/components/html/menu/html-menu-interfaces';
import { HtmlOverlayComponent } from '@kumu/components/html/overlay/html-overlay-component';
import { KumuOverlayIds } from '@kumu/components/html/overlay/html-overlay-enums';
import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import {
AlohaCanvas,
KumuMenuContents,
KumuStates
} from '@kumu/core-enums';
import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { registry } from '@kumu/registry/registry';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { i18nService } from '@kumu/services/i18n/i18n-service';
import { StateService } from '@kumu/services/state/state-service';
import { Log,renderTemplate } from '@kumu/utils';
/**
 * Component used for the display of the main menu and all possible settings pages
 * HTML component containing all pages content hidden (display='none') and adapt
 * for the page currently display
 */
export class HtmlMenuContainerComponent extends BaseComponent<IKumuMenuProps> {
  /** Main DIV containing all the pages */
  protected menuContainer: HTMLDivElement;
  /** Map for each page of content */
  protected contentMap: Map<string, HTMLDivElement>;
  /** Id of the current content displayed */
  protected currentContent: string;
  /** Div containing the title of the content displayed */
  protected menuTitle: HTMLDivElement;
  /** overlay between menu and over main game {@link HtmlOverlayComponent}*/
  private overlay: HtmlOverlayComponent;
  /** Transition for the appearance of the menu*/
  protected transitionIn: BaseSceneTransition;
  /** Transition for the disappearance of the menu*/
  protected transitionOut: BaseSceneTransition;
  /** Service for the translation*/
  protected i18nService: i18nService;
  /** Service do verify the current state of the game */
  protected stateService: StateService;

  public async init(): Promise<void> {
    this.defaultProperties = defaultMenuProps;
    this.i18nService = registry.getService(i18nService);
    this.stateService = registry.getService(StateService);
    this.overlay = registry.getComponent(HtmlOverlayComponent);

    try {
      this.createMenuContainer();
      this.setInAnimation();
      this.setOutAnimation();
    } finally {
      if (this.menuContainer) {
        this.menuContainer.style.display = 'none';
      }
    }
  }

  /**
   * Create all the content pages, set attribute for each content
   * @param props - properties for the menu component
   */
  private createMenuContainer(props: IKumuMenuProps = defaultMenuProps): void {
    this.updateProps(props);
    const menu = this.getMenuContainer();

    const htmlStage = registry.getService(CanvasService).getHtmlStage(AlohaCanvas.canvasHtml);
    htmlStage.insertAdjacentHTML('beforeend', menu);

    this.menuContainer = document.getElementById(
      KumuMenuContentIds.MENU_CONTAINER
    ) as HTMLDivElement;

    this.menuTitle = document.getElementById(
      KumuMenuContentIds.MENU_TITLE
    ) as HTMLDivElement;

    this.createContent();

    if (this.contentMap) {
      this.contentMap.forEach((content: HTMLDivElement) => {
        content.setAttribute(ATT_ORIGIN_DISPLAY, content.style.display);
        content.style.display = 'none';
        if (content.hasAttribute(ATT_HTML_TITLE)) {
          content.setAttribute(
            ATT_HTML_TITLE,
            this.i18nService.get(content.getAttribute(ATT_HTML_TITLE))
          );
        }
      });

      this.currentContent = KumuMenuContentIds.BUTTONS_CONTAINER;
    }

    this.reset();

    addKumuClickListeners(document.getElementById(MENU_CLOSE_BUTTON), () =>
      this.hide()
    );
  }

  /**
   * Create different contents and populate the {@link HtmlMenuContainerComponent#contentMap}
   */
  protected createContent(): void {
    const contentContainer = document.getElementById(
      KumuMenuContentIds.CONTENT_CONTAINER
    ) as HTMLDivElement;

    if (!contentContainer) {
      Log.throw(
        `Content container element with id '${KumuMenuContentIds.CONTENT_CONTAINER}' not found in DOM`
      );
      return;
    }
    this.contentMap = new Map();

    const rulesClass = registry.getClass<RulesContent>(KumuMenuContents.RULES);
    if (rulesClass !== undefined) {
      this.addMenuContent(KumuMenuContentIds.RULES_CONTAINER, () => {
        return new rulesClass(
          KumuMenuContentIds.RULES_CONTAINER,
          contentContainer
        );
      });
    }

    const settingsClass = registry.getClass<SettingsContent>(
      KumuMenuContents.SETTINGS
    );
    if (settingsClass !== undefined) {
      this.addMenuContent(KumuMenuContentIds.SETTINGS_CONTAINER, () => {
        return new settingsClass(
          KumuMenuContentIds.SETTINGS_CONTAINER,
          contentContainer
        );
      });
    }

    const autoplayClass = registry.getClass<AutoplayContent>(
      KumuMenuContents.AUTOPLAY
    );
    if (autoplayClass !== undefined) {
      this.addMenuContent(KumuMenuContentIds.AUTOPLAY_CONTAINER, () => {
        return new autoplayClass(
          KumuMenuContentIds.AUTOPLAY_CONTAINER,
          contentContainer,
          () => this.hide()
        );
      });
    }

    const buyBonusClass = registry.getClass<BuyBonusContent>(
      KumuMenuContents.BUY_BONUS
    );
    if (buyBonusClass !== undefined) {
      this.addMenuContent(KumuMenuContentIds.BUY_BONUS_CONTAINER, () => {
        return new buyBonusClass(
          KumuMenuContentIds.BUY_BONUS_CONTAINER,
          contentContainer,
          this.menuContainer,
          () => this.hide()
        );
      });
    }

    const paytableClass = registry.getClass<PaytableContent>(
      KumuMenuContents.PAYTABLE
    );
    if (paytableClass !== undefined) {
      this.addMenuContent(KumuMenuContentIds.PAYTABLE_CONTAINER, () => {
        return new paytableClass(
          KumuMenuContentIds.PAYTABLE_CONTAINER,
          contentContainer
        );
      });
    }

    const buttonsClass = registry.getClass<ButtonsContent>(KumuMenuContents.BUTTONS);
    if (buttonsClass !== undefined) {
      this.addMenuContent(KumuMenuContentIds.BUTTONS_CONTAINER, () => {
        return new buttonsClass(
          KumuMenuContentIds.BUTTONS_CONTAINER,
          contentContainer
        );
      });
    }
  }

  private addMenuContent(
    id: string,
    factory: () => { getId(): string; getContent(): HTMLDivElement }
  ): void {
    try {
      const content = factory();
      this.contentMap.set(content.getId(), content.getContent());
    } catch (error) {
      Log.e(
        `[HtmlMenuContainerComponent] Failed to create menu content '${id}'`,
        error
      );
    }
  }

  /** Create HTML for menu container */
  protected getMenuContainer(): string {
    return renderTemplate(menuContainerTemplate, {
      id_menu_container: KumuMenuContentIds.MENU_CONTAINER,
      id_menu_title: KumuMenuContentIds.MENU_TITLE,
      id_close_button: MENU_CLOSE_BUTTON,
      id_content_container: KumuMenuContentIds.CONTENT_CONTAINER,
    });
  }

  /**
   * Show the menu and activate the overlay
   * @returns The promise resolving at the end of the show animation
   */
  public show(): Promise<void> {
    if (this.stateService.getCurrentState().name !== KumuStates.IDLE) {
      return Promise.resolve();
    }
    this.showOverlay(this.properties.showOverlayProps);
    return this.transitionIn.play();
  }

  /**
   * Hide the menu and activate the overlay
   * @returns The promise resolving at the end of the hide animation
   */
  public hide(): Promise<void> {
    this.hideOverlay(this.properties.hideOverlayProps);
    return this.transitionOut.play();
  }

  /**
   * Show the overlay making sure it at it's rigth place
   * @param props - Properties for the overlay show animation
   * @returns The promise resolving at the end of the show animation
   */
  protected async showOverlay(
    props?: DeepPartial<IKumuOverlayProps>
  ): Promise<void> {
    if (this.menuContainer.firstElementChild.id !== KumuOverlayIds.CONTAINER) {
      this.overlay.move('beforebegin', this.menuContainer);
    }
    return this.overlay.show(props);
  }

  /**
   * Hide the overlay
   * @param props - Properties for the overlay shide animation
   * @returns The promise resolving at the end of the hide animation
   */
  protected async hideOverlay(
    props?: DeepPartial<IKumuOverlayProps>,
    callbackComplete?: () => void
  ): Promise<void> {
    return this.overlay.hide(props, callbackComplete);
  }

  /**
   * Initialise the In animation of the menu
   */
  protected setInAnimation(): void {
    const { transitionInClass: InClass } = this.properties;
    this.transitionIn = new InClass(this.menuContainer);
    this.transitionIn.setProps(this.properties.transitionInProps);
  }

  /**
   * Initialise the Out animation of the menu
   */
  protected setOutAnimation(): void {
    const { transitionOutClass: OutClass } = this.properties;
    this.transitionOut = new OutClass(this.menuContainer);
    this.transitionOut.setProps(
      Object.assign(this.properties.transitionOutProps, {
        onCompleteCallback: () => this.reset(),
      })
    );
  }

  /**
   * Reset the menu to the content
   * @param forceIdContent - Id of content to show if not list
   * @defaultValue MenuButton
   */
  public reset(forceIdContent: string = KumuMenuContentIds.BUTTONS_CONTAINER) {
    if (!this.contentMap) {
      console.warn('ContentMap is not initialized. Cannot reset menu content.');
      return;
    }

    const currentContent = this.contentMap.get(this.currentContent);
    if (currentContent) {
      currentContent.style.display = 'none';
    }

    const content = this.contentMap.get(forceIdContent);
    if (content) {
      content.style.display = content.getAttribute(ATT_ORIGIN_DISPLAY);
      content.style.opacity = '1';
      this.currentContent = forceIdContent;

      if (this.menuTitle) {
        this.menuTitle.innerHTML = content.getAttribute(ATT_HTML_TITLE);
      }

      if (this.menuContainer) {
        this.menuContainer.style.width = content.getAttribute(ATT_MENU_WIDTH);
        this.menuContainer.style.height = content.getAttribute(ATT_MENU_HEIGHT);
      }
    }
  }

  /**
   * Animation to change the content in the main container
   * @param idContent - Id of the content wanted for display
   */
  public async changeContentTo(idContent: KumuMenuContentIds) {
    const contentFrom = this.contentMap.get(this.currentContent);
    const contentTo = this.contentMap.get(idContent);
    await new Promise((resolve: (value?: void) => void) => {
      gsap.to(contentFrom, {
        opacity: 0,
        duration: this.properties.changeContentProps.duration / 2,
        onComplete: () => {
          contentFrom.style.display = 'none';
        },
      });
      gsap.to(this.menuContainer, {
        height: contentTo.getAttribute(ATT_MENU_HEIGHT),
        width: contentTo.getAttribute(ATT_MENU_WIDTH),
        duration: this.properties.changeContentProps.duration / 2,
        delay: this.properties.changeContentProps.duration / 4,
        onComplete: () => {
          this.currentContent = contentTo.id;
          resolve();
        },
      });
      gsap.to(contentTo, {
        opacity: 1,
        duration: this.properties.changeContentProps.duration / 2,
        delay: this.properties.changeContentProps.duration / 2,
        onStart: () => {
          contentTo.style.opacity = '0';
          contentTo.style.display = contentTo.getAttribute(ATT_ORIGIN_DISPLAY);
          this.menuTitle.innerHTML = contentTo.getAttribute(ATT_HTML_TITLE);
        },
      });
    });
  }
}
