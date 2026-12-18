import { CheatToolContent } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-content';
import {
ctSeparatorSpins,
CtSpin,
ctSpinAttribute,
} from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin';
import { DebugToolComponent } from '@kumu/components/debug-tool/debug-tool-component';
import {
CtSpinHandlerIds,
CtSpinType,
} from '@kumu/components/debug-tool/debug-tool-enums';
import {
ICtHandlerToolBox,
IKumuCheatToolProps,
} from '@kumu/components/debug-tool/debug-tool-interfaces';
import { DebugToolService } from '@kumu/services/debug-tool/debug-tool-service';
import {
scenarioRecordPrefix,
spinRecordPrefix,
} from '@kumu/services/services-enums';

import cheatToolSpinHanlderTemplate from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-handler.html.ejs';
import { registry } from '@kumu/registry/registry';
import { renderTemplate } from '@kumu/utils';

/**
 * Second main part handling creating/recording/managing/restoring entire Spin and creating scenarios
 */
export class CtSpinHandler {
  /** Main cheatTool part {@link CheatToolContent}*/
  protected cheatTool: CheatToolContent;
  /** Debug Service {@link DebugToolService} */
  protected debugToolService: DebugToolService;
  /** Canvas not added to the HTML body used to generate Spin image*/
  protected canvas: HTMLCanvasElement;
  /** Context for Canvas used to generate Spin Image */
  protected context: CanvasRenderingContext2D;
  /** Map of data order by spin type */
  protected toolboxMap: Map<CtSpinType, ICtHandlerToolBox>;
  /** HTML Input for string to import a SPIN */
  protected inputString: HTMLInputElement;
  /** String to display errors */
  protected messageString: HTMLDivElement;
  /** HTML list To choose scenarios */
  protected inputScenarioList: HTMLInputElement;
  /** HTML data for the list of scenario */
  protected dataScenarioList: HTMLDataListElement;

  constructor(
    /** HTML Div containing the handler UI */
    protected handlerContainer: HTMLDivElement
  ) {
    this.canvas = document.createElement('canvas');
    this.context = this.canvas.getContext('2d');

    this.cheatTool = registry.getComponent(DebugToolComponent).getCheatTool();
    this.debugToolService = registry.getService(DebugToolService);

    const content = this.createContent();
    handlerContainer.insertAdjacentHTML('beforeend', content);
    this.initImportString();
    this.initScenario();

    this.toolboxMap = new Map([
      [
        CtSpinType.SPIN,
        {
          containerName: CtSpinHandlerIds.SPIN_CONTAINER,
          buttonName: CtSpinHandlerIds.CREATE_SPIN_BUTTON,
        },
      ],
      [
        CtSpinType.RECORD,
        {
          containerName: CtSpinHandlerIds.RECORD_CONTAINER,
          buttonName: CtSpinHandlerIds.CREATE_RECORD_BUTTON,
        },
      ],
      [
        CtSpinType.GAME,
        {
          containerName: CtSpinHandlerIds.GAME_CONTAINER,
        },
      ],
      [
        CtSpinType.HISTORY,
        {
          containerName: CtSpinHandlerIds.HISTORY_CONTAINER,
        },
      ],
    ]);
    this.toolboxMap.forEach((spintTool: ICtHandlerToolBox, key: CtSpinType) => {
      spintTool.listSpins = [];

      spintTool.container = document.getElementById(
        spintTool.containerName
      ) as HTMLDivElement;

      if (spintTool.buttonName !== undefined) {
        spintTool.createButton = document.getElementById(
          spintTool.buttonName
        ) as HTMLButtonElement;
        spintTool.createButton.addEventListener('click', () => {
          this.createSpinFromTool(key);
        });
      }
    });

    const eraseSpins = document.getElementById(
      CtSpinHandlerIds.SPINS_ERASE
    ) as HTMLImageElement;
    eraseSpins.addEventListener('click', () => {
      this.emptySpinsContainer();
    });
  }

