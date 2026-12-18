import tabBtnTemplate from '@kumu/components/debug-tool/content/tab-btn.html.ejs';
import {
ATT_HTML_TITLE,
KumuDebugIds,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import { EventsService } from '@kumu/services/events/events-service';
import { svgSheet } from '@kumu/services/services-enums';
import { Log,renderTemplate } from '@kumu/utils';

/**
 * Modele for class for content to insert the debug tool
 */
export abstract class AbstractDebugContent {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  /** Debug tool service {@link DebugToolService} */
  protected debugToolService: DebugToolService;
  /** Assets service {@link AssetService} */
  protected assetService: AssetService;
  /** HTML container div for the current tool*/
  protected content: HTMLDivElement;
  /** HTML tab for the current tool */
  protected tab: HTMLLIElement;

  constructor(
    protected id: string,
    protected contentContainer: HTMLDivElement,
    protected tabContainer: HTMLDivElement,
    protected tabAsset: string
  ) {
    this.eventsService = registry.getService(EventsService);
    this.debugToolService = registry.getService(DebugToolService);

    this.assetService = registry.getService(AssetService);
  }

  public setup(): void {
    this.initComponentAndServices();

    const content = this.createContent();
    this.contentContainer.insertAdjacentHTML('beforeend', content);
    this.content = document.getElementById(this.id) as HTMLDivElement;
    if (!this.content) {
      Log.throw(
        `[DebugTool] Content '${this.id}' disabled: content element was not created.`
      );
    }

    const tab = this.createTabBtn(this.tabAsset);
    this.tabContainer.insertAdjacentHTML('beforeend', tab);
    this.tab = document.getElementById(
      KumuDebugIds.TAB_BTN_PREFIX + this.id
    ) as HTMLLIElement;
    if (!this.tab) {
      Log.throw(
        `[DebugTool] Content '${this.id}' disabled: tab element was not created.`
      );
    }

    this.initHtmlElements();
    this.createListeners();
  }

  /**
   * Call for each tool in the init function of the debugTool Component
   */
  public abstract init(): void;

  /**
   * Get the Id of the tool
   * @returns Id of the content
   */
  public getId(): string {
    return this.id;
  }

  /**
   * Get the HTML content of the tool
   * @returns The HTML content
   */
  public getContent(): HTMLDivElement {
    return this.content;
  }

  /**
   * Get the HTML tab of the tool
   * @returns The HTML tab
   */
  public getTabBtn(): HTMLLIElement {
    return this.tab;
  }

  /**
   * Create the string for the content to be inserted as HTML
   * @returns The string of the HTML to insert
   */
  protected abstract createContent(): string;

  /**
   * Create the string for the insertion of the tab as HTML
   * @param assetSvg - name of the svg
   * @returns The string of the HTML to insert
   */
  protected createTabBtn(assetSvg: string): string {
    return renderTemplate(tabBtnTemplate, {
      tab_prefix: KumuDebugIds.TAB_BTN_PREFIX,
      content_id: this.id,
      tab_btn_data: KumuDebugIds.TAB_BTN_DATA,
      content_svg: this.assetService.svgFromSheet(svgSheet.debug, assetSvg),
      content_title: this.content?.getAttribute(ATT_HTML_TITLE) || '',
    });
  }

  /**
   * Create Listeners for the tool
   */
  protected abstract createListeners(): void;

  /**
   * Initialise component and services before the content insertion
   */
  protected abstract initComponentAndServices(): void;

  /**
   * Initialise HTML elements after the content insertion
   */
  protected abstract initHtmlElements(): void;
}
