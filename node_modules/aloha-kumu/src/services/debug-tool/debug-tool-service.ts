import { IAudioTrackData } from '@kumu/components/audio-track/audio-track-interfaces';
import { KumuAudioIds } from '@kumu/components/debug-tool/debug-tool-enums';
import {
  ICtSpinRequest,
  IDebugScenarioTests,
  IKumuCheatToolProps,
  TVarTesting,
} from '@kumu/components/debug-tool/debug-tool-interfaces';
import { registry } from '@kumu/registry/registry';
import { BaseService } from '@kumu/services/base-service';
import { CommsService } from '@kumu/services/comms/comms-service';
import {
  IKmsMockExport,
  IKmsMockLibrary,
  IKmsMockResponse,
  IKmsSelection,
} from '@kumu/services/comms/protocol/kms/kms-types';
import {
  KumuAction,
  KumuActionData,
} from '@kumu/services/comms/schema/request/kumu-action-data';
import { EventsService } from '@kumu/services/events/events-service';
import {
  audioTracksRecordAll,
  audioTracksRecordPrefix,
  DebugToolEvent,
  historyRecordPrefix,
  scenarioRecordPrefix,
  separatorAllTracks,
  separatorKeyValueTracks,
  spinRecordPrefix,
} from '@kumu/services/services-enums';
import {
  IForcerScenariosData,
  IHsEventData,
  IListForcerScenarios,
} from '@kumu/services/services-interfaces';
import { Log } from '@kumu/utils';
import { HowlOptions, SoundSpriteDefinitions } from 'howler';
import { AssetService } from '../assets/asset-service';
import { AudioService } from '../audio/audio-service';

const kmsLocalMocksStorageKey = 'kms-local-mocks';
const kmsSelectionStorageKey = 'kms-active-selection';
const ctSeparatorSpins = '&';

export class DebugToolService extends BaseService {
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;
  /** Map of the debug action */
  protected debugActions: Map<string, KumuActionData> = new Map();
  /** Map of the forcer scenarios with id, and tags */
  protected forcerScenarios: Map<string, IForcerScenariosData> = new Map();
  /** Map of KMS mock responses available in the debug tool. */
  protected kmsMocks: Map<string, IKmsMockResponse> = new Map();
  /** Active KMS mock selection, if any. */
  protected activeKmsSelection: IKmsSelection;
  /** Name of the scenario selected*/
  protected selectedScenarioName: string;
  /** Name of the scenario selected to delete*/
  protected scenarioNameToDelete: string;
  /** Register for CheatTool spins */
  protected cheatToolSpins: ICtSpinRequest[];
  /** Properties for CheatTool */
  protected cheatToolProps: IKumuCheatToolProps;
  protected scenarioDataName: string = null;
  protected customScenarioName: string = null;
  protected indexCtSpin: number;
  protected varInitTesting: Map<string, TVarTesting>;
  protected scenarioTesting: Map<string, IDebugScenarioTests[]>;
  protected testingRunning: boolean;
  protected tsFileSprite: SoundSpriteDefinitions;
  protected mp3FileSrc: string;
  protected localScenarios: IListForcerScenarios;

  constructor() {
    super();
    this.cheatToolSpins = [];
    this.indexCtSpin = 0;
    this.eventsService = registry.getService(EventsService);
    this.loadLocalKmsMocks();
    this.restoreKmsSelection();
  }

  /**
   * Call to server to GET all the scenario names, ids and tags
   */
  public async initScenarioConnection(): Promise<void> {
    try {
      await registry.getService(CommsService).sendRequest({
        kumu: { action: KumuAction.initScenario },
      });
    } catch (error) {
      Log.w('[DebugToolService] Scenario list unavailable.', error);
    }
  }
  public async registerLocalScenario(scenarios: IListForcerScenarios) {
    this.localScenarios = scenarios;
  }

  public async initLocalScenario() {
    if (!this.localScenarios) {
      Log.w(`[DebugToolService] localScenarios not delared;
      Fix in [Game]Setup.registerDebug():
          const debugService = registry.getService(DebugToolService);
          debugService.registerLocalScenario(hsDebugForcerScenario); `);
      return;
    }
    this.registerForcer(this.localScenarios);
  }

