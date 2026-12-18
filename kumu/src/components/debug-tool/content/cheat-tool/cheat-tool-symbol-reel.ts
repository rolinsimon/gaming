import { CtSymbol } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol';
import { ctReelType } from '@kumu/components/debug-tool/debug-tool-enums';

const columnColors: string[] = [
  '#4b2020',
  `#00244b`,
  `#10244b`,
  `#20244b`,
  `#30244b`,
  '#4b2020',
];

/**
 * Symbol specially for the grid of reel
 */
export class CtSymbolReel extends CtSymbol {
  constructor(
    id: string,
    container: HTMLDivElement,
    symbolId: string,
    /** Position X in grid */
    protected posX: number,
    /** Position Y in grid */
    protected posY: number,
    /** Type of the reel of the symbol */
    protected type: ctReelType,
    /** Index reelSet */
    protected indexReelSet: number,
    /** Is on Extra Grid or base one */
    protected isExtra: boolean = false,
    where: InsertPosition = 'afterbegin'
  ) {
    super(id, container, symbolId, where);
    this.image.style.backgroundColor =
      type === ctReelType.BELT ? columnColors[0] : columnColors[posX];
    this.parentDiv.addEventListener('click', () => {
      this.onSymbolReelsClick();
    });

    this.cheatTool.setGridDivValue(this.isExtra, posX, posY, this);
    if (this.isExtra === false) {
      this.cheatTool.setReelSetDiv(type, indexReelSet, this);
    }
  }

  /**
   * Action on click of a symbol from the grid
   */
  protected onSymbolReelsClick(): void {
    if (this.cheatTool.getSelectedSymbol() === undefined) {
      return;
    }
    this.setImageSrc(this.cheatTool.getSelectedSymbol());
    this.symbolId = this.cheatTool.getSelectedSymbol();
  }

  /**
   * Return the X position on the grid
   * @returns
   */
  public getX(): number {
    return this.posX;
  }

  /**
   * Return the Y position on the grid
   * @returns
   */
  public getY(): number {
    return this.posY;
  }

  /**
   * Move down a symbol on extra grid
   */
  public moveDown(): void {
    this.posY--;
  }

  /**
   * Detroy of the symbol
   */
  public destroy(): void {
    this.parentDiv.innerHTML = '';
    this.container.removeChild(this.parentDiv);
  }
}
