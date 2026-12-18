/**
 * Reel at the moment of the creation of the spin
 */
export class CtSpinReel {
  constructor(
    /** Index of the reel in the grid*/
    protected gridIndex: number,
    /** Index of reelset stop  */
    protected stopIndex: number,
    /** Type of reel */
    protected type: string,
    /** Is freespin reelset */
    protected isFreespinReelset: boolean,
    /** Index of the reelset*/
    protected reelIndex: number,
    /** Index of the extra reel */
    protected extraIndex: number,
    /** Ids of the extra symbols */
    protected extraSymbolIds: string[]
  ) {}

  /**
   * @returns Index of the reel in the grid
   */
  public getGridIndex(): number {
    return this.gridIndex;
  }

  /**
   * @returns Index of reelset stop
   */
  public getStopIndex(): number {
    return this.stopIndex;
  }

  /**
   * @returns Type of reel
   */
  public getType(): string {
    return this.type;
  }

  /**
   * @returns Index of the reelset
   */
  public getReelIndex(): number {
    return this.reelIndex;
  }

  /**
   * @returns Index of the extra reel
   */
  public getExtraIndex(): number {
    return this.extraIndex;
  }

  /**
   * @returns Ids of the extra symbols
   */
  public getExtraSymbols(): string[] {
    return this.extraSymbolIds;
  }
}