  /**
   * Call to server to SAVE the scenario previously validated
   */
  public async saveScenarioConnection() {
    if (this.scenarioDataName !== null) {
      await registry.getService(CommsService).sendRequest({
        kumu: { action: KumuAction.saveScenario },
      });
    }
  }

  /**
   * Call to server to RENAME a scenario
   * @param scenarioName - Scenario to change
   * @param newName - New name for the scenario
   */
  public async renameScenarioConnection(scenarioName: string, newName: string) {
    this.scenarioNameToDelete = scenarioName;
    const scenarioId = this.getForcersSequenceId(scenarioName);
    if (scenarioId !== undefined) {
      await registry.getService(CommsService).sendRequest({
        kumu: {
          action: KumuAction.renameScenario,
          id: scenarioId,
          name: newName,
        },
      });
    }
  }

  /**
   * Call to server to DELETE the scenario previously validated
   * @param scenarioName - Scenario to delete
   */
  public async deleteScenarioConnection(scenarioName: string) {
    this.scenarioNameToDelete = scenarioName;
    const scenarioId = this.getForcersSequenceId(scenarioName);
    if (scenarioId !== undefined) {
      await registry.getService(CommsService).sendRequest({
        kumu: {
          action: KumuAction.deleteScenario,
          id: scenarioId,
          name: scenarioName,
        },
      });
    }
  }

  /**
   * Access the data of the last validated scenario
   * @returns data of the validated scenario
   */

  public getScenarioData(): string | null {
    return this.scenarioDataName;
  }

  /**
   * Access the scenario name set
   * @returns scenario name
   */
  public getCustomScenarioName(): string | null {
    return this.customScenarioName;
  }

  ///debugTool
  /**
   * To add the possible debug actions
   * @param title - Name of the action
   * @param request - Request of the action
   */
  public registerDebugAction(title: string, request: KumuActionData): void {
    this.debugActions.set(title, request);
    this.eventsService.router.emit(DebugToolEvent.debugActionAdded, title);
  }

  /**
   * Access a debug action
   * @param title - Name of the action
   * @returns The data of the action
   */
  public getDebugAction(title: string): KumuActionData {
    return this.debugActions.get(title);
  }

  /**
   * Access a debug action
   * @returns All the debug actions
   */
  public getDebugActionMap(): Map<string, KumuActionData> {
    return this.debugActions;
  }

  ///KMS

  public registerKmsMocks(library: IKmsMockLibrary): void {
    library.mocks.forEach((mock) => {
      this.kmsMocks.set(mock.id, mock);
    });
    this.eventsService.router.emit(DebugToolEvent.kmsMocksRegistered);
  }

  public registerKmsMock(
    mock: IKmsMockResponse,
    persist: boolean = false,
  ): void {
    this.kmsMocks.set(mock.id, mock);
    if (persist) {
      this.saveLocalKmsMocks();
    }
    this.eventsService.router.emit(DebugToolEvent.kmsMockSaved, mock);
    this.eventsService.router.emit(DebugToolEvent.kmsMocksRegistered);
  }

  public getKmsMocks(): IKmsMockResponse[] {
    return [...this.kmsMocks.values()].sort((a, b) =>
      a.label.localeCompare(b.label),
    );
  }

  public getKmsMock(mockId: string): IKmsMockResponse | undefined {
    return this.kmsMocks.get(mockId);
  }

  public getKmsTags(): string[] {
    const tags = new Set<string>();
    this.kmsMocks.forEach((mock) => {
      mock.tags.forEach((tag) => tags.add(tag));
    });
    return [...tags].sort();
  }

  public setActiveKmsMock(
    mockId: string,
    sticky: boolean = true,
    action?: KumuAction,
  ): boolean {
    const mock = this.kmsMocks.get(mockId);
    if (mock === undefined) {
      return false;
    }

    this.activeKmsSelection = {
      mockId,
      sticky,
      action,
    };
    this.saveKmsSelection();
    this.eventsService.router.emit(DebugToolEvent.kmsMockSelected, mock);
    return true;
  }

