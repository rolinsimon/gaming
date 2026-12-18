import { createCtSvgSymbol } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-function';
import { CtSpinHandler } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-handler';
import { CtSpinReel } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-reel';
import { DebugToolComponent } from '@kumu/components/debug-tool/debug-tool-component';
import {
  CtSpinType,
  ctReelType,
  ctReelTypeFromMode,
  ctSvgNames,
} from '@kumu/components/debug-tool/debug-tool-enums';
import {
  ICtCallRecord,
  ICtSpinRequest,
} from '@kumu/components/debug-tool/debug-tool-interfaces';
import { UIComponent } from '@kumu/components/html/ui/ui-component';
import { registry } from '@kumu/registry/registry';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';

export const ctSpinAttribute = 'aria-spin';
export const ctSeparatorReels = '|';
export const ctSeparatorReelData = ';';
export const ctSeparatorSpins = '&';
export const ctScenarioGroupName = '[CT]-';
export const ctSpinCopiedClipboard = 'Spin Copied in clipboeard !';

/**
 * Spin basic use in Spin Handler
 */
export class CtSpin {
  /** Debut tool Component {@link DebugToolComponent} */
  protected debugToolComponent: DebugToolComponent;
  /** UI Component {@link UIComponent} */
  protected uiComponent: UIComponent;
  /** Debut tool Service {@link DebugToolService} */
  protected debugToolService: DebugToolService;
  /** Spin Handler of the cheat tool */
  protected spinHandler: CtSpinHandler;
  /** Type du SPIN */
  protected spinType: CtSpinType = CtSpinType.SPIN;
  /** HTML Div containing spin image and buttons*/
  protected parentDiv: HTMLDivElement;
  /** Image generated of the spin*/
  protected image: HTMLImageElement;
  /** Container of all spin of this type */
  protected spinContainer: HTMLDivElement;
  /** Array of buttons */
  protected svgUiBtns: HTMLElement[];
  /** Name Of the spin */
  protected spinTitle: string = null;

  constructor(
    /** The spin is freespin or not */
    protected isFreespinReelset: boolean,
    /** The spin is cascade or not */
    protected isCascadeSpin: boolean,
    /** List of ids of symbol to remove from reeset in case of cascading */
    protected symbolRemovalIds: string[] = [],
    /** Map of the reels */
    protected spinReels: Map<number, CtSpinReel> = null,
    /** Spin transformed in string */
    protected spinInString: string = null
  ) {
    this.debugToolService = registry.getService(DebugToolService);

    this.debugToolComponent = registry.getComponent(DebugToolComponent);
    this.uiComponent = registry.getComponent(UIComponent);
    this.svgUiBtns = [];
    if (spinInString !== null) {
      this.builtSpinfromString(spinInString);
    }
  }

  /**
   * Access the type of the spin
   * @returns The type of spin
   */
  public getSpinType(): CtSpinType {
    return this.spinType;
  }

  /**
   * Add the SpinHandler to this instance
   * @param spinHandler - SpinHandler
   */
  public addHandler(spinHandler: CtSpinHandler) {
    this.spinHandler = spinHandler;
  }

  /**
   * Is the spin is freespin or not
   * @returns boolean freespin or not
   */
  public isFreespin(): boolean {
    return this.isFreespinReelset;
  }

  /**
   * Set the spin is freespin or not
   * @param newFs - Is freespin or not
   */
  public setIsFreespin(newFs: boolean): void {
    this.isFreespinReelset = newFs;
  }

  /**
   * Is the spin is cascade or not
   * @returns boolean cascade or not
   */
  public isCascade(): boolean {
    return this.isCascadeSpin;
  }

  /**
   * Set the spin is Cascade or not
   * @param newFs - Is Cascade or not
   */
  public setIsCascade(newCascade: boolean): void {
    this.isCascadeSpin = newCascade;
  }

  /**
   * Access the reels of the spin
   * @returns Map of all reels
   */
  public getSpinReels(): Map<number, CtSpinReel> {
    return this.spinReels;
  }

  /**
   * Access the reels of the spin
   * @returns Map of all reels
   */
  public setSpinReels(newSpinReels: Map<number, CtSpinReel>): void {
    this.spinReels = newSpinReels;
  }

  /**
   * Access the reels of the spin
   * @returns Map of all reels
   */
  public getSymbolRemovals(): string[] {
    return this.symbolRemovalIds;
  }

  /**
   * Access the reels of the spin
   * @returns Map of all reels
   */
  public setSymbolRemovals(symbolRemovals: string[]): void {
    this.symbolRemovalIds = symbolRemovals;
  }

