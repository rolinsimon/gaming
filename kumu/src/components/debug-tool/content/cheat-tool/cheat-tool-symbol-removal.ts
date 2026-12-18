import { CtSymbol } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol';

/**
 * Symbol specially for the remove symbols from reelset
 */
export class CtSymbolRemoval extends CtSymbol {
  constructor(id: string, container: HTMLDivElement, symbolId: string) {
    super(id, container, symbolId, 'afterbegin');
    this.parentDiv.style.height = '100%';
    this.parentDiv.addEventListener('click', () => {
      this.onSymbolRemoveClick();
    });
  }

  /**
   * Action on click on a selection symbol
   */
  protected onSymbolRemoveClick(): void {
    this.cheatTool.removeSymbolRemoval(this.symbolId);
    this.destroy();
  }

  public destroy() {
    this.parentDiv.innerHTML = '';
    if (this.parentDiv.parentElement !== null) {
      this.parentDiv.parentElement.removeChild(this.parentDiv);
    }
  }
}