  /**
   * Create the string for the content to be inserted as HTML
   * @returns The string of the HTML to insert
   */
  protected createContent(): string {
    return renderTemplate(cheatToolSpinHanlderTemplate, {
      spins_container_id: CtSpinHandlerIds.SPIN_CONTAINER,
      create_spin_id: CtSpinHandlerIds.CREATE_SPIN_BUTTON,
      record_container_id: CtSpinHandlerIds.RECORD_CONTAINER,
      create_record_id: CtSpinHandlerIds.CREATE_RECORD_BUTTON,
      game_container_id: CtSpinHandlerIds.GAME_CONTAINER,
      history_container_id: CtSpinHandlerIds.HISTORY_CONTAINER,
      message_error_id: CtSpinHandlerIds.MESSAGE_ERROR,
      input_string_id: CtSpinHandlerIds.STRING_INPUT,
      erase_string_id: CtSpinHandlerIds.STRING_ERASE,
      import_string_id: CtSpinHandlerIds.STRING_IMPORT,
      erase_spins_id: CtSpinHandlerIds.SPINS_ERASE,
      scenario_selection_id: CtSpinHandlerIds.SCENARIO_SELECTION,
      scenario_list_id: CtSpinHandlerIds.SCENARIO_LIST,
      add_scenario_id: CtSpinHandlerIds.ADD_SCENARIO,
      record_scenario_id: CtSpinHandlerIds.RECORD_SCENARIO,
      spin_scenario_id: CtSpinHandlerIds.SPIN_SCENARIO,
      erase_scenario_id: CtSpinHandlerIds.ERASE_SCENARIO,
      export_scenario_id: CtSpinHandlerIds.EXPORT_SCENARIO,
    });
  }
  /**
   * Access CheatTool properties
   * @returns properties of CheatTool
   */
  public getCheatToolProps(): IKumuCheatToolProps {
    return this.cheatTool.getCheatToolProps();
  }

  /**
   * Update and display string for messages
   * @param str - String to display
   */
  public updateMessageString(str: string) {
    this.messageString.innerHTML = str;
    setTimeout(() => {
      this.messageString.innerHTML = '';
    }, 2500);
  }

  /**
   * Update the text contained in the input
   * @param str - String to add in the Input
   */
  public updateInputString(str: string) {
    this.inputString.value = str;
  }

  /**
   * Initiate the import input
   */
  protected initImportString() {
    this.inputString = document.getElementById(
      CtSpinHandlerIds.STRING_INPUT
    ) as HTMLInputElement;
    this.inputString.addEventListener('keydown', (e) => {
      e.stopPropagation();
    });

    this.messageString = document.getElementById(
      CtSpinHandlerIds.MESSAGE_ERROR
    ) as HTMLDivElement;

    const eraseString = document.getElementById(
      CtSpinHandlerIds.STRING_ERASE
    ) as HTMLImageElement;
    eraseString.addEventListener('click', () => {
      this.inputString.value = '';
    });

    const importString = document.getElementById(
      CtSpinHandlerIds.STRING_IMPORT
    ) as HTMLImageElement;
    importString.addEventListener('click', () => {
      const recordStr = this.inputString.value;
      if (recordStr === '') {
        return;
      }
      recordStr.split(ctSeparatorSpins).forEach((str: string) => {
        const spin = this.createSpin(str, null, CtSpinType.SPIN);
        spin.select();
      });
    });
  }

  /**
   * Initiate the recorded spin from the local memory of the browser
   */
  public initRecorded() {
    this.debugToolService
      .getAllRecordedSpin(spinRecordPrefix)
      .forEach((recordStr: string, title: string) => {
        this.createSpin(recordStr, title, CtSpinType.RECORD);
      });
    this.debugToolService
      .getAllRecordedSpin(scenarioRecordPrefix)
      .forEach((recordStr: string, title: string) => {
        this.addScenarioTolist(recordStr, title);
      });
  }

  /**
   * Init the Spin recorded in the properties of the game
   * @param gameRecordedSpin - map of the Spin recorded
   */
  public initGameRecorded(gameRecordedSpin: Map<string, string>) {
    gameRecordedSpin.forEach((recordStr: string, title: string) => {
      this.createSpin(recordStr, title, CtSpinType.GAME);
    });
  }

  /**
   * Initiate the spin recorded from history
   */
  public initHistoryRecorded() {
    this.debugToolService
      .getHistoryRecordedSpin()
      .forEach((recordStr: string) => {
        if (recordStr !== '' && recordStr !== undefined) {
          this.createSpin(recordStr, null, CtSpinType.HISTORY);
        }
      });
  }

  /**
   * Create spin for the current display in the cheat tool
   * @param type - Type of spin to create
   */
  public createSpinFromTool(type: CtSpinType): void {
    const spin = this.cheatTool.getToolSpin(type);
    if (spin === null) {
      return;
    }
    this.unselectSpinButtons();
    spin.addHandler(this);
    const src = this.generateImageFromSpin(spin);

    const toolbox = this.toolboxMap.get(type);
    toolbox.listSpins.push(spin);
    spin.createSpinImage(src, toolbox.container);
    if (toolbox.createButton !== undefined) {
      this.rebuiltSpinsContainer(type);
    }
  }