  /**
   * Unselect this spin and hide buttons
   */
  public unselect(): void {
    this.svgUiBtns.forEach((svgElement: HTMLElement) => {
      svgElement.style.display = 'none';
    });
    this.parentDiv.style.borderColor = 'white';
  }

  /**
   * Select this spin and show buttons
   */
  public select(): void {
    this.svgUiBtns.forEach((svgElement: HTMLElement) => {
      svgElement.style.display = 'flex';
    });
    this.parentDiv.style.borderColor = 'green';
  }

  /**
   * Set a new image for this spin
   * @param newSrc - New image
   */
  public setImage(newSrc: string): void {
    this.image.src = newSrc;
  }

  /**
   * Access main container of the spin
   * @returns Parent div
   */
  public getDivContainer(): HTMLDivElement {
    return this.parentDiv;
  }

  /**
   * Destroy this spin
   */
  public destroy() {
    if (this.parentDiv !== undefined) {
      this.spinContainer.removeChild(this.parentDiv);
      this.parentDiv.innerHTML = '';
    }
    this.spinReels = null;
  }

  /**
   * Transform the spin into string
   * @returns String representing the spin
   */
  public toString(): string {
    let theString = '';
    const fs = this.isFreespin() ? '1' : '0';
    const cascade = this.isCascade() ? '1' : '0';
    theString =
      fs +
      ctSeparatorReels +
      cascade +
      ctSeparatorReelData +
      this.symbolRemovalIds.join(ctSeparatorReelData);
    this.spinReels.forEach((reel: CtSpinReel) => {
      theString =
        theString +
        ctSeparatorReels +
        reel.getGridIndex() +
        ctSeparatorReelData +
        reel.getStopIndex() +
        ctSeparatorReelData +
        reel.getType() +
        ctSeparatorReelData +
        reel.getReelIndex() +
        ctSeparatorReelData +
        reel.getExtraIndex();
      if (this.spinHandler.getCheatToolProps().initExtraSymbol) {
        theString =
          theString + ctSeparatorReelData + reel.getExtraSymbols().join('');
      }
    });
    return theString;
  }

  /**
   * access TITLE
   * @returns name
   */
  public getSpinTitle(): string {
    return this.getFormatedSpinTitle(this.spinTitle);
  }
  /**
   * set TITLE
   * @param name - name
   */
  public setSpinTitle(name: string) {
    this.spinTitle = this.getFormatedSpinTitle(name);
  }

  /**
   * Format Spin TITLE
   * @param scenarioTitle - name
   */
  public getFormatedSpinTitle(scenarioTitle: string): string {
    let formatedTitle = '';
    if (scenarioTitle === null) {
      const date = new Date();
      formatedTitle = `${ctScenarioGroupName}${date.getTime()}`;
    } else {
      formatedTitle = `${ctScenarioGroupName}${scenarioTitle.replace(ctScenarioGroupName, '')}`;
    }
    return formatedTitle;
  }

  /**
   * Transform the spin into string for the server
   * @returns String to the format accapted by server
   */
  public formatForServer(): ICtSpinRequest {
    const fs = this.isFreespin() ? '1' : '0';

    const spinArr: ICtCallRecord[] = [];
    this.spinReels.forEach((reel: CtSpinReel) => {
      const spin: ICtCallRecord = {
        keyData: {
          actionType: this.isCascade() ? 'CASCADE' : 'SPIN',
          dataSet: `${ctReelTypeFromMode.get(fs).get(reel.getType())}`,
          setIndex: `Reel_${reel.getReelIndex()}`,
        },
        result: reel.getStopIndex(),
      };

      spinArr.push(spin);
    });
    const ctSpinRequest: ICtSpinRequest = {
      scenarioName: this.getFormatedSpinTitle(this.spinTitle),
      callRecords: spinArr,
    };
    return ctSpinRequest;
  }

  /**
   * Transform string to psin
   * @param ctSpinString - String to transform
   * @returns Spin created
   */
  public builtSpinfromString(ctSpinString: string): void {
    if (
      ctSpinString === '' ||
      ctSpinString === null ||
      ctSpinString === undefined
    ) {
      return;
    }
    const spinData = ctSpinString.split(ctSeparatorReels);
    this.isFreespinReelset = spinData[0] === '1';
    const cascadeData = spinData[1].split(ctSeparatorReelData);
    this.isCascadeSpin = cascadeData[0] === '1';
    for (let i = 1; i < cascadeData.length; i++) {
      this.symbolRemovalIds.push(cascadeData[i]);
    }
    this.spinReels = new Map();
    for (let i = 2; i < spinData.length; i++) {
      const reelData = spinData[i].split(ctSeparatorReelData);
      let type = reelData[2];
      if (this.isFreespin() === true) {
        type =
          type === ctReelType.FSBASE ? ctReelType.STANDARD : ctReelType.BELT;
      }
      this.spinReels.set(
        Number(reelData[0]),
        new CtSpinReel(
          Number(reelData[0]),
          Number(reelData[1]),
          type,
          this.isFreespin(),
          Number(reelData[3]),
          Number(reelData[4]),
          reelData[5] ? reelData[5].split('') : []
        )
      );
    }
  }