  public clearActiveKmsMock(): void {
    this.activeKmsSelection = undefined;
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(kmsSelectionStorageKey);
    }
    this.eventsService.router.emit(DebugToolEvent.kmsMockCleared);
  }

  public getActiveKmsSelection(): IKmsSelection | undefined {
    return this.activeKmsSelection;
  }

  public getActiveKmsMock(): IKmsMockResponse | undefined {
    if (this.activeKmsSelection === undefined) {
      return undefined;
    }
    return this.kmsMocks.get(this.activeKmsSelection.mockId);
  }

  public hasActiveKmsMockForAction(action: KumuAction): boolean {
    return this.peekKmsMockForAction(action) !== undefined;
  }

  public getNextKmsMockForAction(
    action: KumuAction,
  ): IKmsMockResponse | undefined {
    const mock = this.peekKmsMockForAction(action);
    if (mock !== undefined && this.activeKmsSelection?.sticky !== true) {
      this.clearActiveKmsMock();
    }
    return mock;
  }

  public saveKmsMockFromCurrentRecord(
    id: string,
    label: string,
    tags: string[] = [],
    notes?: string,
  ): IKmsMockResponse | undefined {
    const record = registry.getService(CommsService).gameSession().current();
    if (record === undefined || record === null) {
      return undefined;
    }

    const mock: IKmsMockResponse = {
      id,
      label,
      tags,
      actions: [record.actionType()],
      raw: record.raw as IKmsMockResponse['raw'],
      notes,
    };
    this.registerKmsMock(mock, true);
    return mock;
  }

  public createKmsMockExport(mockId: string): IKmsMockExport | undefined {
    const mock = this.kmsMocks.get(mockId);
    if (mock === undefined) {
      return undefined;
    }
    return {
      name: mock.id.replace(/[^a-zA-Z0-9]/g, '_'),
      mock,
    };
  }

  protected peekKmsMockForAction(
    action: KumuAction,
  ): IKmsMockResponse | undefined {
    const selection = this.activeKmsSelection;
    if (selection === undefined) {
      return undefined;
    }

    const mock = this.kmsMocks.get(selection.mockId);
    if (mock === undefined) {
      return undefined;
    }

    if (selection.action !== undefined && selection.action !== action) {
      return undefined;
    }

    if (!mock.actions.includes(action)) {
      return undefined;
    }

    return mock;
  }

  protected loadLocalKmsMocks(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    const localMocks = localStorage.getItem(kmsLocalMocksStorageKey);
    if (localMocks === null) {
      return;
    }

    try {
      const mocks = JSON.parse(localMocks) as IKmsMockResponse[];
      mocks.forEach((mock) => this.kmsMocks.set(mock.id, mock));
    } catch (error) {
      Log.w('[KMS] Could not load local mocks', error);
    }
  }

  protected saveLocalKmsMocks(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    const mocks = this.getKmsMocks();
    localStorage.setItem(kmsLocalMocksStorageKey, JSON.stringify(mocks));
  }

  protected restoreKmsSelection(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }

    const selection = localStorage.getItem(kmsSelectionStorageKey);
    if (selection === null) {
      return;
    }

    try {
      this.activeKmsSelection = JSON.parse(selection) as IKmsSelection;
    } catch (error) {
      Log.w('[KMS] Could not restore active selection', error);
      localStorage.removeItem(kmsSelectionStorageKey);
    }
  }

  protected saveKmsSelection(): void {
    if (typeof localStorage === 'undefined') {
      return;
    }
    localStorage.setItem(
      kmsSelectionStorageKey,
      JSON.stringify(this.activeKmsSelection),
    );
  }

  ///forceTool
  /**
   * Registers forcer scenarios
   * @param scenarios - List of scenarios to register
   */
  public registerForcer(scenarios: IListForcerScenarios): void {
    for (const [name, value] of Object.entries(scenarios)) {
      this.forcerScenarios.set(name, value);
    }
    this.eventsService.router.emit(DebugToolEvent.forcersRegistered);
  }

  /**
   * Access all the scenario names
   * @returns All the scenario names
   */
  public getForcersNames(): string[] {
    return [...this.forcerScenarios.keys()];
  }

  /**
   * Accessto the scenario's tags
   * @param scenarioName - Name of the scenario
   * @returns All the tags of one scenario
   */
  public getForcersTags(scenarioName: string): string[] {
    return this.forcerScenarios.get(scenarioName)?.tags;
  }
  /**
   * Accessto the scenario's tags
   * @param scenarioName - Name of the scenario
   * @returns All the data event of one scenario
   */
  public getForcersDataEvents(scenarioName: string): IHsEventData[] {
    return this.forcerScenarios.get(scenarioName)?.dataEvent;
  }

  /**
   * Access to the scenario's sequenceId
   * @param scenarioName - Name of the scenario
   * @returns The Id of one scenario
   */
  public getForcersSequenceId(scenarioName: string): string | undefined {
    return this.forcerScenarios.get(scenarioName)?.sequenceID;
  }

  /**
   * Access to selected scenario's name
   * @returns Name of the selected scenario
   */
  public getSelectedScenarioName(): string {
    return this.selectedScenarioName;
  }

  /**
   * Set the selected scenario's name
   * @param selectedName - Name of the selected scenario
   */
  public setSelectedScenarioName(selectedName: string): void {
    this.selectedScenarioName = selectedName;
  }

  /**
   * On server confirmation the scenario as been renamed
   * @param scenarios - List of scenarios renamed
   */
  public scenarioRenamed(scenarios: IListForcerScenarios): void {
    for (const [name, value] of Object.entries(scenarios)) {
      this.forcerScenarios.delete(this.scenarioNameToDelete);
      this.forcerScenarios.set(name, value);
      this.eventsService.router.emit(DebugToolEvent.addingForcer, name);
    }
    Log.i('[KumuDebugService] Renaming scenario complete');
  }

  /**
   * On server confirmation the scenario as been deleted
   * @param scenarios - List of scenarios renamed
   */
  public scenarioDeleted(): void {
    this.forcerScenarios.delete(this.scenarioNameToDelete);
    this.scenarioNameToDelete = null;
    Log.i('[KumuDebugService] Delete scenario complete');
  }

  //CheatTooL

  /**
   * On server confirmation the scenario as been validated
   * @param scenarioData - scenario's data
   */
  public scenarioValidated(scenarios: IListForcerScenarios): void {
    for (const [name, value] of Object.entries(scenarios)) {
      this.scenarioDataName = name;
      if (this.getForcersSequenceId(name) === undefined) {
        this.eventsService.router.emit(DebugToolEvent.scenarioValidated, name);
        this.forcerScenarios.set(name, value);
        this.eventsService.router.emit(DebugToolEvent.addingForcer, name);
      }
    }
  }

  /**
   * On server confirmation the scenario as been saved
   * @param scenarios - List of scenarios saved
   */
  public scenarioSaved(scenarios: IListForcerScenarios): void {
    for (const [name, value] of Object.entries(scenarios)) {
      if (this.getForcersSequenceId(name) === undefined) {
        this.forcerScenarios.set(name, value);
        this.eventsService.router.emit(DebugToolEvent.addingForcer, name);
      }
    }
    this.scenarioDataName = null;
    Log.i('[KumuDebugService] Saving scenario complete');
  }

  /**
   * Save the custom scenario name
   */
  public async saveCustomScenario(name: string) {
    if (name !== null) {
      this.customScenarioName = name;
      await registry.getService(CommsService).sendRequest({
        kumu: { action: KumuAction.saveLastSpin },
      });
    }
  }
  public async saveKumuCustomScenario(name: string) {
    if (name !== null) {
      this.customScenarioName = name;
      await registry.getService(CommsService).sendRequest({
        kumu: { action: KumuAction.saveLastSpin },
      });
    }
  }
  public async customScenarioSaved(scenarios: IListForcerScenarios) {
    const uploadedSucessful = Object.keys(scenarios).length === 1;
    this.eventsService.router.emit(
      DebugToolEvent.customScenarioResponse,
      uploadedSucessful,
    );
    if (uploadedSucessful === true) {
      this.scenarioSaved(scenarios);
    }
  }

  /**
   * Set the properties for the cheatTool
   * @param cheatToolProps - Properties for cheatool
   */
  public setCheattoolProps(cheatToolProps: IKumuCheatToolProps): void {
    this.cheatToolProps = cheatToolProps;
  }

  /**
   * Access the selected CheatTool spin
   * @returns Request to send to server
   */
  public getCheatToolSpin(): ICtSpinRequest {
    const request = this.cheatToolSpins[0];
    this.cheatToolSpins.forEach((spin: ICtSpinRequest, key: number) => {
      if (key === 0) {
        return;
      }
      request.callRecords = request.callRecords.concat(spin.callRecords);
    });
    return request;
  }

  /**
   * Add CtSpin to regsiter spins
   * @param spin - Spin to add
   */
  public addCheatToolSpin(spin: ICtSpinRequest) {
    this.cheatToolSpins.push(spin);
  }

  /**
   * Reset CheatTool register
   */
  public resetCheatToolSpins() {
    Log.d('Reset Cheat TOOL');
    this.cheatToolSpins = [];
    this.indexCtSpin = 0;
  }

  /**
   * Record a spin in locale browser
   * @param spinName - name of the Spin
   * @param spinString - Spinin string
   */
  public recordSpin(spinName: string, spinString: string): void {
    localStorage.setItem(spinRecordPrefix + spinName, spinString);
  }

  /**
   * Access All recorded Spin
   * @param prefix - prefix for filter
   * @returns All the recroded spin with that prefix
   */
  public getAllRecordedSpin(prefix: string): Map<string, string> {
    if (localStorage.length === 0) {
      return;
    }
    const recordedSpin: Map<string, string> = new Map();
    for (let i = 0; i < localStorage.length; i++) {
      const keyStorage = localStorage.key(i);
      const title = keyStorage.replace(prefix, '');
      if (keyStorage.startsWith(prefix)) {
        recordedSpin.set(title, localStorage.getItem(keyStorage));
      }
    }
    return recordedSpin;
  }

  /**
   * Delete from the browser memory a spin
   * @param spinName - name of the spin to delete
   */
  public removeRecordedSpin(spinName: string): void {
    localStorage.removeItem(spinRecordPrefix + spinName);
  }

  /**
   * Record an history of the spin used
   * @param spinString - spin in string
   */
  public recordHistorySpin(spinString: string): void {
    const localItem = localStorage.getItem(historyRecordPrefix);
    if (localItem === null) {
      localStorage.setItem(historyRecordPrefix, spinString + ctSeparatorSpins);
      return;
    }

    const history = localItem.split(ctSeparatorSpins);
    const newHistory = [spinString];
    for (let i = 0; i < this.cheatToolProps.historyLimit; i++) {
      if (history[i] !== undefined) {
        newHistory[i + 1] = history[i];
      }
    }
    localStorage.setItem(
      historyRecordPrefix,
      newHistory.join(ctSeparatorSpins),
    );
  }

  /**
   * Access all spin recorded as history
   * @returns Array of spin in string format
   */
  public getHistoryRecordedSpin(): string[] {
    const localItem = localStorage.getItem(historyRecordPrefix);
    if (localItem === null) {
      return [];
    }
    return localStorage.getItem(historyRecordPrefix).split(ctSeparatorSpins);
  }

  /**
   * Racord in local browser memory
   * @param spinName - Name of the senario
   * @param spinsScenario - all spins in string
   */
  public recordScenario(spinName: string, spinsScenario: string): void {
    localStorage.setItem(scenarioRecordPrefix + spinName, spinsScenario);
  }

  /**
   * Delete a scenario from local memory
   * @param spinName - Name of the scenario
   */
  public removeRecordedScenario(spinName: string): void {
    localStorage.removeItem(scenarioRecordPrefix + spinName);
  }

  /**
   * Record a spin in locale browser
   * @param soundName - name of the sound
   * @param soundLine - config line string
   */
  public recordAudioTrack(soundName: string, soundLine: string): void {
    const key = audioTracksRecordPrefix + soundName;
    localStorage.setItem(key, soundLine);
    const keyValue =
      key + separatorKeyValueTracks + soundLine + separatorAllTracks;
    localStorage.setItem(
      audioTracksRecordAll,
      (localStorage.getItem(audioTracksRecordAll) ?? '') + keyValue,
    );
  }

  /**
   * Remove All audiotrack from locale storage
   */
  public getAudioTrackConfig(): Map<string, IAudioTrackData[]> | undefined {
    if (localStorage.length === 0) {
      return undefined;
    }
    const trackKeys: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const keyStorage = localStorage.key(i);
      if (keyStorage.startsWith(audioTracksRecordPrefix)) {
        trackKeys.push(keyStorage);
      }
    }
    if (trackKeys.length === 0) {
      const allrecords = localStorage.getItem(audioTracksRecordAll);
      if (allrecords !== null) {
        const arrayAllRecords = allrecords.split(separatorAllTracks);
        arrayAllRecords.forEach((record: string) => {
          if (record !== '') {
            const keyValue = record.split(separatorKeyValueTracks);
            trackKeys.push(keyValue[0]);
            localStorage.setItem(keyValue[0], keyValue[1]);
          }
        });
      } else {
        return undefined;
      }
    }
    let mapString = '[';
    trackKeys.forEach((key: string) => {
      mapString = mapString + localStorage.getItem(key);
    });
    mapString = mapString + ']';
    mapString = mapString.replace(/,}/g, '}').replace(/,]/g, ']');
    return new Map(JSON.parse(mapString));
  }

  public removeAudioTrack(soundName: string): void {
    localStorage.removeItem(audioTracksRecordPrefix + soundName);
  }

  /**
   * Remove All audiotrack from locale storage
   */
  public resetAudioTrack(): void {
    if (localStorage.length === 0) {
      return;
    }
    const toRemove: string[] = [];
    for (let i = 0; i < localStorage.length; i++) {
      const keyStorage = localStorage.key(i);
      if (keyStorage.startsWith(audioTracksRecordPrefix)) {
        toRemove.push(keyStorage);
      }
    }
    toRemove.forEach((keyToRemove: string) => {
      // localStorage.setItem(
      //   'sav_' + keyToRemove,
      //   localStorage.getItem(keyToRemove)
      // );
      localStorage.removeItem(keyToRemove);
    });
    localStorage.setItem(
      'sav_' + audioTracksRecordAll,
      localStorage.getItem(audioTracksRecordAll),
    );
    localStorage.removeItem(audioTracksRecordAll);
  }

  public recordDebugScenarioTest(
    varInitTesting: Map<string, TVarTesting>,
    scenarioTesting: Map<string, IDebugScenarioTests[]>,
  ) {
    if (__DEBUG__ || __STAGING__) {
      this.varInitTesting = varInitTesting;
      this.scenarioTesting = scenarioTesting;
    }
  }

  public getInitVarTesting(): Map<string, TVarTesting> {
    if (__DEBUG__ || __STAGING__) {
      return this.varInitTesting;
    }
  }

  public getScenarioTesting(): Map<string, IDebugScenarioTests[]> {
    if (__DEBUG__ || __STAGING__) {
      return this.scenarioTesting;
    }
  }

  public setTestingRunning(running: boolean) {
    this.testingRunning = running;
  }

  public isTestingRunning(): boolean {
    return this.testingRunning;
  }

  public isCustomAudioFileRequired(): boolean {
    const usingCustomFile = localStorage.getItem(
      KumuAudioIds.USING_CUSTOM_AUDIO_FILE,
    );
    return usingCustomFile !== null && usingCustomFile === 'true';
  }

  public async loadCustomAudioFile(
    mapAudioTracks: Map<string, IAudioTrackData[]>,
  ): Promise<boolean> {
    if (!this.isCustomAudioFileRequired()) {
      return Promise.resolve(false);
    }
    await this.awaitForAudioFiles();
    return new Promise<boolean>((resolve: (filesFound: boolean) => void) => {
      const assetService = registry.getService(AssetService);
      const audioService = registry.getService(AudioService);

      const options = this.getAudioHowlOptions();
      if (options !== null) {
        assetService.loader.registerAudioSprites(options);
        const newSoundsName = Object.keys(options.sprite);
        // newSoundsName.forEach((val) => {
        //   if (mapAudioTracks.has(val) === false) {
        //     mapAudioTracks.set(val, []);
        //   }
        // });
        audioService.registersMapAudioTracks(
          mapAudioTracks,
          newSoundsName,
          '',
          [],
          [],
          '',
          [],
          [],
        );
        resolve(true);
      } else {
        resolve(false);
      }
    });
  }

  public awaitForAudioFiles(): Promise<void> {
    return new Promise<void>((resolve: () => void) => {
      const labelBrowse = document.createElement('label');
      labelBrowse.setAttribute('for', 'browseForAudioFile');
      labelBrowse.innerHTML = 'Choose audio files (ts + mp3) to continue...';
      labelBrowse.className = 'absolute left-8';
      const labelCancel = document.createElement('label');
      labelCancel.setAttribute('for', 'browseForAudioFile');
      labelCancel.innerHTML = 'Cancel to continue with default files';
      labelCancel.className = 'absolute right-8';
      const browseForAudioFile = document.createElement('input');
      browseForAudioFile.type = 'file';
      browseForAudioFile.className = 'absolute left-[50%]';
      browseForAudioFile.setAttribute('multiple', '');
      browseForAudioFile.setAttribute('name', 'browseForAudioFile');
      browseForAudioFile.setAttribute('accept', '.ts,.mp3');
      const divForAudioFile = document.createElement('div');
      divForAudioFile.className =
        'text-white text-center absolute bottom-10 w-full z-[10000]';

      divForAudioFile.insertAdjacentElement('beforeend', labelBrowse);
      divForAudioFile.insertAdjacentElement('beforeend', labelCancel);
      divForAudioFile.insertAdjacentElement('beforeend', browseForAudioFile);

      let firstFileLoaded = false;
      browseForAudioFile.addEventListener('cancel', () => {
        document.body.removeChild(divForAudioFile);
        resolve();
      });
      browseForAudioFile.addEventListener('change', () => {
        document.body.removeChild(divForAudioFile);
        if (browseForAudioFile.files.length === 2) {
          const readerTsFile = new FileReader();
          readerTsFile.addEventListener('load', () => {
            const configVar = (readerTsFile.result as string).split(';')[0];
            const configValue = configVar.split('=')[1];
            this.tsFileSprite = eval('(' + configValue + ')');
            if (firstFileLoaded === true) {
              resolve();
            } else {
              firstFileLoaded = true;
            }
          });

          const readerMp3File = new FileReader();
          readerMp3File.addEventListener('load', () => {
            this.mp3FileSrc = readerMp3File.result as string;
            if (firstFileLoaded === true) {
              resolve();
            } else {
              firstFileLoaded = true;
            }
          });

          for (let i = 0; i < 2; i++) {
            const file = browseForAudioFile.files[i];
            if (file.name.includes('.ts')) {
              readerTsFile.readAsText(file);
            }
            if (file.name.includes('.mp3')) {
              readerMp3File.readAsDataURL(file);
            }
          }
        }
      });

      document.body.insertAdjacentElement('beforeend', divForAudioFile);
    });
  }

  public getAudioHowlOptions(): HowlOptions | null {
    if (this.mp3FileSrc === undefined || this.tsFileSprite === undefined) {
      return null;
    }
    return {
      src: this.mp3FileSrc,
      sprite: this.tsFileSprite,
    };
  }
}