  /**
   * Update all aspect of the spin from the current display
   * @param previousSpin - Previous spin to be updated
   */
  public updateSpin(previousSpin: CtSpin): void {
    const spin = this.cheatTool.getToolSpin(previousSpin.getSpinType());
    if (spin === null) {
      return;
    }
    previousSpin.setIsFreespin(spin.isFreespin());
    previousSpin.setIsCascade(spin.isCascade());
    previousSpin.setSymbolRemovals(spin.getSymbolRemovals());
    previousSpin.setSpinReels(spin.getSpinReels());
    spin.destroy();
    this.unselectSpinButtons();
    previousSpin.select();
    const src = this.generateImageFromSpin(spin);
    previousSpin.setImage(src);
  }

  /**
   * Update the grid of symbols
   * @param spin - Spin to be displayed
   */
  public updateToolSpin(spin: CtSpin): void {
    this.cheatTool.setToolSpin(spin);
  }

  /**
   * Call to update UI CheatTool
   * @param name - Name of the spin
   */
  public activeCtUiButton(name: string): void {
    this.cheatTool.activeCtUiButton(name);
  }

  /**
   * Move selected spin to the next position
   * @param spinToMove - Spin selected
   */
  public toNextSpinPosition(spinToMove: CtSpin): void {
    const newArray: CtSpin[] = [];
    const toolbox = this.toolboxMap.get(CtSpinType.SPIN);
    if (toolbox.listSpins.length === 1) {
      return;
    }
    for (let i = 0; i < toolbox.listSpins.length; i++) {
      if (
        spinToMove === toolbox.listSpins[i] &&
        toolbox.listSpins[i + 1] !== undefined
      ) {
        newArray[i + 1] = toolbox.listSpins[i];
        newArray[i] = toolbox.listSpins[i + 1];
        i++;
      } else {
        newArray[i] = toolbox.listSpins[i];
      }
    }
    toolbox.listSpins = newArray;
    this.rebuiltSpinsContainer(CtSpinType.SPIN);
  }

  /**
   * Move selected spin to the previous position
   * @param spinToMove - Spin selected
   */
  public toPreviousSpinPosition(spinToMove: CtSpin): void {
    const newArray: CtSpin[] = [];
    const toolbox = this.toolboxMap.get(CtSpinType.SPIN);
    if (toolbox.listSpins.length === 1) {
      return;
    }
    for (let i = toolbox.listSpins.length - 1; i >= 0; i--) {
      if (
        spinToMove === toolbox.listSpins[i] &&
        toolbox.listSpins[i - 1] !== undefined
      ) {
        newArray[i - 1] = toolbox.listSpins[i];
        newArray[i] = toolbox.listSpins[i - 1];
        i--;
      } else {
        newArray[i] = toolbox.listSpins[i];
      }
    }
    toolbox.listSpins = newArray;
    this.rebuiltSpinsContainer(CtSpinType.SPIN);
  }

  /**
   * Move selected spin to the previous position
   * @param spinToDelete - Spin to delete
   */
  public removeSpin(spinToDelete: CtSpin): void {
    this.toolboxMap.forEach((value: ICtHandlerToolBox, type: CtSpinType) => {
      value.listSpins.forEach((spin: CtSpin, index: number) => {
        if (spinToDelete === spin) {
          this.toolboxMap.get(type).listSpins.splice(index, 1);
          this.rebuiltSpinsContainer(type);
          return;
        }
      });
    });
  }

  /**
   * Unselect all the buttons of each type
   */
  public unselectSpinButtons(): void {
    this.toolboxMap.forEach((spintTool: ICtHandlerToolBox) => {
      spintTool.listSpins.forEach((spin) => {
        spin.unselect();
      });
    });
  }

  /**
   * Create Spin from string
   * @param recordStr - String of the spin
   * @param title - Title of the spin
   * @param type -Type of the spin
   * @returns Created spin
   */
  protected createSpin(
    recordStr: string,
    title: string,
    type: CtSpinType
  ): CtSpin {
    const toolbox = this.toolboxMap.get(type);
    const spin = this.cheatTool.createRecordedSpin(
      false,
      false,
      [],
      null,
      type,
      recordStr,
      title
    );
    spin.addHandler(this);
    toolbox.listSpins.push(spin);

    const src = this.generateImageFromSpin(spin, true);
    spin.createSpinImage(src, toolbox.container);
    this.unselectSpinButtons();

    if (toolbox.createButton !== undefined) {
      this.rebuiltSpinsContainer(type);
    }
    return spin;
  }

