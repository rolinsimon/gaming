import { BaseComponent } from '@kumu/components/base-component';
import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import { CheatToolContent } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-content';
import {
  ATT_ORIGIN_DISPLAY,
  defaultDebugProps,
  DEV_OVERLAYS_HIDDEN_CLASS,
  KumuDebugContentIds,
  KumuDebugIds,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { IKumuDebugProps } from '@kumu/components/debug-tool/debug-tool-interfaces';
import { HtmlOverlayComponent } from '@kumu/components/html/overlay/html-overlay-component';
import { KumuOverlayIds } from '@kumu/components/html/overlay/html-overlay-enums';
import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import {
  AlohaCanvas,
  KumuDebugContents
} from '@kumu/core-enums';
import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { CanvasService } from '@kumu/services/canvas/canvas-service';

import debugToolTemplate from '@kumu/components/debug-tool/debug-tool.html.ejs';
import { registry } from '@kumu/registry/registry';
import { Log, renderTemplate } from '@kumu/utils';
import { AudioDebugContent } from './content/audio-debug-content';
import { ForceDebugContent } from './content/force-debug-content';
import { KmsDebugContent } from './content/kms-debug-content';

/**
 * Component containing all the tools to help to Dev/Debug
 * like CheatTool, Force, comms, anim, states, audio and version's info
 */
export class DebugToolComponent extends BaseComponent<IKumuDebugProps> {
  /** HTML container of all the tools */
  protected debugContainer: HTMLDivElement;
  /** Map to store and manage each tool */
  protected contentMap: Map<string, AbstractDebugContent>;
  /** Id of the current tool showing */
  protected currentContent: string;
  /** Current state of the debug tool hiddin or open */
  protected isOpen: boolean;
  /** Whether development/staging overlays are hidden via `h` */
  protected overlaysHidden: boolean;
  /** Component to blur the game */
  private overlay: HtmlOverlayComponent;
  /** Current state of the debug tool hiddin or open */
  protected hacksawUi: HTMLDivElement;
  /** Button to open close the debug tool*/
  protected shortcutButton: HTMLButtonElement;

  constructor(props?: DeepPartial<IKumuDebugProps>) {
    super(props);
    this.defaultProperties = defaultDebugProps;
  }

  public init(): void {
    if (__DEBUG__ || __STAGING__) {
      this.isOpen = false;
      this.overlaysHidden = false;
      this.overlay = registry.getComponent(HtmlOverlayComponent);

      this.createDebugContainer();
      this.createContent();
      this.hacksawUi = document.getElementById(
        KumuDebugIds.HACKSAW_UI
      ) as HTMLDivElement;

      this.contentMap.forEach((debugClass: AbstractDebugContent) => {
        try {
          debugClass.setup();
          debugClass.init();
        } catch (error) {
          Log.w(
            `[DebugTool] Content '${debugClass.getId()}' disabled because it could not be configured.`,
            error
          );
          debugClass.getContent()?.remove();
          debugClass.getTabBtn()?.remove();
          this.contentMap.delete(debugClass.getId());
          return;
        }

        const content = debugClass.getContent();
        if (!content) {
          Log.w('[DebugToolComponent] Content is null for', debugClass);
          return;
        }
        content.setAttribute(ATT_ORIGIN_DISPLAY, content.style.display);
        content.style.display = 'none';
        const button = debugClass.getTabBtn();
        button.addEventListener('click', () =>
          this.changeContentTo(
            button.getAttribute(
              KumuDebugIds.TAB_BTN_DATA
            ) as KumuDebugContentIds
          )
        );
      });

      const lastOpen = localStorage.getItem(
        KumuDebugContentIds.LOCAL_STORAGE_LAST_TOOL_ID
      );
      const allkeys = [...this.contentMap.keys()];
      if (allkeys.length === 0) {
        Log.w('[DebugToolComponent] No debug content could be initialised.');
        return;
      }

      if (lastOpen === undefined || allkeys.includes(lastOpen) === false) {
        this.changeContentTo(allkeys[0] as KumuDebugContentIds);
      } else {
        this.changeContentTo(lastOpen as KumuDebugContentIds);
      }

      this.addListeners();
      window.oncontextmenu = null;
      document.body.insertAdjacentElement('beforeend', this.debugContainer);
      document.body.insertAdjacentElement('beforeend', this.shortcutButton);
    }
  }

  /**
   * Create the HTML Container of the component
   * @param props - Properties for the component
   */
  private createDebugContainer(): void {
    const menu = this.getDebugContainer();

    const htmlStage = registry.getService(CanvasService).getHtmlStage(AlohaCanvas.canvasHtml);
    htmlStage.insertAdjacentHTML('beforeend', menu);

    this.debugContainer = document.getElementById(
      KumuDebugIds.DEBUG_CONTAINER
    ) as HTMLDivElement;
    this.debugContainer.style.display = 'none';

    this.shortcutButton = document.getElementById(
      KumuDebugIds.SHORTCUT_BUTTON
    ) as HTMLButtonElement;
    this.shortcutButton.addEventListener('click', () => {
      this.setOpen(!this.isOpen);
    });
  }

  /**
   * Create the string to be inserted as HTML content
   * @returns The string of the HTML to insert
   */
  protected getDebugContainer(): string {
    return renderTemplate(debugToolTemplate, {
      debug_modal_id: KumuDebugIds.DEBUG_CONTAINER,
      debug_content_id: KumuDebugIds.CONTENT_CONTAINER,
      tab_container_id: KumuDebugIds.TAB_CONTAINER,
      tab_prefix: KumuDebugIds.TAB_BTN_PREFIX,
      comms_id: KumuDebugContentIds.COMMS,
      tab_btn_data: KumuDebugIds.TAB_BTN_DATA,
      shortcut_debug_tool: KumuDebugIds.SHORTCUT_BUTTON,
    });
  }

  /**
   * To Show or Hide the component
   * @param opening - Showing or hiding
   * @returns The state open or not of the component
   */
  public setOpen(opening: boolean = true): boolean {
    if (opening === true) {
      this.show();
    } else {
      this.hide();
    }
    return opening;
  }

  /**
   * Show the component and the overlay
   */
  public show(): void {
    if (this.currentContent === KumuDebugContentIds.CHEAT_TOOL) {
      this.getCheatTool()?.initAtFirstShow();
    }
    this.showOverlay(this.properties.showOverlayProps);
    this.debugContainer.style.display = 'block';
    this.isOpen = true;
    if (this.hacksawUi) {
      this.hacksawUi.style.display = 'none';
    }
  }

  /**
   * Hide the component and the overlay
   */
  public hide(): void {
    this.hideOverlay(this.properties.hideOverlayProps);
    this.debugContainer.style.display = 'none';
    this.isOpen = false;
    if (this.hacksawUi) {
      this.hacksawUi.style.display = '';
    }
  }

  /**
   * Show the overlay to blur and darken the main game
   * @param props - Properties for the overlay
   * @returns The promise resolviong at the end of the show animation
   */
  protected async showOverlay(
    props?: DeepPartial<IKumuOverlayProps>
  ): Promise<void> {
    if (this.debugContainer.firstElementChild.id !== KumuOverlayIds.CONTAINER) {
      this.overlay.move('beforebegin', this.debugContainer);
    }
    return this.overlay.show(props);
  }

  /**
   * Hide the overlay to blur and darken the main game
   * @param props - Properties for the overlay
   * @returns The promise resolviong at the end of the hide animation
   */
  protected async hideOverlay(
    props?: DeepPartial<IKumuOverlayProps>,
    callbackComplete?: () => void
  ): Promise<void> {
    return this.overlay.hide(props, callbackComplete);
  }

  /**
   * Initialize all the classes different tools.
   */
  protected createContent(): void {
    const contentContainer = document.getElementById(
      KumuDebugIds.CONTENT_CONTAINER
    ) as HTMLDivElement;
    if (!contentContainer) {
      Log.throw(
        `Content container element with id '${KumuDebugIds.CONTENT_CONTAINER}' not found in DOM`
      );
      return;
    }
    this.contentMap = new Map();

    const tabContainer = document.getElementById(
      KumuDebugIds.TAB_CONTAINER
    ) as HTMLDivElement;

    if (registry.hasClass(KumuDebugContents.KMS)) {
      const kmsClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.KMS
      );
      const kms = new kmsClass(
        KumuDebugContentIds.KMS,
        contentContainer,
        tabContainer,
        'comms_tool'
      );
      this.contentMap.set(kms.getId(), kms);
    } else {
      const kms = new KmsDebugContent(
        KumuDebugContentIds.KMS,
        contentContainer,
        tabContainer,
        'comms_tool'
      );
      this.contentMap.set(kms.getId(), kms);
    }

    if (registry.hasClass(KumuDebugContents.FORCE)) {
      const forceClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.FORCE
      );
      const force = new forceClass(
        KumuDebugContentIds.FORCE,
        contentContainer,
        tabContainer,
        'force_tool'
      );
      this.contentMap.set(force.getId(), force);
    }

    if (registry.hasClass(KumuDebugContents.CHEAT_TOOL)) {
      const cheatToolClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.CHEAT_TOOL
      );
      const cheatTool = new cheatToolClass(
        KumuDebugContentIds.CHEAT_TOOL,
        contentContainer,
        tabContainer,
        'bug_tool',
        this.properties.cheatToolProps
      );
      this.contentMap.set(cheatTool.getId(), cheatTool);
    }

    if (registry.hasClass(KumuDebugContents.COMMS)) {
      const commsClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.COMMS
      );
      const comms = new commsClass(
        KumuDebugContentIds.COMMS,
        contentContainer,
        tabContainer,
        'comms_tool'
      );
      this.contentMap.set(comms.getId(), comms);
    }

    if (registry.hasClass(KumuDebugContents.ANIMS)) {
      const animsClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.ANIMS
      );
      const anims = new animsClass(
        KumuDebugContentIds.ANIMS,
        contentContainer,
        tabContainer,
        'anims_tool'
      );
      this.contentMap.set(anims.getId(), anims);
    }

    if (registry.hasClass(KumuDebugContents.STATES)) {
      const statesClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.STATES
      );
      const states = new statesClass(
        KumuDebugContentIds.STATES,
        contentContainer,
        tabContainer,
        'states_tool'
      );
      this.contentMap.set(states.getId(), states);
    }

    if (registry.hasClass(KumuDebugContents.TESTING)) {
      const testingClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.TESTING
      );
      const testing = new testingClass(
        KumuDebugContentIds.TESTING,
        contentContainer,
        tabContainer,
        'testing_tool'
      );
      this.contentMap.set(testing.getId(), testing);
    }

    if (registry.hasClass(KumuDebugContents.AUDIO)) {
      const audioClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.AUDIO
      );
      const audio = new audioClass(
        KumuDebugContentIds.AUDIO,
        contentContainer,
        tabContainer,
        'sounds_tool'
      );
      this.contentMap.set(audio.getId(), audio);
    }

    if (registry.hasClass(KumuDebugContents.INFO)) {
      const infoClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.INFO
      );
      const info = new infoClass(
        KumuDebugContentIds.INFO,
        contentContainer,
        tabContainer,
        'info_tool'
      );
      this.contentMap.set(info.getId(), info);
    }

    if (registry.hasClass(KumuDebugContents.MATH)) {
      const mathClass = registry.getClass<AbstractDebugContent>(
        KumuDebugContents.MATH
      );
      const math = new mathClass(
        KumuDebugContentIds.MATH,
        contentContainer,
        tabContainer,
        'info_tool'
      );
      this.contentMap.set(math.getId(), math);
    }
  }

  /**
   *
   * @returns The Cheattool's instance
   */
  public getCheatTool(): CheatToolContent | undefined {
    return this.contentMap.get(
      KumuDebugContentIds.CHEAT_TOOL
    ) as CheatToolContent;
  }

  /**
   *
   * @returns The Audio's instance
   */
  public getAudioTool(): AudioDebugContent {
    return this.contentMap.get(KumuDebugContentIds.AUDIO) as AudioDebugContent;
  }

  public getScenarioUiText(): HtmlDualDiv | undefined {
    const forceContent = this.contentMap.get(
      KumuDebugContentIds.FORCE
    ) as ForceDebugContent;
    return forceContent?.getUiText();
  }

  /**
   * Opening closing component on pressed key 'D', hide overlays on 'H'
   * @param event - Keyboard Event on listener
   */
  protected onKeyDownHandler(event: KeyboardEvent): void {
    if (this.isTextInputTarget(event.target)) {
      return;
    }
    if (event.key === 'd' || event.key === 'D') {
      if (this.overlaysHidden) {
        this.setDevOverlaysHidden(false);
      }
      this.isOpen = this.setOpen(!this.isOpen);
    }
    if (event.key === 'h' || event.key === 'H') {
      this.setDevOverlaysHidden(!this.overlaysHidden);
    }
  }

  /**
   * Skip debug shortcuts while typing in form fields
   * @param target - Event target from the keyboard event
   */
  protected isTextInputTarget(target: EventTarget | null): boolean {
    if (!(target instanceof HTMLElement)) {
      return false;
    }
    const tag = target.tagName;
    return (
      tag === 'INPUT' ||
      tag === 'TEXTAREA' ||
      tag === 'SELECT' ||
      target.isContentEditable
    );
  }

  /**
   * Toggle development/staging overlay chrome for screenshots or playtesting
   * @param hidden - Whether overlays should be hidden
   */
  protected setDevOverlaysHidden(hidden: boolean): void {
    this.overlaysHidden = hidden;
    document.body.classList.toggle(DEV_OVERLAYS_HIDDEN_CLASS, hidden);
    if (hidden && this.isOpen) {
      this.setOpen(false);
    }
  }

  /**
   * Add listeners on close button and key
   */
  protected addListeners(): void {
    document
      .getElementById('debug-tool-close-btn')
      .addEventListener('click', () => this.onCloseBtnClickHandler());
    window.addEventListener('keydown', (e) => this.onKeyDownHandler(e));
  }

  /**
   * Hide Component on click on the close button
   */
  protected onCloseBtnClickHandler(): void {
    this.setOpen(false);
  }

  /**
   * Change from one tool to the other
   * @param idContent - Id of the tool that needed to be displayed
   */
  public async changeContentTo(idContent: KumuDebugContentIds) {
    if (idContent === KumuDebugContentIds.CHEAT_TOOL && this.isOpen === true) {
      this.getCheatTool()?.initAtFirstShow();
    }

    if (this.currentContent !== undefined) {
      if (this.contentMap.get(this.currentContent) === undefined) {
        this.currentContent = [...this.contentMap.keys()][0];
      }
      const contentFrom = this.contentMap.get(this.currentContent).getContent();
      contentFrom.style.display = 'none';
      const tabFrom = this.contentMap.get(this.currentContent).getTabBtn();
      tabFrom.style.backgroundColor = '';
      tabFrom.style.color = '';
    }

    if (this.contentMap.get(idContent) === undefined) {
      idContent = [...this.contentMap.keys()][0] as KumuDebugContentIds;
    }

    const contentTo = this.contentMap.get(idContent).getContent();
    contentTo.style.display = contentTo.getAttribute(ATT_ORIGIN_DISPLAY);
    const tabTo = this.contentMap.get(idContent).getTabBtn();
    tabTo.style.backgroundColor = '#166534';
    tabTo.style.color = '#FFFFFF';

    this.currentContent = contentTo.id;
    localStorage.setItem(
      KumuDebugContentIds.LOCAL_STORAGE_LAST_TOOL_ID,
      contentTo.id
    );
  }
}