  /**
   * Create Parent Div, create buttons and add Image
   * @param imageSrc - Image
   * @param spinContainer - Container for the spin
   */
  public createSpinImage(imageSrc: string, spinContainer: HTMLDivElement) {
    this.setSpinContainer(spinContainer);
    const svgCloseBtn = createCtSvgSymbol(this.spinContainer, '0', '');

    this.image = document.createElement('img');
    this.image.src = imageSrc;
    this.image.className = 'max-h-full max-w-full';

    this.parentDiv = svgCloseBtn;
    this.parentDiv.insertAdjacentElement('afterbegin', this.image);
    this.parentDiv.className =
      this.parentDiv.className +
      ' relative mx-4 my-6 p-1 border border-solid border-white min-block-size';

    this.addButtons();

    this.svgUiBtns.forEach((svgElement: HTMLElement) => {
      this.parentDiv.insertAdjacentElement('beforeend', svgElement);
    });

    this.select();

    this.parentDiv.addEventListener('click', (event) => {
      event.stopImmediatePropagation();
      this.spinHandler.updateToolSpin(this);
      this.spinHandler.unselectSpinButtons();
      this.select();
    });
  }

  /**
   * Set container of the spin
   * @param spinContainer - Container for the spin
   */
  protected setSpinContainer(spinContainer: HTMLDivElement): void {
    this.spinContainer = spinContainer;
  }

  /**
   * Add buttons for this spni
   */
  protected addButtons(): void {
    this.addCloseButton();
    this.addSpinButton();
    this.addUpdateButton();
    this.addPositionButtons();
    this.addExportButton();
  }

  /**
   * Add spin button
   */
  protected addSpinButton(): void {
    this.addButton(ctSvgNames.spin, '-bottom-4 -left-4', () =>
      this.launchSpin()
    );
  }

  /**
   * Add update this spin button
   */
  protected addUpdateButton(): void {
    this.addButton(ctSvgNames.update, '-bottom-4 -right-4', () =>
      this.spinHandler.updateSpin(this)
    );
  }

  /**
   * Add button to move the position of the spin
   */
  protected addPositionButtons(): void {
    this.addButton(ctSvgNames.arrow_right, 'top-50% -right-4', () =>
      this.spinHandler.toNextSpinPosition(this)
    );
    this.addButton(ctSvgNames.arrow_left, 'top-50% -left-4', () =>
      this.spinHandler.toPreviousSpinPosition(this)
    );
  }

  /**
   * Add export button
   */
  protected addExportButton(): void {
    this.addButton(ctSvgNames.export, '-top-4 right-[50%]', () => {
      this.spinInString = this.toString();
      this.spinHandler.updateInputString(this.spinInString);
      navigator.clipboard.writeText(this.spinInString);
      this.spinHandler.updateMessageString(ctSpinCopiedClipboard);
    });
  }

  /**
   * Add close button
   */
  protected addCloseButton(): void {
    this.addButton(ctSvgNames.close, '-top-4 -right-4', () => {
      this.destroy();
      this.spinHandler.removeSpin(this);
    });
  }

  /**
   * Add button
   * @param svgName - Name image for the button
   * @param position - Position of the button in the button's container
   * @param callback - Fonction to call on button's event
   * @returns
   */
  protected addButton(
    svgName: string,
    position: string,
    callback: () => void
  ): HTMLDivElement {
    const svgBtn = createCtSvgSymbol(this.parentDiv, '0', svgName, 'beforeend');

    svgBtn.className =
      'hover:scale-105 hover:cursor-pointer absolute max-h-[25%] max-w-[25%] ' +
      position;

    svgBtn.addEventListener('click', (event) => {
      event.stopImmediatePropagation();
      callback();
    });
    this.svgUiBtns.push(svgBtn);

    return svgBtn;
  }

  /**
   * Action on spin button
   */
  protected launchSpin(): void {
    this.spinInString = this.toString();
    this.debugToolService.recordHistorySpin(this.spinInString);
    this.spinHandler.updateSpin(this);
    this.spinHandler.createSpinFromTool(CtSpinType.HISTORY);

    this.debugToolService.resetCheatToolSpins();
    this.debugToolService.addCheatToolSpin(this.formatForServer());
    this.spinHandler.activeCtUiButton(
      this.getFormatedSpinTitle(this.spinTitle)
    );
    this.debugToolComponent.hide();
  }
}