  /**
   * Remove all spins in the SPIN container
   */
  protected emptySpinsContainer() {
    const toolbox = this.toolboxMap.get(CtSpinType.SPIN);
    toolbox.listSpins.forEach((spin) => {
      spin.destroy();
    });
    toolbox.listSpins = [];
  }

  /**
   * Rebuilt the spin container
   */
  protected rebuiltSpinsContainer(type: CtSpinType): void {
    const toolbox = this.toolboxMap.get(type);
    toolbox.container.innerHTML = '';
    toolbox.listSpins.forEach((spin: CtSpin) => {
      toolbox.container.insertAdjacentElement(
        'beforeend',
        spin.getDivContainer()
      );
    });
    toolbox.container.insertAdjacentElement('beforeend', toolbox.createButton);
  }

  /**
   * Generate Image in canvas from the current
   * @param spin - Spin to get the image from
   * @param needUpdate - if the grid need to be updated
   * @returns The image in url string format
   */
  protected generateImageFromSpin(
    spin: CtSpin,
    needUpdate: boolean = false
  ): string {
    if (needUpdate === true) {
      this.cheatTool.setToolSpin(spin);
    }

    const size = 25;
    let gridHeight = 0;
    let gridExtraHeight = 0;
    const gridDiv = this.cheatTool.getGridDiv(false);
    const gridExtraDiv = this.cheatTool.getGridDiv(true);

    let i, j: number;
    for (i = 0; i < gridDiv.length; i++) {
      if (gridHeight < gridDiv[i].length) {
        gridHeight = gridDiv[i].length;
      }
    }

    for (i = 0; i < gridExtraDiv.length; i++) {
      if (gridExtraHeight < gridExtraDiv[i].length) {
        gridExtraHeight = gridExtraDiv[i].length;
      }
    }

    this.canvas.width = gridDiv.length * size;
    this.canvas.height = (gridHeight + gridExtraHeight) * size;

    for (i = 0; i < gridDiv.length; i++) {
      for (j = 0; j < gridDiv[i].length; j++) {
        const img = document.createElement('img');
        img.src = gridDiv[i][j].getImage().src;
        this.context.drawImage(
          img,
          i * size,
          (j + gridExtraHeight) * size,
          size,
          size
        );
      }
    }
    for (i = 0; i < gridExtraDiv.length; i++) {
      for (j = 0; j < gridExtraDiv[i].length; j++) {
        const img = document.createElement('img');
        img.src = gridExtraDiv[i][j].getImage().src;
        this.context.drawImage(
          img,
          i * size,
          (-j + gridExtraHeight - 1) * size,
          size,
          size
        );
      }
    }

    return this.canvas.toDataURL('image/jpeg', 0.9);
  }

  /////////////// SCENARIO ///////////////////////
  /**
   * Initiate scenario UI
   */
  protected initScenario() {
    this.inputScenarioList = document.getElementById(
      CtSpinHandlerIds.SCENARIO_SELECTION
    ) as HTMLInputElement;

    this.inputScenarioList.addEventListener('mousedown', () => {
      this.inputScenarioList.value = '';
    });
    this.inputScenarioList.addEventListener('change', () => {
      const inputValue = this.inputScenarioList.value;
      if (this.dataScenarioList.options.namedItem(inputValue) === null) {
        return;
      }
      this.restoreScenario();
    });
    this.inputScenarioList.addEventListener('keydown', (e) => {
      e.stopPropagation();
    });

    this.dataScenarioList = document.getElementById(
      CtSpinHandlerIds.SCENARIO_LIST
    ) as HTMLDataListElement;

    const addScenario = document.getElementById(
      CtSpinHandlerIds.ADD_SCENARIO
    ) as HTMLImageElement;
    addScenario.addEventListener('click', () => {
      this.addScenarioEvent();
    });

    const spinScenario = document.getElementById(
      CtSpinHandlerIds.SPIN_SCENARIO
    ) as HTMLImageElement;
    spinScenario.addEventListener('click', () => {
      this.spinScenarioEvent();
    });

    const eraseScenario = document.getElementById(
      CtSpinHandlerIds.ERASE_SCENARIO
    ) as HTMLImageElement;
    eraseScenario.addEventListener('click', () => {
      this.eraseScenarioEvent();
    });

    const exportScenario = document.getElementById(
      CtSpinHandlerIds.EXPORT_SCENARIO
    ) as HTMLImageElement;
    exportScenario.addEventListener('click', () => {
      this.exportScenarioEvent();
    });
  }

