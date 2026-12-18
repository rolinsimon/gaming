import { CtSymbol } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol';
import { KumuCheatToolIds } from '@kumu/components/debug-tool/debug-tool-enums';

/**
 * Symbol specially for the selection part
 */
export class CtSymbolSelection extends CtSymbol {
  constructor(id: string, container: HTMLDivElement, symbolId: string) {
    super(id, container, symbolId, 'afterbegin');
    if (symbolId === KumuCheatToolIds.RESEARCH_ANY_SYMBOL_ID) {
      this.cheatTool.addToSelectionSymbolMap(symbolId, this.svg);
    } else {
      this.cheatTool.addToSelectionSymbolMap(symbolId, this.image);
    }
    this.parentDiv.addEventListener('click', () => {
      this.onSymbolSelectionClick();
    });
  }

  /**
   * Action on click on a selection symbol
   */
  protected onSymbolSelectionClick(): void {
    this.cheatTool.setSelectedSymbol(undefined);
    this.cheatTool
      .getSelectionSymbolMap()
      .forEach((symbolImg: HTMLImageElement, key: string) => {
        if (key === this.symbolId) {
          symbolImg.style.opacity = '1';
          symbolImg.style.scale = '1';
          this.cheatTool.setSelectedSymbol(this.symbolId);
        } else {
          symbolImg.style.opacity = '0.5';
          symbolImg.style.scale = '0.8';
        }
      });
  }
}
