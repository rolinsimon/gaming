import { CheatToolContent } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-content';
import { DebugToolComponent } from '@kumu/components/debug-tool/debug-tool-component';
import {
KumuCheatToolIds,
suffixImg,
suffixSvg,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { IStandardSymbolProps } from '@kumu/components/reels/symbol/symbol-props';
import { AssetService } from '@kumu/services/assets/asset-service';
import { svgSheet } from '@kumu/services/services-enums';
import { Log,renderTemplate } from '@kumu/utils';

import cheatToolSymbolTemplate from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol-content.html.ejs';
import { registry } from '@kumu/registry/registry';

/**
 * Classe to manage the image of a symbol and its container
 */
export class CtSymbol {
  /** Asset Service {@link AssetService} */
  protected assetService: AssetService;
  /** Cheat tool {@link CheatToolContent} */
  protected cheatTool: CheatToolContent;
  /** Html Image of the symbol */
  protected image: HTMLImageElement;
  /** Html Svg to replace the symbol */
  protected svg: HTMLImageElement;
  /** Html Div container */
  protected parentDiv: HTMLDivElement;
  /** Properties of game symbols */
  protected propsSymbols: {
    [key: string]: Partial<IStandardSymbolProps>;
  };

  constructor(
    /** Id of the HTML symbol */
    protected id: string,
    /** Container of the symbol */
    protected container: HTMLDivElement,
    /** Id of the symbol */
    protected symbolId: string,
    where: InsertPosition
  ) {
    this.assetService = registry.getService(AssetService);
    const reelsProps = registry.getComponent(ReelsComponent).getProps();

    this.cheatTool = registry.getComponent(DebugToolComponent).getCheatTool();

    this.propsSymbols = reelsProps.standardReels.reelsDefault.symbols;
    Object.keys(reelsProps.boosterBeltReels.reelsDefault.symbols).forEach(
      (symbolId) => {
        if (this.propsSymbols[symbolId] === undefined) {
          this.propsSymbols[symbolId] =
            reelsProps.boosterBeltReels.reelsDefault.symbols[symbolId];
        }
      }
    );

    const symbolText = this.createContent();
    container.insertAdjacentHTML(where, symbolText);
    this.image = document.getElementById(id + suffixImg) as HTMLImageElement;
    this.image.id = '';
    this.svg = document.getElementById(id + suffixSvg) as HTMLImageElement;
    this.svg.id = '';
    this.svg.style.padding = '0.5rem';
    this.setImageSrc(symbolId);
    this.parentDiv = this.image.parentElement as HTMLDivElement;
  }

  /**
   * Create the string for the content to be inserted as HTML
   * @returns The string of the HTML to insert
   */
  protected createContent(): string {
    return renderTemplate(cheatToolSymbolTemplate, {
      symbol_select_img_id: this.id + suffixImg,
      symbol_select_svg_id: this.id + suffixSvg,
      symbol_img: '',
    });
  }

  /**
   * Get the Id of the Symbol
   * @returns Id of the Symbol
   */
  public getId(): string {
    return this.id;
  }

  /**
   * Access the Image of the symbol
   * @returns Image of the Symbol
   */
  public getImage(): HTMLImageElement {
    if (this.image.style.display === 'none') {
      Log.d('[CheatToolSymbol.getImage()] : symbol is SVG');
    }
    return this.image;
  }

  /**
   * Change the image of the symbol
   * Can switch to svg as well
   * @param symbolId - Id of the symbol
   */
  public setImageSrc(symbolId: string): void {
    if (symbolId === KumuCheatToolIds.SYMBOL_EMPTY_PREFIX) {
      this.svg.style.display = 'none';
      this.image.style.display = 'flex';
      this.image.innerHTML = '';
    } else if (symbolId === KumuCheatToolIds.RESEARCH_ANY_SYMBOL_ID) {
      this.svg.setAttribute(
        'xlink:href',
        this.assetService.svgFromSheet(svgSheet.debug, 'bug_tool')
      );
      this.svg.style.display = 'flex';
      this.image.style.display = 'none';
    } else {
      if (this.propsSymbols[symbolId] !== undefined) {
        this.image.src = this.assetService.getHtmlSrcFromAtlas(
          this.propsSymbols[symbolId].static.frame
        );
      }
      this.symbolId = symbolId;
      this.svg.style.display = 'none';
      this.image.style.display = 'flex';
    }
  }

  /**
   * Access the div parent of the symbol
   * @returns Html Div parent of the symbol
   */
  public getParent(): HTMLDivElement {
    return this.parentDiv;
  }

  /**
   * Access the ID of the symbol
   * @returns The Id of the symbol
   */
  public getSymbolId(): string {
    return this.symbolId;
  }
}
