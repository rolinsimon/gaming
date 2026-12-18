import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import { createCtSvgSymbol } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-function';
import { CtSpin } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin';
import { CtSpinGame } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-game';
import { CtSpinHandler } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-handler';
import { CtSpinHistory } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-history';
import { CtSpinRecord } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-record';
import { CtSpinReel } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-reel';
import { CtSymbol } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol';
import { CtSymbolReel } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol-reel';
import { CtSymbolRemoval } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol-removal';
import { CtSymbolSelection } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-symbol-selection';
import { CtUiReelSet } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-ui-reel-set';
import { DebugToolComponent } from '@kumu/components/debug-tool/debug-tool-component';
import {
ATT_HTML_TITLE,
CtSpinType,
KumuCheatToolIds,
KumuDebugContentIds,
ctReelType,
ctSvgNames,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { IKumuCheatToolProps } from '@kumu/components/debug-tool/debug-tool-interfaces';
import { ReelsComponent } from '@kumu/components/reels/reels-component';
import { IStandardSymbolProps } from '@kumu/components/reels/symbol/symbol-props';
import { HtmlDualButton } from '@kumu/global/classes/html/html-dual-button';
import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CommsService } from '@kumu/services/comms/comms-service';
import {
IReelSet,
KumuInitResponseDataSchema,
} from '@kumu/services/comms/schema/response/kumu-init-response-data-schema';
import {
CommsEvent,
DebugToolEvent,
} from '@kumu/services/services-enums';
import { renderTemplate } from '@kumu/utils';

import cheatToolTemplate from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-content.html.ejs';
import { registry } from '@kumu/registry/registry';

/**
 * Main class for the content of the CheatTool
 */