  /**
   * Creation of the scenario from the current spins
   * @returns String of the scenario created
   */
  protected createScenario(): string {
    const toolbox = this.toolboxMap.get(CtSpinType.SPIN);
    let scenario = '';
    toolbox.listSpins.forEach((spin) => {
      scenario = scenario + spin.toString() + ctSeparatorSpins;
    });
    return scenario;
  }

  /**
   * Restore spin and options from scenario
   */
  protected restoreScenario() {
    this.emptySpinsContainer();
    const scenarioArr: string[] = this.dataScenarioList.options
      .namedItem(this.inputScenarioList.value)
      .getAttribute(ctSpinAttribute)
      .split(ctSeparatorSpins);

    scenarioArr.forEach((recordStr: string) => {
      if (recordStr !== '') {
        this.createSpin(recordStr, '', CtSpinType.SPIN);
      }
    });
  }

  /**
   * Add scenario on click on the ADD button
   */
  protected addScenarioEvent() {
    const inputValue = this.inputScenarioList.value;
    if (inputValue === '') {
      this.updateMessageString('Scenario name is needed to add !');
      return;
    }
    if (this.dataScenarioList.options.namedItem(inputValue) !== null) {
      this.updateMessageString('Updated !!!');
      this.debugToolService.removeRecordedScenario(inputValue);
      this.dataScenarioList.removeChild(
        this.dataScenarioList.options.namedItem(inputValue)
      );
    }
    const scenario = this.createScenario();
    this.addScenarioTolist(scenario, inputValue);
    this.debugToolService.recordScenario(
      inputValue,
      this.dataScenarioList.options
        .namedItem(inputValue)
        .getAttribute(ctSpinAttribute)
    );
  }

  /**
   * Spin scenario on click on the SPIN button
   */
  protected spinScenarioEvent() {
    const inputValue = this.inputScenarioList.value;
    if (inputValue === '') {
      this.updateMessageString('No list selected!');
      return;
    }
    this.addScenarioEvent();

    this.debugToolService.resetCheatToolSpins();

    this.restoreScenario();

    const toolbox = this.toolboxMap.get(CtSpinType.SPIN);
    toolbox.listSpins.forEach((spin) => {
      spin.setSpinTitle(inputValue);
      this.debugToolService.addCheatToolSpin(spin.formatForServer());
    });
    this.activeCtUiButton(toolbox.listSpins[0].getSpinTitle());
    registry.getComponent(DebugToolComponent).hide();
  }

  /**
   * Erase scenario on click on the ERASE button
   */
  protected eraseScenarioEvent() {
    const inputValue = this.inputScenarioList.value;
    if (this.dataScenarioList.options.namedItem(inputValue) === null) {
      return;
    }
    this.debugToolService.removeRecordedScenario(inputValue);
    this.dataScenarioList.removeChild(
      this.dataScenarioList.options.namedItem(inputValue)
    );
    this.inputScenarioList.value = '';
  }

  /**
   * Export scenario on click on the EXPORT button
   */
  protected exportScenarioEvent() {
    const inputValue = this.inputScenarioList.value;
    if (this.dataScenarioList.options.namedItem(inputValue) === null) {
      return;
    }
    const scenarioStr = this.dataScenarioList.options
      .namedItem(inputValue)
      .getAttribute(ctSpinAttribute);
    this.updateInputString(scenarioStr);
    navigator.clipboard.writeText(scenarioStr);
    this.updateMessageString('Scenario in clipboeard !');
  }

  /**
   * Add scenario to list from string
   * @param scenarioStr - String of the scenario
   * @param title - Title of the scenario
   */
  protected addScenarioTolist(scenarioStr: string, title: string) {
    const scenarioLength = scenarioStr.split(scenarioRecordPrefix).length - 1;
    const option = document.createElement('option');
    option.id = title;
    option.value = title;
    option.title = '' + scenarioLength;
    option.setAttribute(ctSpinAttribute, scenarioStr);
    this.dataScenarioList.appendChild(option);
  }
}