export class CheatToolContent extends AbstractDebugContent {
  /** AssetService {@link AssetService} */
  protected declare assetService: AssetService;
  /** HMTL Div containing each of the reels*/
  protected symbolReels: HTMLDivElement;
  /** HMTL Div containing each of the extra reels*/
  protected extraReelsDiv: HTMLDivElement;
  /** Map to manage columns for extra symbol*/
  protected extraColumnsDivMap: Map<number, HTMLDivElement>;
  /** HTML DIv containing all the existing symbols for selection */
  protected symbolSelectionDiv: HTMLDivElement;
  /** Map to access selected symbol*/
  protected symbolSelectionMap: Map<string, HTMLImageElement>;
  /** ID of the currently selected symbol*/
  protected symbolSelected: string;
  /** Two dimensionals array base on X and Y position with bottom left as origin */
  protected gridDiv: CtSymbol[][];
  /** Two dimensionals array for the Extra symbols */
  protected extraGridDiv: CtSymbolReel[][];
  /** Symbol ordered by reelSet */
  protected reelSetDiv: CtSymbolReel[][];
  /** Properties of the symbols */
  protected propsSymbols: {
    [key: string]: Partial<IStandardSymbolProps>;
  };
  /** Reel set provided by the server */
  protected serverReelSetsMap: Map<boolean, Map<string, string[][]>>;
  /** Map for each UI managing reelset */
  protected uiReelSetsMap: Map<number, CtUiReelSet>;
  /** Checkbox to selected or not Freespin reelset */
  protected freespinsCheckbox: HTMLInputElement;
  /** Checkbox to selected or not Cascade spin */
  protected cascadeCheckbox: HTMLInputElement;
  /** The UI handeling the spins recording, order, scenraio creation */
  protected spinHandler: CtSpinHandler;
  /** Indicating is it is first show */
  protected firstShow: boolean;
  /** Buttons added to the UI */
  protected uiButtons: Map<string, HtmlDualButton>;
  /** Text to display the selected scenario */
  protected uiText: HtmlDualDiv;
  /** Name of the current scenario selected */
  protected currentScenarioName: string;
  /** List of Symbol to remove from reelset */
  protected symbolRemovals: Map<string, CtSymbolRemoval>;
  /** div for Symbol to remove from reelset */
  protected divSymbolRemovals: HTMLDivElement;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string,
    protected cheatToolProps: IKumuCheatToolProps
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
    this.debugToolService.setCheattoolProps(cheatToolProps);
    this.firstShow = true;
    this.symbolRemovals = new Map();
  }

  protected initComponentAndServices(): void {
    this.assetService = registry.getService(AssetService);
  }

  protected createContent(): string {
    return renderTemplate(cheatToolTemplate, {
      content_id: KumuDebugContentIds.CHEAT_TOOL,
      content_title: ATT_HTML_TITLE,
      symbol_selection_id: KumuCheatToolIds.SYMBOL_SELECTION_CONTAINER,
      symbol_reels_id: KumuCheatToolIds.SYMBOL_REELS_CONTAINER,
      symbol_extra_id: KumuCheatToolIds.SYMBOL_EXTRA_REELS_CONTAINER,
      all_reels_container_id: KumuCheatToolIds.ALL_REELS_CONTAINER,
      spin_handler_container_id: KumuCheatToolIds.SPIN_HANDLER_CONTAINER,
      reset_ct_spins_id: KumuCheatToolIds.RESET_CHEAT_TOOL_SPIN,
      shortcut_ct_ui_class: KumuCheatToolIds.SHORTCUT_BTN_CT,
      stop_ct_scenario_class: KumuCheatToolIds.STOP_BTN_CT,
      save_ct_scenario_class: KumuCheatToolIds.SAVE_BTN_CT,
      ct_text_ui_class: KumuCheatToolIds.UI_SCENARIO_TEXT_CT,
    });
  }

  protected initHtmlElements(): void {
    this.symbolSelectionDiv = document.getElementById(
      KumuCheatToolIds.SYMBOL_SELECTION_CONTAINER
    ) as HTMLDivElement;
    this.symbolReels = document.getElementById(
      KumuCheatToolIds.SYMBOL_REELS_CONTAINER
    ) as HTMLDivElement;
    this.extraReelsDiv = document.getElementById(
      KumuCheatToolIds.SYMBOL_EXTRA_REELS_CONTAINER
    ) as HTMLDivElement;
    const resetButton = document.getElementById(
      KumuCheatToolIds.RESET_CHEAT_TOOL_SPIN
    ) as HTMLDivElement;
    resetButton.addEventListener('click', () => {
      this.debugToolService.resetCheatToolSpins();
    });

    const debugTool = registry.getComponent(DebugToolComponent);

    this.uiButtons = new Map();

    const shortcupBtn = new HtmlDualButton(
      this.content,
      KumuCheatToolIds.SHORTCUT_BTN_CT
    );
    shortcupBtn.addCustomEventListeners(() => {
      debugTool.show();
      debugTool.changeContentTo(KumuDebugContentIds.CHEAT_TOOL);
      this.debugToolService.resetCheatToolSpins();
      this.resetCtUiButton();
    });

    const stopBtn = new HtmlDualButton(
      this.content,
      KumuCheatToolIds.STOP_BTN_CT
    );
    stopBtn.addCustomEventListeners(() => {
      if (stopBtn.getDiv(0).style.opacity === '0') {
        return;
      }
      this.resetCtUiButton();
      this.debugToolService.resetCheatToolSpins();
    });
    stopBtn.hide();

    const saveBtn = new HtmlDualButton(
      this.content,
      KumuCheatToolIds.SAVE_BTN_CT
    );
    saveBtn.addCustomEventListeners(() => {
      if (saveBtn.getDiv(0).style.opacity === '0') {
        return;
      }
      this.debugToolService.saveScenarioConnection();
      this.uiButtons.get(KumuCheatToolIds.SAVE_BTN_CT).hide();
    });
    saveBtn.hide();

    this.uiText = new HtmlDualDiv(
      this.content,
      KumuCheatToolIds.UI_SCENARIO_TEXT_CT
    );
    this.uiButtons.set(KumuCheatToolIds.SHORTCUT_BTN_CT, shortcupBtn);
    this.uiButtons.set(KumuCheatToolIds.STOP_BTN_CT, stopBtn);
    this.uiButtons.set(KumuCheatToolIds.SAVE_BTN_CT, saveBtn);

    shortcupBtn.getDiv(1).innerHTML = '';
    stopBtn.getDiv(1).innerHTML = '';
    saveBtn.getDiv(1).innerHTML = '';
    this.uiText.getDiv(1).innerHTML = '';
    document.body.insertAdjacentElement('beforeend', shortcupBtn.getDiv(0));
    document.body.insertAdjacentElement('beforeend', stopBtn.getDiv(0));
    document.body.insertAdjacentElement('beforeend', saveBtn.getDiv(0));
    document.body.insertAdjacentElement('beforeend', this.uiText.getDiv(0));
  }

  protected createListeners(): void {
    this.eventsService.router.on(
      DebugToolEvent.scenarioValidated,
      (scenarioName: string) => {
        if (this.currentScenarioName === scenarioName) {
          this.uiButtons.get(KumuCheatToolIds.SAVE_BTN_CT).show();
        }
      }
    );
  }

  public init(): void {
    if (__DEBUG__ || __STAGING__) {
      this.symbolSelectionMap = new Map();
      this.uiReelSetsMap = new Map();
      this.serverReelSetsMap = new Map([
        [true, new Map()],
        [false, new Map()],
      ]);
      this.extraColumnsDivMap = new Map();
      this.reelSetDiv = [];
      this.gridDiv = [];

      const comms: CommsService = registry.getService(CommsService);
      const response = comms.gameSession()?.current()
        ?.response as KumuInitResponseDataSchema;

      if (response === undefined || response.initData === undefined) {
        this.eventsService.router.on(
          CommsEvent.onDataIn,
          this.initCheatTool,
          this
        );
        return;
      } else {
        this.initCheatTool(response);
      }
    }
  }

  protected initCheatTool(response?: KumuInitResponseDataSchema) {
    if (response.initData === undefined) {
      return;
    }

    response.initData.reelSets.forEach((value: IReelSet) => {
      const isFreespin: boolean =
        value.name === ctReelType.FSBASE || value.name === ctReelType.FSBELT;
      if (isFreespin === true) {
        value.name =
          value.name === ctReelType.FSBASE
            ? ctReelType.STANDARD
            : ctReelType.BELT;
      }
      this.serverReelSetsMap.get(isFreespin).set(value.name, value.reels);
    });

    this.initSpinHandler();
    this.initSelectionSymbols();
    this.initReelsSymbols();
    this.eventsService.router.off(
      CommsEvent.onDataIn,
      this.initCheatTool,
      this
    );
  }

  public getCheatToolProps(): IKumuCheatToolProps {
    return this.cheatToolProps;
  }

  /**
   * Initiate the part for the selection of symbols
   */
  protected initSelectionSymbols(): void {
    if (__DEBUG__ || __STAGING__) {
      const reelsProps = registry.getComponent(ReelsComponent).getProps();
      const arrSymbols = [
        ...new Set([
          ...Object.keys(reelsProps.boosterBeltReels.reelsDefault.symbols),
          ...Object.keys(reelsProps.standardReels.reelsDefault.symbols),
        ]),
      ];

      arrSymbols.reverse().forEach((symbolId: string) => {
        new CtSymbolSelection(
          KumuCheatToolIds.SYMBOL_SELECTION_PREFIX + symbolId,
          this.symbolSelectionDiv,
          symbolId
        );
      });
      new CtSymbolSelection(
        KumuCheatToolIds.SYMBOL_SELECTION_PREFIX +
          KumuCheatToolIds.RESEARCH_ANY_SYMBOL_ID,
        this.symbolSelectionDiv,
        KumuCheatToolIds.RESEARCH_ANY_SYMBOL_ID
      );
    }
  }

  /**
   * Initiate the main part with symbols
   * @param reelsProps - The game properties of the reels
   */
  protected initReelsSymbols(): void {
    if (__DEBUG__ || __STAGING__) {
      this.createGrid();

      this.symbolReels.innerHTML = '';
      this.extraGridDiv = [];
      let i: number;
      for (i = 0; i < this.gridDiv.length; i++) {
        this.initColumn(i);
        this.initExtraColumn(i);
      }
    }
  }
  protected createGrid() {
    const grid = this.cheatToolProps.grid;
    const symbolData: {
      x: number;
      y: number;
      reelIndex: number;
      type: string;
    }[][] = [];
    // const symbolStandard: { x: number; y: number }[][] = [];
    for (let x = 0; x < grid.length; x++) {
      for (let y = 0; y < grid[x].length; y++) {
        if (grid[x][y] === 'X') {
          continue;
        }
        const splitTypeIndexes = grid[x][y].split(':');
        const splitReelSymbolIndexes = splitTypeIndexes[1].split('_');
        const type = splitTypeIndexes[0];
        const reelSetIndex = parseInt(splitReelSymbolIndexes[0]);
        const reelIndex = parseInt(splitReelSymbolIndexes[1]);
        const symbolIndex = parseInt(splitReelSymbolIndexes[2]);
        if (symbolData[reelSetIndex] === undefined) {
          symbolData[reelSetIndex] = [];
        }
        symbolData[reelSetIndex][symbolIndex] = { x, y, reelIndex, type };
      }
    }
    symbolData.forEach((symbolData, reelSetIndex) => {
      symbolData.forEach((data, symbolIndex: number) => {
        const reelType =
          data.type === 'B' ? ctReelType.BELT : ctReelType.STANDARD;
        new CtSymbolReel(
          KumuCheatToolIds.SYMBOL_REELS_PREFIX + `_grid-${data.x}:${data.y}`,
          this.symbolReels,
          this.serverReelSetsMap.get(false).get(reelType)[data.reelIndex][
            symbolIndex
          ],
          data.y,
          data.x,
          reelType,
          reelSetIndex
        );
      });
    });
  }

  /**
   * Initiate a column of the grid
   * @param index - Index of the column
   */
  protected initColumn(index: number): void {
    if (__DEBUG__ || __STAGING__) {
      const columnDiv = document.createElement('div') as HTMLDivElement;
      let type;
      if (this.gridDiv[index].length === 1) {
        type = ctReelType.BELT;
      } else {
        type = index === 0 ? ctReelType.BELT : ctReelType.STANDARD;
      }
      columnDiv.id =
        KumuCheatToolIds.SYMBOL_COLUMN_PREFIX + `_${type}:${index}`;
      columnDiv.className = 'flex flex-col mx-1 my-1';

      this.symbolReels.appendChild(columnDiv);
      let j: number;
      for (j = 0; j < this.gridDiv[index].length; j++) {
        if (this.gridDiv[index][j] === undefined) {
          this.gridDiv[index][j] = new CtSymbol(
            KumuCheatToolIds.SYMBOL_EMPTY_PREFIX + `_grid-${index}:${j}`,
            this.symbolReels,
            KumuCheatToolIds.SYMBOL_EMPTY_PREFIX,
            'afterbegin'
          );
        }
        columnDiv.appendChild(this.gridDiv[index][j].getParent());
      }
      if (index !== this.cheatToolProps.indexColumnNoUiReelSet) {
        if (this.reelSetDiv[index] === undefined) {
          return;
        }
        const idxReelset =
          type === ctReelType.BELT
            ? this.cheatToolProps.indexColumnUiBelt
            : index - 1;
        this.uiReelSetsMap.set(
          index,
          new CtUiReelSet(
            KumuCheatToolIds.SYMBOL_UI_REEL_PREFIX + index,
            type,
            columnDiv,
            idxReelset,
            this.reelSetDiv[index],
            this.serverReelSetsMap.get(false).get(type)[idxReelset],
            type === ctReelType.STANDARD ? this.cheatToolProps.reelGap : 0
          )
        );
      }
    }
  }

  /**
   * Initiate a column of the grid for extra symbol
   * @param index - Index of the column
   */
  protected initExtraColumn(index: number): void {
    if (__DEBUG__ || __STAGING__) {
      this.extraGridDiv[index] = [];
      const columnExtraDiv = document.createElement('div') as HTMLDivElement;
      const type =
        this.gridDiv[index].length === 1
          ? ctReelType.BELT
          : ctReelType.STANDARD;
      columnExtraDiv.id =
        KumuCheatToolIds.SYMBOL_EXTRA_COLUMN_PREFIX + `_${type}:${index}`;
      columnExtraDiv.className = 'flex flex-col-reverse mx-1 my-1';
      this.extraReelsDiv.appendChild(columnExtraDiv);
      this.extraColumnsDivMap.set(index, columnExtraDiv);

      if (index === this.getCheatToolProps().indexCheckboxes) {
        this.createFsReelsetSwitch(columnExtraDiv);
        this.createCascadeSwitch(columnExtraDiv);
      } else {
        if (this.getCheatToolProps().initExtraSymbol === false) {
          return;
        }
        const imgSymbol = createCtSvgSymbol(
          columnExtraDiv,
          '' + index,
          'btn-plus',
          'afterbegin'
        );
        imgSymbol.addEventListener('click', () => {
          this.addExtraSymbol(columnExtraDiv);
          columnExtraDiv.insertAdjacentElement('beforeend', imgSymbol);
        });
      }
    }
  }

  /**
   * Initiate the spin Hanlder to manage spin
   */
  protected initSpinHandler(): void {
    if (__DEBUG__ || __STAGING__) {
      const divHandler = document.getElementById(
        KumuCheatToolIds.SPIN_HANDLER_CONTAINER
      ) as HTMLDivElement;

      this.spinHandler = new CtSpinHandler(divHandler);
    }
  }

  /**
   * Initialisation happening at the first showof the tool
   */
  public initAtFirstShow(): void {
    if (__DEBUG__ || __STAGING__) {
      if (this.firstShow === true) {
        this.firstShow = false;
        this.spinHandler.initRecorded();
        this.spinHandler.initGameRecorded(
          new Map<string, string>(this.cheatToolProps.recordedSpins)
        );
        this.spinHandler.initHistoryRecorded();
        this.resetToolSpin();
      }
    }
  }

  /**
   * Show UI Buttonwhen scenario is choosen
   * @param name - name of the scenario
   */
  public activeCtUiButton(name: string): void {
    this.currentScenarioName = name;
    this.uiText.changeDivText(name);
    this.uiButtons.get(KumuCheatToolIds.STOP_BTN_CT).show();
    this.uiButtons.get(KumuCheatToolIds.SAVE_BTN_CT).hide();
  }

  /**
   * Reset UI Button when scenario is choosen
   */
  public resetCtUiButton(): void {
    this.currentScenarioName = '';
    this.uiText.changeDivText('');
    this.uiButtons.get(KumuCheatToolIds.STOP_BTN_CT).hide();
    this.uiButtons.get(KumuCheatToolIds.SAVE_BTN_CT).hide();
  }

  /**
   * Create the checkbox for the Freespin mode
   * @param container - Container where to add Checkbix
   */
  protected createFsReelsetSwitch(container: HTMLDivElement) {
    if (__DEBUG__ || __STAGING__) {
      const svg = createCtSvgSymbol(container, '0', ctSvgNames.close);
      const div = svg;
      div.innerHTML = '';
      div.className = 'flex flex-row items-center';
      this.freespinsCheckbox = document.createElement('input');
      this.freespinsCheckbox.type = 'checkbox';
      this.freespinsCheckbox.name = 'Freespin';
      this.freespinsCheckbox.classList = 'reverseHacksawFormat';
      this.freespinsCheckbox.id = 'fs-reel-set-switch-id';

      const label = document.createElement('label');
      label.htmlFor = this.freespinsCheckbox.id;
      label.appendChild(document.createTextNode(' Freespin'));

      div.appendChild(this.freespinsCheckbox);
      div.appendChild(label);
      this.freespinsCheckbox.addEventListener('change', () => {
        this.uiReelSetsMap.forEach((uiReelset: CtUiReelSet) => {
          const newReelset: string[] = this.serverReelSetsMap
            .get(this.freespinsCheckbox.checked)
            .get(uiReelset.getType())[uiReelset.getReelIndex()];
          uiReelset.updateReelSet(
            newReelset,
            this.freespinsCheckbox.checked,
            this.getSymbolRemovalIds()
          );
        });
      });
    }
  }

  /**
   * Add extra symbol for cascade
   * @param container - Div of the grid where the symbol should be created
   */
  protected addExtraSymbol(container: HTMLDivElement) {
    if (__DEBUG__ || __STAGING__) {
      const data = container.id.split('_')[1].split(':');
      const x: number = Number(data[1]);
      const y: number = container.children.length - 1;

      const symbolImg = new CtSymbolReel(
        KumuCheatToolIds.SYMBOL_EXTRA_REELS_PREFIX + `_extra-${x}:${y}`,
        container,
        this.symbolSelected ?? 'J',
        x,
        y,
        data[0] as ctReelType,
        x,
        true,
        'beforeend'
      );

      const imgParent = symbolImg.getParent();
      imgParent.className = imgParent.className + ' relative';

      const imgClose = createCtSvgSymbol(
        imgParent,
        symbolImg.getId() + '_close',
        ctSvgNames.close
      );
      imgParent.appendChild(imgClose);

      imgClose.className =
        'h-[20%] w-[20%] absolute top-px right-px hover:scale-105 hover:cursor-pointer';
      this.extraGridDiv[x][y] = symbolImg;

      imgClose.addEventListener('click', () => {
        const newcolumn: CtSymbolReel[] = [];
        this.extraGridDiv[x].forEach(
          (symbolReel: CtSymbolReel, key: number) => {
            if (y > key) {
              newcolumn[key] = symbolReel;
            } else if (y < key) {
              symbolReel.moveDown();
              newcolumn[key - 1] = symbolReel;
            }
          }
        );
        symbolImg.destroy();
        this.extraGridDiv[x] = newcolumn;
      });
    }
  }

  /**
   * Create the checkbox for the Freespin mode
   * @param container - Container where to add Checkbix
   */
  protected createCascadeSwitch(container: HTMLDivElement) {
    if (__DEBUG__ || __STAGING__) {
      const svg = createCtSvgSymbol(container, '0', ctSvgNames.close);
      const div = svg;
      div.innerHTML = '';
      div.className = 'flex flex-row items-center';
      this.cascadeCheckbox = document.createElement('input');
      this.cascadeCheckbox.type = 'checkbox';
      this.cascadeCheckbox.name = 'Cascade';
      this.cascadeCheckbox.id = 'cascade-switch-id';
      this.cascadeCheckbox.classList = 'reverseHacksawFormat';

      const label = document.createElement('label');
      label.htmlFor = this.cascadeCheckbox.id;
      label.appendChild(document.createTextNode(' Cascade'));

      div.appendChild(this.cascadeCheckbox);
      div.appendChild(label);
      this.divSymbolRemovals = document.createElement('div');
      this.divSymbolRemovals.style.height = '50px';
      this.divSymbolRemovals.className = 'flex flex-row items-center';
      container.insertAdjacentElement('afterbegin', this.divSymbolRemovals);

      this.cascadeCheckbox.addEventListener('change', () => {});
      const imgSymbol = createCtSvgSymbol(
        this.divSymbolRemovals,
        'remove',
        'btn-plus',
        'beforeend'
      );
      imgSymbol.style.height = '100%';
      imgSymbol.addEventListener('click', () => {
        const symbolSelected = this.getSelectedSymbol();
        if (
          symbolSelected === undefined ||
          !this.cheatToolProps.symbolRemovable.includes(symbolSelected)
        ) {
          return;
        }
        this.addSymbolRemoval(symbolSelected, this.divSymbolRemovals);
      });
    }
  }

  protected addSymbolRemoval(idSelected: string, container: HTMLDivElement) {
    if (this.getSymbolRemovalIds().includes(idSelected)) {
      return;
    }
    this.symbolRemovals.set(
      idSelected,
      new CtSymbolRemoval(
        KumuCheatToolIds.SYMBOL_REMOVAL_PREFIX + `_${idSelected}`,
        container,
        idSelected
      )
    );
    this.uiReelSetsMap.forEach((uiReelset: CtUiReelSet) => {
      uiReelset.filterReelSetWithRemoval(this.getSymbolRemovalIds());
    });
  }

  public setSymbolRemoval(idsRemoved: string[]) {
    this.symbolRemovals.forEach((symbol: CtSymbolRemoval) => {
      symbol.destroy();
    });
    this.symbolRemovals = new Map();
    idsRemoved.forEach((id: string) => {
      if (id === '') {
        return;
      }
      this.symbolRemovals.set(
        id,
        new CtSymbolRemoval(
          KumuCheatToolIds.SYMBOL_REMOVAL_PREFIX + `_${id}`,
          this.divSymbolRemovals,
          id
        )
      );
    });
  }
  public removeSymbolRemoval(idSelected: string) {
    this.symbolRemovals.delete(idSelected);

    this.uiReelSetsMap.forEach((uiReelset: CtUiReelSet) => {
      uiReelset.filterReelSetWithRemoval(this.getSymbolRemovalIds());
    });
  }

  /**
   * Is the spin is cascade or not
   * @returns boolean cascade or not
   */
  public isCascade(): boolean {
    return this.cascadeCheckbox.checked;
  }

  /**
   * Access the symbolIds to remove
   * @returns list d'id to remove
   */
  public getSymbolRemovalIds(): string[] {
    const symbolsIds: string[] = [];
    this.symbolRemovals.forEach((symbol) => {
      symbolsIds.push(symbol.getSymbolId());
    });
    return symbolsIds;
  }

  /**
   *
   * @param extra - Request for extra Symbol of main ones
   * @returns 2 dimensions array of symbols
   */
  public getGridDiv(extra: boolean): CtSymbol[][] {
    if (extra === true) {
      return this.extraGridDiv;
    }
    return this.gridDiv;
  }

  /**
   * Add the symbol into the array managing reelset
   * @param type -Type of the reel
   * @param posX - Index of the reel
   * @param ctSymbol - Symbol to insert into the reelset
   */
  public setReelSetDiv(
    type: string,
    posX: number,
    ctSymbol: CtSymbolReel
  ): void {
    if (type === ctReelType.BELT) {
      if (this.reelSetDiv[0] === undefined) {
        this.reelSetDiv[0] = [];
      }
      this.reelSetDiv[0].push(ctSymbol);
      return;
    }
    if (this.reelSetDiv[posX] === undefined) {
      this.reelSetDiv[posX] = [];
    }
    this.reelSetDiv[posX].push(ctSymbol);
  }

  public setGridDivValue(
    extra: boolean,
    x: number,
    y: number,
    ctSymbol: CtSymbolReel
  ) {
    const grid = this.getGridDiv(extra);
    if (grid[x] === undefined) {
      grid[x] = [];
    }
    grid[x][y] = ctSymbol;
  }

  /**
   * Access the map for symbols selection
   * @returns Map of the symbols of selection
   */
  public getSelectionSymbolMap(): Map<string, HTMLImageElement> {
    return this.symbolSelectionMap;
  }

  /**
   * Add symbol to the map of symbols selection
   * @param symbolId - Id of the symbol
   * @param image - Image of the symbol
   */
  public addToSelectionSymbolMap(
    symbolId: string,
    image: HTMLImageElement
  ): void {
    this.symbolSelectionMap.set(symbolId, image);
  }

  /**
   * Access the current selected symbol
   * @returns ID of Selected symbol
   */
  public getSelectedSymbol(): string | undefined {
    return this.symbolSelected;
  }

  /**
   * Change the selected symbol
   * @param id - Id of the symbol selected
   */
  public setSelectedSymbol(id: string | undefined) {
    this.symbolSelected = id;
  }

  /**
   * Get the spin currently displayed for record
   * @param spinType - Type of the spin
   * @returns The spin currently display
   */
  public getToolSpin(spinType: CtSpinType): CtSpin {
    const spinReels: Map<number, CtSpinReel> = new Map();
    let isFreespin = false;
    this.uiReelSetsMap.forEach((uiReelset: CtUiReelSet, index: number) => {
      if (uiReelset.isSearching() === true) {
        this.spinHandler.updateMessageString(
          'Creation spin not possible when search in progress !'
        );
        return;
      }
      isFreespin = uiReelset.isFreespin();

      let extraIndex: number = 0;
      let extraSymbolIds: string[] = [];
      if (this.getCheatToolProps().initExtraSymbol === true) {
        extraIndex =
          uiReelset.getType() === ctReelType.BELT
            ? this.cheatToolProps.indexExtraBelt
            : index;
        extraSymbolIds = this.extraGridDiv[extraIndex].map(
          (symbol: CtSymbolReel) => symbol.getSymbolId()
        );
      }
      spinReels.set(
        index,
        new CtSpinReel(
          index,
          uiReelset.getStopIndex(),
          uiReelset.getType(),
          uiReelset.isFreespin(),
          uiReelset.getReelIndex(),
          extraIndex,
          extraSymbolIds
        )
      );
    });
    if (spinReels.size !== this.uiReelSetsMap.size) {
      return null;
    }
    const spin = this.createRecordedSpin(
      isFreespin,
      this.isCascade(),
      this.getSymbolRemovalIds(),
      spinReels,
      spinType
    );

    return spin as CtSpin;
  }

  /**
   * Display on the grids the given spin
   * @param spin - Spin to be display
   */
  public setToolSpin(spin: CtSpin): void {
    this.extraGridDiv.forEach((extraColumn: CtSymbolReel[], key: number) => {
      extraColumn.forEach((symbol: CtSymbolReel) => {
        symbol.destroy();
      });
      this.extraGridDiv[key] = [];
    });
    this.freespinsCheckbox.checked = spin.isFreespin();
    this.cascadeCheckbox.checked = spin.isCascade();
    this.setSymbolRemoval(spin.getSymbolRemovals());
    spin.getSpinReels().forEach((reel: CtSpinReel) => {
      const columnsDiv = this.extraColumnsDivMap.get(reel.getExtraIndex());
      const plusSvg = columnsDiv.firstElementChild;
      const uiReelset = this.uiReelSetsMap.get(reel.getGridIndex());
      if (uiReelset !== undefined) {
        uiReelset.updateReelSetFromSpin(
          reel.getStopIndex(),
          this.serverReelSetsMap.get(spin.isFreespin()).get(reel.getType())[
            reel.getReelIndex()
          ],
          spin.isFreespin(),
          spin.getSymbolRemovals()
        );
      }
      if (this.getCheatToolProps().initExtraSymbol === true) {
        reel.getExtraSymbols().forEach((symbolId: string) => {
          this.setSelectedSymbol(symbolId);
          this.addExtraSymbol(
            this.extraColumnsDivMap.get(reel.getExtraIndex())
          );
        });
        columnsDiv.insertAdjacentElement('beforeend', plusSvg);
      }
    });
    this.setSelectedSymbol(undefined);
  }

  /**
   * Reset of the cheat tool
   */
  public resetToolSpin(): void {
    if (this.getCheatToolProps().initExtraSymbol === true) {
      this.extraGridDiv.forEach((extraColumn: CtSymbolReel[], key: number) => {
        extraColumn.forEach((symbol: CtSymbolReel) => {
          symbol.destroy();
        });
        this.extraGridDiv[key] = [];
      });
    }
    this.freespinsCheckbox.checked = false;
    this.cascadeCheckbox.checked = false;
    this.setSymbolRemoval([]);
    this.uiReelSetsMap.forEach((reel: CtUiReelSet) => {
      reel.updateReelSetFromSpin(
        0,
        this.serverReelSetsMap.get(false).get(reel.getType())[
          reel.getReelIndex()
        ],
        false,
        []
      );
    });
    this.setSelectedSymbol(undefined);
  }

  /**
   * Create Spin
   * @param isFreespin - Freespin on/off
   * @param isFreespin - Cascade on/off
   * @param symbolRemovals - List of Ids
   * @param spinReels - Map of the spinReels
   * @param type - Type of spin
   * @param recordStr - Le string recorded
   * @param title - Nom du spin donné
   * @returns Spin Created
   */
  public createRecordedSpin(
    isFreespin: boolean = false,
    isCascade: boolean = false,
    symbolRemovals: string[] = [],
    spinReels: Map<number, CtSpinReel> = null,
    type: CtSpinType,
    recordStr: string = null,
    title: string = null
  ): CtSpin {
    let spin = null;
    switch (type) {
      case CtSpinType.SPIN:
        spin = new CtSpin(
          isFreespin,
          isCascade,
          symbolRemovals,
          spinReels,
          recordStr
        );
        break;
      case CtSpinType.RECORD:
        spin = new CtSpinRecord(
          isFreespin,
          isCascade,
          symbolRemovals,
          spinReels,
          recordStr,
          title
        );
        break;
      case CtSpinType.GAME:
        spin = new CtSpinGame(
          isFreespin,
          isCascade,
          symbolRemovals,
          spinReels,
          recordStr,
          title
        );
        break;
      case CtSpinType.HISTORY:
        spin = new CtSpinHistory(
          isFreespin,
          isCascade,
          symbolRemovals,
          spinReels,
          recordStr
        );
        break;
    }
    return spin as CtSpin;
  }
}
