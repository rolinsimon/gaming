import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import {
  ATT_HTML_TITLE,
  KumuAudioIds,
  KumuAudioTitles,
  KumuDebugContentIds,
} from '@kumu/components/debug-tool/debug-tool-enums';

import { AudioTrack } from '@kumu/components/audio-track/audio-track';
import { AudioTrackComponent } from '@kumu/components/audio-track/audio-track-component';
import {
  kumuAudioPropsRequired,
  KumuAudioTrackAction,
} from '@kumu/components/audio-track/audio-track-enums';
import {
  IAudioTrackData,
  IAudioTrackDataErrorCheck,
} from '@kumu/components/audio-track/audio-track-interfaces';
import actionLineTemplate from '@kumu/components/debug-tool/content/audio-debug-action-line.html.ejs';
import audioDebugTemplate from '@kumu/components/debug-tool/content/audio-debug-content.html.ejs';
import audioLineTemplate from '@kumu/components/debug-tool/content/audio-debug-line.html.ejs';
import { KumuSpinStates, KumuStates } from '@kumu/core-enums';
import {
  enumHasKey,
  getEnumKeyNameFromValue,
} from '@kumu/global/functions/get-enum-key-name';
import { AudioService } from '@kumu/services/audio/audio-service';
import { Audio } from '@kumu/services/game-settings/audio';
import { GameSettingsService } from '@kumu/services/game-settings/game-settings-service';
import {
  AssetLoaderEvent,
  KumuAudioVolume,
  KumuCategorisedEvents,
  KumuCategorisedEventsType,
  KumuEventType,
} from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import { Log, renderTemplate } from '@kumu/utils';

import { PlayMusicAction } from '@kumu/components/audio-track/actions/play-music-action';
import { PlaySfxAction } from '@kumu/components/audio-track/actions/play-sfx-action';
import { createCtSvgSymbol } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-function';
import { IDebugAudioExtracts } from '@kumu/components/debug-tool/debug-tool-interfaces';
import { registry } from '@kumu/registry/registry';

/**
 * Tool to manage audio
 */
export class AudioDebugContent extends AbstractDebugContent {
  /** AudioService {@link AudioService} */
  protected audioService: AudioService;
  /** AudioTrackComponent {@link AudioTrackComponent} */
  protected audioTrackComponent: AudioTrackComponent;
  /** Audio From GameSettingsService {@link Audio} */
  protected audio: Audio;
  /** StateService {@link StateService} */
  protected stateService: StateService;
  protected audioTable: HTMLTableElement;
  protected playingSound: string;
  protected listSoundsKeys: Map<string, string>;

  protected KumuAllEventsStrings: string[];
  protected KumuAllEventsValues: KumuCategorisedEventsType[];
  protected kumuAudioTrackActionKeys: string[];
  protected kumuStatesKeys: string[];
  protected kumuVolumeKeys: string[];
  protected kumuSpinStatesKeys: string[];
  protected KumuAllEventsValuesKeys: Map<string, string[]>;
  protected titleLineSet: boolean = false;

  protected customAudioFileCheckbox: HTMLInputElement;
  protected browseAudioFileInput: HTMLInputElement;
  protected checksAudioAllOK: boolean = true;
  protected validateButton: HTMLButtonElement;
  protected spritesList: string[] = [];

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
  }

  public init(): void {
    this.audioService = registry.getService(AudioService);
    this.stateService = registry.getService(StateService);
    this.audioTrackComponent = registry.getComponent(AudioTrackComponent);
    this.audio = registry.getService(GameSettingsService).getAudio();
    this.eventsService.router.on(AssetLoaderEvent.onLoadComplete, () => {
      this.populateTable();
    });
    this.listSoundsKeys = this.audioService.getMapListSoundsKeys();
    if (this.listSoundsKeys === undefined) {
      return;
    }

    this.KumuAllEventsStrings = Object.keys(KumuCategorisedEvents);
    this.KumuAllEventsValues = Object.values(KumuCategorisedEvents);
    this.kumuAudioTrackActionKeys = Object.keys(KumuAudioTrackAction);

    const allStatesNames = Array.from(this.stateService.getAllStates().keys());
    const kumuStateNames = Object.values(KumuStates);
    const gameStateNames = allStatesNames.filter(
      (stateName) => !kumuStateNames.includes(stateName as KumuStates)
    );

    this.kumuStatesKeys = Object.keys(KumuStates).concat(gameStateNames);
    this.kumuVolumeKeys = Object.keys(KumuAudioVolume);
    this.kumuSpinStatesKeys = Object.keys(KumuSpinStates);

    this.KumuAllEventsValuesKeys = new Map();
    this.KumuAllEventsStrings.forEach((eventName: string, index: number) => {
      this.KumuAllEventsValuesKeys.set(
        eventName,
        Object.keys(this.KumuAllEventsValues[index])
      );
    });
  }

  protected initComponentAndServices(): void {}

  protected createContent(): string {
    return renderTemplate(audioDebugTemplate, {
      content_id: KumuDebugContentIds.AUDIO,
      content_title: ATT_HTML_TITLE,
      audio_table_id: KumuAudioIds.TABLE_ID,
      validate_audio_config_id: KumuAudioIds.VALIDATE_AUDIO_CONFIG_ID,
      reset_audio_config_id: KumuAudioIds.RESET_AUDIO_CONFIG_ID,
      use_custom_file_input_id: KumuAudioIds.USE_CUSTOM_AUDIO_FILE_CHECKBOX,
      browse_audio_files_input_id: KumuAudioIds.BROWSE_AUDIO_FILE_INPUT,
      refresh_audio_file_btn_id: KumuAudioIds.REFRESH_FOR_AUDIO_FILE,
    });
  }

  protected initHtmlElements(): void {
    this.audioTable = document.getElementById(
      KumuAudioIds.TABLE_ID
    ) as HTMLTableElement;
    this.validateButton = document.getElementById(
      KumuAudioIds.VALIDATE_AUDIO_CONFIG_ID
    ) as HTMLButtonElement;
    this.validateButton.addEventListener('click', () => {
      this.validateConfig();
    });
    const resetButton = document.getElementById(
      KumuAudioIds.RESET_AUDIO_CONFIG_ID
    ) as HTMLButtonElement;

    resetButton.addEventListener('click', () => {
      this.resetConfig();
    });

    const refreshFileBtn = document.getElementById(
      KumuAudioIds.REFRESH_FOR_AUDIO_FILE
    ) as HTMLButtonElement;

    refreshFileBtn.addEventListener('click', () => {
      window.location.reload();
    });

    this.customAudioFileCheckbox = document.getElementById(
      KumuAudioIds.USE_CUSTOM_AUDIO_FILE_CHECKBOX
    ) as HTMLInputElement;

    this.customAudioFileCheckbox.addEventListener('change', () => {
      refreshFileBtn.style.display = 'flex';
      localStorage.setItem(
        KumuAudioIds.USING_CUSTOM_AUDIO_FILE,
        '' + this.customAudioFileCheckbox.checked
      );
    });

    this.browseAudioFileInput = document.getElementById(
      KumuAudioIds.BROWSE_AUDIO_FILE_INPUT
    ) as HTMLInputElement;

    const usingCustomFile = localStorage.getItem(
      KumuAudioIds.USING_CUSTOM_AUDIO_FILE
    );
    if (usingCustomFile !== null) {
      this.customAudioFileCheckbox.checked = usingCustomFile === 'true';
    }
  }

  public getInputAudioFile(): HTMLInputElement {
    return this.browseAudioFileInput;
  }

  protected createListeners(): void {}

  protected validateConfig(): void {
    this.checksAudioAllOK = true;
    const map = this.extractMapFromCurrentDisplay();
    if (map === null) {
      return;
    }
    const newMap = new Map(JSON.parse(map)) as Map<string, IAudioTrackData[]>;
    this.audioTrackComponent.deleteTracks();
    this.audioTrackComponent.initiatesTracks(newMap);
  }

  protected resetConfig(): void {
    this.debugToolService.resetAudioTrack();
    window.location.reload();
  }

  protected populateTable() {
    const audioSprites = this.audioService.getAudioSprites();
    const mapTracks = this.audioTrackComponent.getMapTracks();
    for (const howl of audioSprites) {
      const spriteInfo = (howl as any)._sprite;
      this.spritesList = this.spritesList.concat(Object.keys(spriteInfo));
    }
    this.spritesList.forEach((soundName: string) => {
      this.createAudioLine(soundName, mapTracks.get(soundName));
    });
  }

  protected createAudioLine(soundName: string, track: AudioTrack) {
    let type: string = 'Not Used';
    let mapTracks: IAudioTrackData[] = [];
    if (track !== undefined) {
      mapTracks = track.getMapAudioTrack();
      const musicAction = mapTracks.filter((trackData: IAudioTrackData) => {
        return trackData.actionClass === PlayMusicAction;
      });
      if (musicAction.length !== 0) {
        type = 'Music';
      } else {
        const sfxAction = mapTracks.filter((trackData: IAudioTrackData) => {
          return trackData.actionClass === PlaySfxAction;
        });
        if (sfxAction.length !== 0) {
          type = 'Sfx';
        }
      }
    }

    const audioLine = renderTemplate(audioLineTemplate, {
      soundName: this.listSoundsKeys.get(soundName) ?? soundName,
      type: type,
      id_play_button: KumuAudioIds.PLAY_SOUND_BTN + soundName,
      id_stop_button: KumuAudioIds.STOP_SOUND_BTN + soundName,
      id_actions_table: KumuAudioIds.ACTIONS_TABLE_ID + soundName,
      aria_data_audio_cell: KumuAudioIds.ARIA_DATA_AUDIO_CELL_ID,
      data_cell_sound_name: KumuAudioIds.DATA_CELL_SOUND_NAME_ID,
      data_cell_actions: KumuAudioIds.DATA_CELL_ACTIONS_ID,
    });

    this.audioTable.tBodies[0].insertAdjacentHTML('beforeend', audioLine);
    const playBtn = document.getElementById(
      KumuAudioIds.PLAY_SOUND_BTN + soundName
    ) as HTMLButtonElement;
    playBtn.addEventListener('click', () => {
      this.playSound(soundName);
    });

    const stopBtn = document.getElementById(
      KumuAudioIds.STOP_SOUND_BTN + soundName
    ) as HTMLButtonElement;
    stopBtn.addEventListener('click', () => {
      this.stopSound();
    });

    const actionsTable = document.getElementById(
      KumuAudioIds.ACTIONS_TABLE_ID + soundName
    ) as HTMLTableElement;

    if (track !== undefined) {
      mapTracks.forEach((mapTrack: IAudioTrackData, index) => {
        if (index === 0) {
          this.createFirstActionLine(actionsTable);
        }
        this.createActionLine(soundName, index, mapTrack, actionsTable);
      });
    }
    const addButton = createCtSvgSymbol(
      actionsTable.tBodies[0],
      'emptyLine' + soundName,
      'btn-plus',
      'beforeend'
    );
    addButton.style.height = '3rem';

    addButton.className = addButton.className + ' my-2';
    addButton.addEventListener('click', () => {
      if (actionsTable.tBodies[0].children.length === 1) {
        this.createFirstActionLine(actionsTable);
      }
      this.createActionLine(soundName, 0, null, actionsTable);
      actionsTable.tBodies[0].insertAdjacentElement('beforeend', addButton);
    });
  }

  protected createFirstActionLine(actionsTable: HTMLTableElement) {
    const row = actionsTable.insertRow();
    [
      KumuAudioTitles.ACTION_NAME,
      KumuAudioTitles.ACTION_VOL_TO,
      KumuAudioTitles.ACTION_EVENT_NAME,
      KumuAudioTitles.ACTION_AUDIO_SINGLETON,
      KumuAudioTitles.ACTION_STATE_EVENT,
      KumuAudioTitles.ACTION_SPIN_EVENT,
      KumuAudioTitles.ACTION_SPIN_REEL_ID,
      KumuAudioTitles.ACTION_FIRST_STRING,
      KumuAudioTitles.ACTION_SOUND_NOT_PLAYING,
      KumuAudioTitles.ACTION_BIGWIN_INDEX,
      KumuAudioTitles.ACTION_SYM_LAND_REEL_TYPE,
      KumuAudioTitles.ACTION_SYM_LAND_REEL_INDEX,
      KumuAudioTitles.ACTION_SYM_LAND_ID,
      KumuAudioTitles.ACTION_SYM_IS_NEW,
      KumuAudioTitles.ACTION_SYM_WTO_INDEX,
      KumuAudioTitles.ACTION_SYM_HAS_MOVED,
      KumuAudioTitles.ACTION_DELAY,
      KumuAudioTitles.ACTION_DURATION,
      KumuAudioTitles.ACTION_VOL_FROM,
      KumuAudioTitles.ACTION_OTHER_VOL,
      KumuAudioTitles.ACTION_OTHER_DURATION,
      KumuAudioTitles.ACTION_RATE,
      KumuAudioTitles.ACTION_LOOPS,
      KumuAudioTitles.ACTION_DELETE,
    ].forEach((title) => {
      const cell = row.insertCell();
      cell.innerHTML = title;
      cell.className = 'cellTitleAudio ';
    });
    this.titleLineSet = true;
  }

  protected createActionLine(
    soundName: string,
    index: number,
    mapTrack: IAudioTrackData | null,
    actionsTable: HTMLTableElement
  ) {
    if (mapTrack === null) {
      mapTrack = {
        actionClass: undefined,
        eventName: '' as keyof KumuEventType,
      };
    }
    let actionName: string = '';
    if (typeof mapTrack.actionClass === 'string') {
      actionName = mapTrack.actionClass;
    } else {
      actionName = mapTrack.actionClass.name;
    }
    const actionAndSoundName = actionName + soundName + index;

    const actionLineId = KumuAudioIds.ACTION_LINE_ID + actionAndSoundName;
    const actionSelectId =
      KumuAudioIds.ACTION_NAME_SELECT_ID + actionAndSoundName;
    const actionEventSelectId =
      KumuAudioIds.ACTION_EVENT_NAME_SELECT_ID + actionAndSoundName;
    const actionCheckSingletonId =
      KumuAudioIds.ACTION_AUDIO_SINGLETON_CHECK_ID + actionAndSoundName;
    const actionStateEventSelectId =
      KumuAudioIds.ACTION_STATE_EVENT_SELECT_ID + actionAndSoundName;
    const actionSpinEventSelectId =
      KumuAudioIds.ACTION_SPIN_EVENT_SELECT_ID + actionAndSoundName;
    const spinStateReelId =
      KumuAudioIds.ACTION_SPIN_REEL_ID + actionAndSoundName;
    const actionTextFirstStringId =
      KumuAudioIds.ACTION_FIRST_STRING_INPUT_ID + actionAndSoundName;
    const actionSoundNotPlayingId =
      KumuAudioIds.ACTION_SOUND_NOT_PLAYING_SELECT_ID + actionAndSoundName;
    const actionBigWinIndexConditionId =
      KumuAudioIds.ACTION_BIGWIN_INDEX_CONDITION_ID + actionAndSoundName;
    const actionDelayNumberId =
      KumuAudioIds.ACTION_DELAY_NUMBER_ID + actionAndSoundName;
    const actionVolToNumberId =
      KumuAudioIds.ACTION_VOL_TO_NUMBER_ID + actionAndSoundName;
    const actionDurationNumberId =
      KumuAudioIds.ACTION_DURATION_NUMBER_ID + actionAndSoundName;
    const actionVolFromNumberId =
      KumuAudioIds.ACTION_VOL_FROM_NUMBER_ID + actionAndSoundName;
    const actionOtherVolNumberId =
      KumuAudioIds.ACTION_OTHER_VOL_NUMBER_ID + actionAndSoundName;
    const actionOtherDurationNumberId =
      KumuAudioIds.ACTION_OTHER_DURATION_NUMBER_ID + actionAndSoundName;
    const actionRateNumberId =
      KumuAudioIds.ACTION_RATE_NUMBER_ID + actionAndSoundName;
    const loopsNumberId =
      KumuAudioIds.ACTION_LOOPS_NUMBER_ID + actionAndSoundName;
    const symLandReelType =
      KumuAudioIds.ACTION_SYM_LAND_REEL_TYPE_ID + actionAndSoundName;
    const symLandReelIndex =
      KumuAudioIds.ACTION_SYM_LAND_REEL_INDEX_ID + actionAndSoundName;
    const symLandId = KumuAudioIds.ACTION_SYM_LAND_ID_ID + actionAndSoundName;
    const symLandIsNew =
      KumuAudioIds.ACTION_SYM_LAND_IS_NEW_ID + actionAndSoundName;
    const symLandWto =
      KumuAudioIds.ACTION_SYM_LAND_WTO_INDEX_ID + actionAndSoundName;
    const symHasMoved =
      KumuAudioIds.ACTION_SYM_LAND_WTO_INDEX_ID + actionAndSoundName;

    const actionDeleteId = KumuAudioIds.ACTION_DELETE_BTN + actionAndSoundName;

    const audioLine = renderTemplate(actionLineTemplate, {
      audio_action_line_id: actionLineId,
      aria_data_audio_cell: KumuAudioIds.ARIA_DATA_AUDIO_CELL_ID,
      select_audio_action_id: actionSelectId,
      data_cell_action_name: KumuAudioIds.ACTION_NAME_SELECT_ID,
      select_action_event_id: actionEventSelectId,
      data_cell_event_name: KumuAudioIds.ACTION_EVENT_NAME_SELECT_ID,
      check_audio_singleton_id: actionCheckSingletonId,
      data_cell_singleton: KumuAudioIds.ACTION_AUDIO_SINGLETON_CHECK_ID,
      select_action_state_event_id: actionStateEventSelectId,
      data_cell_state_event_name: KumuAudioIds.ACTION_STATE_EVENT_SELECT_ID,
      select_action_spin_event_id: actionSpinEventSelectId,
      data_cell_spin_event_name: KumuAudioIds.ACTION_SPIN_EVENT_SELECT_ID,
      input_spin_reel_id: spinStateReelId,
      data_cell_spin_reel_id: KumuAudioIds.ACTION_SPIN_REEL_ID,
      text_first_string_id: actionTextFirstStringId,
      data_cell_first_string: KumuAudioIds.ACTION_FIRST_STRING_INPUT_ID,
      select_sound_not_playing_id: actionSoundNotPlayingId,
      data_cell_sound_not_playing:
        KumuAudioIds.ACTION_SOUND_NOT_PLAYING_SELECT_ID,
      number_bigwin_index_id: actionBigWinIndexConditionId,
      data_cell_bigwin_index: KumuAudioIds.ACTION_BIGWIN_INDEX_CONDITION_ID,

      sym_land_reel_type: symLandReelType,
      data_cell_sym_land_reel_type: KumuAudioIds.ACTION_SYM_LAND_REEL_TYPE_ID,
      sym_land_reel_index: symLandReelIndex,
      data_cell_sym_land_reel_index: KumuAudioIds.ACTION_SYM_LAND_REEL_INDEX_ID,
      sym_land_id: symLandId,
      data_cell_sym_land_id: KumuAudioIds.ACTION_SYM_LAND_ID_ID,
      sym_land_is_new: symLandIsNew,
      data_cell_sym_land_is_new: KumuAudioIds.ACTION_SYM_LAND_IS_NEW_ID,
      sym_land_wto_index: symLandWto,
      data_cell_sym_land_wto_index: KumuAudioIds.ACTION_SYM_LAND_WTO_INDEX_ID,
      sym_has_moved: symHasMoved,
      data_cell_sym_has_moved: KumuAudioIds.ACTION_SYM_HAS_MOVED_ID,

      number_action_delay_id: actionDelayNumberId,
      data_cell_action_delay: KumuAudioIds.ACTION_DELAY_NUMBER_ID,
      select_action_vol_to_id: actionVolToNumberId,
      data_cell_action_vol_to: KumuAudioIds.ACTION_VOL_TO_NUMBER_ID,
      number_action_duration_id: actionDurationNumberId,
      data_cell_action_duration: KumuAudioIds.ACTION_DURATION_NUMBER_ID,
      select_action_vol_from_id: actionVolFromNumberId,
      data_cell_action_vol_from: KumuAudioIds.ACTION_VOL_FROM_NUMBER_ID,
      select_action_other_vol_id: actionOtherVolNumberId,
      data_cell_other_vol_to: KumuAudioIds.ACTION_OTHER_VOL_NUMBER_ID,
      number_action_other_duration_id: actionOtherDurationNumberId,
      data_cell_other_duration: KumuAudioIds.ACTION_OTHER_DURATION_NUMBER_ID,
      number_action_rate_id: actionRateNumberId,
      data_cell_action_rate: KumuAudioIds.ACTION_RATE_NUMBER_ID,
      number_loops_id: loopsNumberId,
      data_cell_loops: KumuAudioIds.ACTION_LOOPS_NUMBER_ID,
      delete_action_id: actionDeleteId,
    });

    actionsTable.tBodies[0].insertAdjacentHTML('beforeend', audioLine);

    this.createSelectAction(actionSelectId, actionName);
    this.createSelectEvent(actionEventSelectId, mapTrack.eventName);
    this.createCheckSingleton(actionCheckSingletonId, mapTrack.singleton);
    this.createSelectStateEvent(
      actionStateEventSelectId,
      mapTrack.stateConditionName
    );
    this.createSelectSpinEvent(
      actionSpinEventSelectId,
      mapTrack.spinStateConditionName
    );
    this.createInput(spinStateReelId, mapTrack.spinStateConditionReelId);
    this.createInput(actionTextFirstStringId, mapTrack.firstStringCondition);
    this.createSelectSoundNotPlaying(
      actionSoundNotPlayingId,
      mapTrack.soundNotPlaying
    );
    this.createInput(actionBigWinIndexConditionId, '' + mapTrack.bigWinIndex);

    this.createInput(
      symLandReelType,
      mapTrack.symbolLandingCondition?.reelType.join()
    );
    this.createInput(
      symLandReelIndex,
      mapTrack.symbolLandingCondition?.reelIndex.join()
    );
    this.createInput(
      symLandId,
      mapTrack.symbolLandingCondition?.symbolId.join()
    );
    this.createInput(
      symLandIsNew,
      mapTrack.symbolLandingCondition?.newSymbol.join()
    );
    this.createInput(
      symLandWto,
      mapTrack.symbolLandingCondition?.wToIndex.join()
    );
    this.createInput(
      symHasMoved,
      mapTrack.symbolLandingCondition?.hasMoved.join()
    );

    this.createInput(actionDelayNumberId, '' + mapTrack.props?.delay);
    this.createSelectVolume(actionVolToNumberId, mapTrack.props?.volumeTo);
    this.createInput(actionDurationNumberId, '' + mapTrack.props?.duration);
    this.createSelectVolume(actionVolFromNumberId, mapTrack.props?.volumeFrom);
    this.createSelectVolume(
      actionOtherVolNumberId,
      mapTrack.props?.fadeOtherVolume
    );
    this.createInput(
      actionOtherDurationNumberId,
      '' + mapTrack.props?.fadeOtherDuration
    );
    this.createInput(actionRateNumberId, '' + mapTrack.props?.rate);
    this.createInput(loopsNumberId, '' + mapTrack.props?.loops);

    const actionLine = this.getHtmlElement(actionLineId) as HTMLTableRowElement;
    const deleteButton = this.getHtmlElement(actionDeleteId) as HTMLElement;

    deleteButton.addEventListener('click', () => {
      actionsTable.tBodies[0].removeChild(actionLine);
    });
  }

  protected getHtmlElement(elementId: string): HTMLElement {
    const element = document.getElementById(elementId) as HTMLElement;
    element.id = '';
    element.removeAttribute('id');

    return element;
  }

  protected createSelectAction(elementId: string, actionName: string): void {
    const select = this.getHtmlElement(elementId) as HTMLSelectElement;

    const actionKey = getEnumKeyNameFromValue(actionName, KumuAudioTrackAction);
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.text = '';
    select.appendChild(emptyOption);
    if (actionKey === undefined) {
      select.value = '';
    }
    this.kumuAudioTrackActionKeys.forEach((enumKey) => {
      const option = document.createElement('option');
      option.value = enumKey;
      option.text = enumKey;
      select.appendChild(option);
      if (enumKey === actionKey) {
        select.value = enumKey;
      }
    });
  }

  protected createSelectEvent(elementId: string, eventName: string): void {
    const select = this.getHtmlElement(elementId) as HTMLSelectElement;

    const indexEvent = this.findEventTypeName(eventName);
    const kumuEventName = this.KumuAllEventsStrings[indexEvent];
    const kumuEventKeyName = getEnumKeyNameFromValue(
      eventName,
      this.KumuAllEventsValues[indexEvent]
    );

    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.text = '';
    select.appendChild(emptyOption);
    if (kumuEventKeyName === undefined) {
      select.value = '';
    }
    this.KumuAllEventsStrings.forEach((eventName: string) => {
      const optionGroup = document.createElement('optgroup');
      optionGroup.label = eventName;
      this.KumuAllEventsValuesKeys.get(eventName).forEach((enumKey) => {
        const option = document.createElement('option');
        const completeName = eventName + '.' + enumKey;
        option.value = completeName;
        option.text = completeName;
        optionGroup.appendChild(option);
        if (eventName === kumuEventName && enumKey === kumuEventKeyName) {
          option.selected = true;
        }
      });
      select.appendChild(optionGroup);
    });
  }

  protected createCheckSingleton(elementId: string, mapKey?: boolean): void {
    const inputCheck = this.getHtmlElement(elementId) as HTMLInputElement;

    if (mapKey !== undefined) {
      inputCheck.checked = true;
    } else {
      inputCheck.checked = false;
    }
  }

  protected createSelectStateEvent(
    elementId: string,
    stateConditionName?: KumuStates | string
  ): void {
    const select = this.getHtmlElement(elementId) as HTMLSelectElement;
    let actionKey = getEnumKeyNameFromValue(stateConditionName, KumuStates);
    if (actionKey === undefined) {
      actionKey = stateConditionName;
    } else {
      actionKey = 'KumuStates.' + actionKey;
    }

    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.text = '';
    select.appendChild(emptyOption);
    this.kumuStatesKeys.forEach((enumKey) => {
      if (enumHasKey(enumKey, KumuStates)) {
        enumKey = 'KumuStates.' + enumKey;
      }
      const option = document.createElement('option');
      option.value = enumKey;
      option.text = enumKey;
      select.appendChild(option);
      if (stateConditionName !== undefined) {
        if (enumKey === actionKey) {
          select.value = enumKey;
        }
      } else {
        select.value = '';
      }
    });
  }

  protected createSelectSoundNotPlaying(
    elementId: string,
    musicPlaying?: string
  ): void {
    const select = this.getHtmlElement(elementId) as HTMLSelectElement;

    let groupName = '';
    let optionGroup: HTMLOptGroupElement;
    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.text = '';
    select.appendChild(emptyOption);
    this.listSoundsKeys.forEach((enumKey) => {
      const newGroupName = enumKey.split('.')[0];
      if (groupName !== newGroupName || groupName === '') {
        optionGroup = document.createElement('optgroup');
        groupName = newGroupName;
        optionGroup.label = groupName;
        select.appendChild(optionGroup);
      }
      const option = document.createElement('option');
      option.value = enumKey;
      option.text = enumKey;
      optionGroup.appendChild(option);
      if (musicPlaying !== undefined) {
        const actionKey = this.listSoundsKeys.get(musicPlaying);
        if (enumKey === actionKey) {
          option.selected = true;
        }
      } else {
        select.value = '';
      }
    });
    optionGroup = document.createElement('optgroup');
    optionGroup.label = 'soundsName';
    select.appendChild(optionGroup);
    this.spritesList.forEach((soundName) => {
      const option = document.createElement('option');
      option.value = soundName;
      option.text = soundName;
      optionGroup.appendChild(option);
      if (musicPlaying !== undefined) {
        if (soundName === musicPlaying) {
          option.selected = true;
        }
      } else {
        select.value = '';
      }
    });
  }

  protected createSelectSpinEvent(
    elementId: string,
    spinStateConditionName?: KumuSpinStates | string
  ): void {
    const select = this.getHtmlElement(elementId) as HTMLSelectElement;
    const actionKey = getEnumKeyNameFromValue(
      spinStateConditionName,
      KumuSpinStates
    );

    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.text = '';
    select.appendChild(emptyOption);
    this.kumuSpinStatesKeys.forEach((enumKey) => {
      const option = document.createElement('option');
      option.value = enumKey;
      option.text = enumKey;
      select.appendChild(option);
      if (spinStateConditionName !== undefined) {
        if (enumKey === actionKey) {
          select.value = enumKey;
        }
      } else {
        select.value = '';
      }
    });
  }

  protected createSelectVolume(
    elementId: string,
    volumeName?: KumuAudioVolume
  ): void {
    const select = this.getHtmlElement(elementId) as HTMLSelectElement;
    const actionKey = getEnumKeyNameFromValue('' + volumeName, KumuAudioVolume);

    const emptyOption = document.createElement('option');
    emptyOption.value = '';
    emptyOption.text = '';
    select.appendChild(emptyOption);
    this.kumuVolumeKeys.forEach((enumKey) => {
      const option = document.createElement('option');
      option.value = enumKey;
      option.text = enumKey;
      select.appendChild(option);
      if (volumeName !== undefined) {
        if (enumKey === actionKey) {
          select.value = enumKey;
        }
      } else {
        select.value = '';
      }
    });
  }

  protected createInput(elementId: string, condition?: string): void {
    const input = this.getHtmlElement(elementId) as HTMLInputElement;

    if (condition !== undefined) {
      input.value = condition;
    } else {
      input.value = '';
    }
  }
  /**
   * Find in all KumuEvents to which enum the value belongs
   * @param eventName - Name of the event
   * @returns index found or -1
   */
  protected findEventTypeName(eventName: string): number {
    for (const index in this.KumuAllEventsValues) {
      const enumEvent = this.KumuAllEventsValues[index];
      if (Object.values(enumEvent).includes(eventName as keyof KumuEventType)) {
        return parseInt(index);
      }
    }
    return -1;
  }

  protected playSound(soundName: string) {
    this.stopSound();
    this.audio.setMusicMuted(true, false);
    this.audio.setEffectsMuted(true, false);
    this.playingSound = soundName;
    this.audioService.playTestSound(this.playingSound);
  }

  protected stopSound() {
    if (this.playingSound !== undefined) {
      this.audioService.stopTestSound(this.playingSound);
      this.playingSound = undefined;
    }
  }

  protected extractMapFromCurrentDisplay(): string {
    let extractedMapCode: string = '[';
    let extractedMapValue: string = '[';
    const countSoundsLines = this.audioTable.tBodies[0].childElementCount;
    const soundsLines = this.audioTable.tBodies[0].children;
    const toSaveMap = new Map<string, string>();
    this.validateButton.style.backgroundColor = '';

    this.debugToolService.resetAudioTrack();
    for (let i = 0; i < countSoundsLines; i++) {
      const countSoundLine = soundsLines[i].childElementCount;
      const soundLine = soundsLines[i].children;
      let soundNameCode = '';
      let soundNameValue = '';
      let arrActionCode: string[] = [];
      let arrActionValue: string[] = [];
      let arrActionStrings: { code: string[]; value: string[] };
      for (let j = 0; j < countSoundLine; j++) {
        if (soundLine[j].firstElementChild === null) {
          continue;
        }
        const dataCell = soundLine[j].firstElementChild.getAttribute(
          KumuAudioIds.ARIA_DATA_AUDIO_CELL_ID
        );
        if (dataCell === null) {
          continue;
        }
        switch (dataCell) {
          case KumuAudioIds.DATA_CELL_SOUND_NAME_ID:
            {
              const divSoundName = soundLine[j]
                .firstElementChild as HTMLDivElement;
              soundNameCode = divSoundName.innerHTML
                .replace(/[\n\r\t]+/g, '')
                .replace(' ', '')
                .trim();
              this.listSoundsKeys.forEach((soundName, soundKey) => {
                if (soundName === soundNameCode) {
                  soundNameValue = soundKey;
                }
              });
            }
            break;
          case KumuAudioIds.DATA_CELL_ACTIONS_ID:
            {
              const tableAction = soundLine[j]
                .firstElementChild as HTMLTableElement;
              arrActionStrings = this.extractActionsArrayFromLine(tableAction);
              arrActionCode = arrActionStrings.code;
              arrActionValue = arrActionStrings.value;
            }
            break;
          default:
            Log.w(
              '[AudioDebugContent.extractMapFromCurrentDisplay] Not data cell with this ID'
            );
        }
      }
      if (arrActionCode.length !== 0) {
        let soundLineCode = '';
        if (this.spritesList.includes(soundNameCode)) {
          soundLineCode = `["${soundNameCode}" as string, [`;
        } else {
          soundLineCode = `[${soundNameCode} as string, [`;
        }
        let soundLineValue = `["${soundNameValue === '' ? soundNameCode : soundNameValue}", [`;
        for (let j = 0; j < arrActionCode.length; j++) {
          soundLineCode = soundLineCode + arrActionCode[j] + ',';
          soundLineValue = soundLineValue + arrActionValue[j] + ',';
        }
        soundLineCode = soundLineCode + `]],`;
        soundLineValue = soundLineValue + `]],`;
        toSaveMap.set(
          soundNameCode,
          soundLineValue.replace(/,}/g, '}').replace(/,]/g, ']')
        );
        extractedMapCode = extractedMapCode + soundLineCode;
        extractedMapValue = extractedMapValue + soundLineValue;
      } else {
        this.debugToolService.removeAudioTrack(soundNameCode);
      }
    }
    extractedMapCode = extractedMapCode + ']';
    extractedMapValue = extractedMapValue + ']';
    extractedMapValue = extractedMapValue
      .replace(/,}/g, '}')
      .replace(/,]/g, ']');

    if (this.checksAudioAllOK === false) {
      return null;
    }
    this.debugToolService.resetAudioTrack();
    toSaveMap.forEach((lineValue: string, key: string) => {
      this.debugToolService.recordAudioTrack(key, lineValue);
    });
    this.validateButton.style.backgroundColor = 'green';

    Log.i('RESULT AUDIO CONFIG EXTRACT : ');
    Log.i('', extractedMapCode);
    Log.i('------------------------------');
    return extractedMapValue;
  }

  protected extractActionsArrayFromLine(
    tableAction: HTMLTableElement
  ): IDebugAudioExtracts {
    const arrActionsCode: string[] = [];
    const arrActionsValue: string[] = [];
    const countActionLines = tableAction.tBodies[0].childElementCount;
    const actionLines = tableAction.tBodies[0].children;
    for (let i = 0; i < countActionLines; i++) {
      if (actionLines[i].firstElementChild === null) {
        continue;
      }
      const countActionProps = actionLines[i].childElementCount;
      const actionProps = actionLines[i].children;
      let actionlineCode = '{';
      let actionlineValue = '{';
      let actionNotFound = false;

      let actionName = '';
      const varChecking: IAudioTrackDataErrorCheck = {};
      for (let j = 0; j < countActionProps; j++) {
        if (actionNotFound === true) {
          break;
        }
        const propCell = actionProps[j].firstElementChild;
        if (propCell === null) {
          continue;
        }
        const dataCell = propCell.getAttribute(
          KumuAudioIds.ARIA_DATA_AUDIO_CELL_ID
        );
        if (dataCell === null) {
          continue;
        }
        switch (dataCell) {
          case KumuAudioIds.ACTION_NAME_SELECT_ID:
            {
              const selectAction =
                propCell.firstElementChild as HTMLSelectElement;
              if (selectAction.value === '') {
                actionNotFound = true;
                continue;
              }
              actionName = selectAction.value;
              const kumuAudioTrackAction =
                KumuAudioTrackAction[
                  selectAction.value as keyof typeof KumuAudioTrackAction
                ];
              actionlineCode =
                actionlineCode + `actionClass: ${kumuAudioTrackAction},`;

              actionlineValue =
                actionlineValue + `"actionClass": "${kumuAudioTrackAction}",`;
            }
            break;
          case KumuAudioIds.ACTION_EVENT_NAME_SELECT_ID:
            {
              const selectEvent =
                propCell.firstElementChild as HTMLSelectElement;
              actionlineCode =
                actionlineCode + `eventName: ${selectEvent.value},`;
              const splitEventName = selectEvent.value.split('.');
              const eventIndex = this.KumuAllEventsStrings.indexOf(
                splitEventName[0]
              );

              if (eventIndex >= 0) {
                actionlineValue =
                  actionlineValue +
                  `"eventName": "${
                    this.KumuAllEventsValues[eventIndex][
                      splitEventName[1] as keyof (typeof this.KumuAllEventsValues)[0]
                    ]
                  }",`;
                varChecking.eventName = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_AUDIO_SINGLETON_CHECK_ID:
            {
              const inputSingleton =
                propCell.firstElementChild as HTMLInputElement;
              if (inputSingleton.checked === true) {
                actionlineCode = actionlineCode + `singleton: true,`;

                actionlineValue = actionlineValue + `"singleton": true,`;
                varChecking.singleton = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_STATE_EVENT_SELECT_ID:
            {
              const selectStateEvent =
                propCell.firstElementChild as HTMLSelectElement;
              if (selectStateEvent.value !== '') {
                const value = selectStateEvent.value.replace('KumuStates.', '');
                if (enumHasKey(value, KumuStates)) {
                  actionlineCode =
                    actionlineCode +
                    `stateConditionName:${selectStateEvent.value},`;

                  actionlineValue =
                    actionlineValue +
                    `"stateConditionName": "${
                      KumuStates[value as keyof typeof KumuStates]
                    }",`;
                } else {
                  actionlineCode =
                    actionlineCode +
                    `stateConditionName:"${selectStateEvent.value}",`;
                  actionlineValue =
                    actionlineValue + `"stateConditionName": "${value}",`;
                }
                varChecking.stateConditionName = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_SPIN_EVENT_SELECT_ID:
            {
              const selectSpinStateEvent =
                propCell.firstElementChild as HTMLSelectElement;
              if (selectSpinStateEvent.value !== '') {
                actionlineCode =
                  actionlineCode +
                  `spinStateConditionName:  KumuSpinStates.${selectSpinStateEvent.value},`;

                actionlineValue =
                  actionlineValue +
                  `"spinStateConditionName": "${
                    KumuSpinStates[
                      selectSpinStateEvent.value as keyof typeof KumuSpinStates
                    ]
                  }",`;
                varChecking.spinStateConditionName = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_SPIN_REEL_ID:
            {
              const inputSpinReelString =
                propCell.firstElementChild as HTMLInputElement;
              if (inputSpinReelString.value !== '') {
                actionlineCode =
                  actionlineCode +
                  `spinStateConditionReelId: '${inputSpinReelString.value}',`;

                actionlineValue =
                  actionlineValue +
                  `"spinStateConditionReelId": "${inputSpinReelString.value}",`;
                varChecking.spinStateConditionReelId = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_FIRST_STRING_INPUT_ID:
            {
              const inputFirstString =
                propCell.firstElementChild as HTMLInputElement;
              if (inputFirstString.value !== '') {
                actionlineCode =
                  actionlineCode +
                  `firstStringCondition: '${inputFirstString.value}',`;

                actionlineValue =
                  actionlineValue +
                  `"firstStringCondition": "${inputFirstString.value}",`;
                varChecking.firstStringCondition = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_SOUND_NOT_PLAYING_SELECT_ID:
            {
              const selectSoundNotPlaying =
                propCell.firstElementChild as HTMLSelectElement;
              if (selectSoundNotPlaying.value !== '') {
                const soundNameCode = selectSoundNotPlaying.value;

                if (this.spritesList.includes(soundNameCode)) {
                  actionlineCode =
                    actionlineCode + `soundNotPlaying: "${soundNameCode}",`;
                  actionlineValue =
                    actionlineValue + `"soundNotPlaying": "${soundNameCode}",`;
                } else {
                  actionlineCode =
                    actionlineCode + `soundNotPlaying: ${soundNameCode},`;
                  this.listSoundsKeys.forEach((soundName, soundKey) => {
                    if (soundName === soundNameCode) {
                      actionlineValue =
                        actionlineValue + `"soundNotPlaying": "${soundKey}",`;
                    }
                  });
                }
                varChecking.soundNotPlaying = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_BIGWIN_INDEX_CONDITION_ID:
            {
              const inputBigWinIndex =
                propCell.firstElementChild as HTMLInputElement;
              if (inputBigWinIndex.value !== '') {
                actionlineCode =
                  actionlineCode + `bigWinIndex: ${inputBigWinIndex.value},`;

                actionlineValue =
                  actionlineValue + `"bigWinIndex": ${inputBigWinIndex.value},`;
                varChecking.bigWinIndex = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_SYM_LAND_REEL_TYPE_ID:
            {
              const inputSymLandReelType =
                propCell.firstElementChild as HTMLInputElement;
              if (inputSymLandReelType.value !== '') {
                actionlineCode = actionlineCode + 'symbolLandingCondition: {';
                actionlineValue =
                  actionlineValue + '"symbolLandingCondition": {';

                actionlineCode =
                  actionlineCode +
                  `reelType: ['${inputSymLandReelType.value.split(',').join("','")}'],`;

                actionlineValue =
                  actionlineValue +
                  `"reelType": ["${inputSymLandReelType.value.split(',').join('","')}"],`;
                varChecking.symbolLandingConditionReelType = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_SYM_LAND_REEL_INDEX_ID:
            {
              const inputSymLandReelIndex =
                propCell.firstElementChild as HTMLInputElement;
              if (inputSymLandReelIndex.value !== '') {
                actionlineCode =
                  actionlineCode +
                  `reelIndex: [${inputSymLandReelIndex.value.split(',').map(Number)}],`;

                actionlineValue =
                  actionlineValue +
                  `"reelIndex": [${inputSymLandReelIndex.value.split(',').map(Number)}],`;
                varChecking.symbolLandingConditionReelIndex = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_SYM_LAND_ID_ID:
            {
              const inputSymLandId =
                propCell.firstElementChild as HTMLInputElement;
              if (inputSymLandId.value !== '') {
                actionlineCode =
                  actionlineCode +
                  `symbolId: ['${inputSymLandId.value.split(',').join("','")}'],`;

                actionlineValue =
                  actionlineValue +
                  `"symbolId": ["${inputSymLandId.value.split(',').join('","')}"],`;
                varChecking.symbolLandingConditionId = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_SYM_LAND_IS_NEW_ID:
            {
              const inputSymLandIsNew =
                propCell.firstElementChild as HTMLInputElement;
              if (inputSymLandIsNew.value !== '') {
                actionlineCode =
                  actionlineCode +
                  `newSymbol: [${inputSymLandIsNew.value.split(',').map((b) => b === 'true')}],`;

                actionlineValue =
                  actionlineValue +
                  `"newSymbol": [${inputSymLandIsNew.value.split(',').map((b) => b === 'true')}],`;
                varChecking.symbolLandingConditionNewymbol = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_SYM_LAND_WTO_INDEX_ID:
            {
              const inputSymLandWTo =
                propCell.firstElementChild as HTMLInputElement;
              if (inputSymLandWTo.value !== '') {
                actionlineCode =
                  actionlineCode +
                  `wToIndex: [${inputSymLandWTo.value.split(',').map(Number)}],`;

                actionlineValue =
                  actionlineValue +
                  `"wToIndex": [${inputSymLandWTo.value.split(',').map(Number)}],`;

                actionlineCode = actionlineCode + '},';
                actionlineValue = actionlineValue + '},';

                varChecking.symbolLandingConditionWToIndex = true;
              }
            }
            break;

          case KumuAudioIds.ACTION_SYM_HAS_MOVED_ID:
            {
              const inputSymhHasMoved =
                propCell.firstElementChild as HTMLInputElement;
              if (inputSymhHasMoved.value !== '') {
                actionlineCode =
                  actionlineCode +
                  `hasMoved: [${inputSymhHasMoved.value.split(',').map((b) => b === 'true')}],`;

                actionlineValue =
                  actionlineValue +
                  `"hasMoved": [${inputSymhHasMoved.value.split(',').map((b) => b === 'true')}],`;
                varChecking.symbolLandingConditionHasMoved = true;
              }
            }
            break;

          case KumuAudioIds.ACTION_DELAY_NUMBER_ID:
            {
              const inputDelay = propCell.firstElementChild as HTMLInputElement;
              if (inputDelay.value !== '') {
                if (actionlineCode.includes('props:') === false) {
                  actionlineCode = actionlineCode + 'props: {';
                  actionlineValue = actionlineValue + '"props": {';
                }
                actionlineCode = actionlineCode + `delay: ${inputDelay.value},`;

                actionlineValue =
                  actionlineValue + `"delay": ${inputDelay.value},`;
                varChecking.delay = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_VOL_TO_NUMBER_ID:
            {
              const selectVolTo =
                propCell.firstElementChild as HTMLSelectElement;
              if (selectVolTo.value !== '') {
                if (actionlineCode.includes('props:') === false) {
                  actionlineCode = actionlineCode + 'props: {';
                  actionlineValue = actionlineValue + '"props": {';
                }
                actionlineCode =
                  actionlineCode +
                  `volumeTo: KumuAudioVolume.${selectVolTo.value},`;

                actionlineValue =
                  actionlineValue +
                  `"volumeTo": ${
                    KumuAudioVolume[
                      selectVolTo.value as keyof typeof KumuAudioVolume
                    ]
                  },`;
                varChecking.volumeTo = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_DURATION_NUMBER_ID:
            {
              const inputDuration =
                propCell.firstElementChild as HTMLInputElement;
              if (inputDuration.value !== '') {
                if (actionlineCode.includes('props:') === false) {
                  actionlineCode = actionlineCode + 'props: {';
                  actionlineValue = actionlineValue + '"props": {';
                }
                actionlineCode =
                  actionlineCode + `duration: ${inputDuration.value},`;

                actionlineValue =
                  actionlineValue + `"duration": ${inputDuration.value},`;
                varChecking.duration = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_VOL_FROM_NUMBER_ID:
            {
              const selectVolumeFrom =
                propCell.firstElementChild as HTMLSelectElement;
              if (selectVolumeFrom.value !== '') {
                if (actionlineCode.includes('props:') === false) {
                  actionlineCode = actionlineCode + 'props: {';
                  actionlineValue = actionlineValue + '"props": {';
                }
                actionlineCode =
                  actionlineCode +
                  `volumeFrom: KumuAudioVolume.${selectVolumeFrom.value},`;

                actionlineValue =
                  actionlineValue +
                  `"volumeFrom": ${
                    KumuAudioVolume[
                      selectVolumeFrom.value as keyof typeof KumuAudioVolume
                    ]
                  },`;
                varChecking.volumeFrom = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_OTHER_VOL_NUMBER_ID:
            {
              const inputOtherVolume =
                propCell.firstElementChild as HTMLSelectElement;
              if (inputOtherVolume.value !== '') {
                if (actionlineCode.includes('props:') === false) {
                  actionlineCode = actionlineCode + 'props: {';
                  actionlineValue = actionlineValue + '"props": {';
                }
                actionlineCode =
                  actionlineCode +
                  `fadeOtherVolume: KumuAudioVolume.${inputOtherVolume.value},`;

                actionlineValue =
                  actionlineValue +
                  `"fadeOtherVolume": ${
                    KumuAudioVolume[
                      inputOtherVolume.value as keyof typeof KumuAudioVolume
                    ]
                  },`;
                varChecking.fadeOtherVolume = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_OTHER_DURATION_NUMBER_ID:
            {
              const inputOtherDuration =
                propCell.firstElementChild as HTMLInputElement;
              if (inputOtherDuration.value !== '') {
                if (actionlineCode.includes('props:') === false) {
                  actionlineCode = actionlineCode + 'props: {';
                  actionlineValue = actionlineValue + '"props": {';
                }
                actionlineCode =
                  actionlineCode +
                  `fadeOtherDuration: ${inputOtherDuration.value},`;

                actionlineValue =
                  actionlineValue +
                  `"fadeOtherDuration": ${inputOtherDuration.value},`;
                varChecking.fadeOtherDuration = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_RATE_NUMBER_ID:
            {
              const inputDuration =
                propCell.firstElementChild as HTMLInputElement;
              if (inputDuration.value !== '') {
                if (actionlineCode.includes('props:') === false) {
                  actionlineCode = actionlineCode + 'props: {';
                  actionlineValue = actionlineValue + '"props": {';
                }
                actionlineCode =
                  actionlineCode + `rate: ${inputDuration.value},`;

                actionlineValue =
                  actionlineValue + `"rate": ${inputDuration.value},`;
                varChecking.rate = true;
              }
            }
            break;
          case KumuAudioIds.ACTION_LOOPS_NUMBER_ID:
            {
              const inputDuration =
                propCell.firstElementChild as HTMLInputElement;
              if (inputDuration.value !== '') {
                if (actionlineCode.includes('props:') === false) {
                  actionlineCode = actionlineCode + 'props: {';
                  actionlineValue = actionlineValue + '"props": {';
                }
                actionlineCode =
                  actionlineCode + `loops: ${inputDuration.value},`;

                actionlineValue =
                  actionlineValue + `"loops": ${inputDuration.value},`;
                varChecking.loops = true;
              }
            }
            break;
          default:
            Log.w(
              '[AudioDebugContent.extractActionsArrayFromLine] Not data cell with this ID'
            );
        }
      }
      if (actionName !== '') {
        const propsRequired = kumuAudioPropsRequired.get(actionName);
        const requiredKeys = Object.keys(propsRequired);
        const presentKeys = Object.keys(varChecking);
        const foundAllVar = requiredKeys.every((r) => presentKeys.includes(r));
        if (foundAllVar === false) {
          (actionLines[i] as HTMLTableRowElement).style.background = 'red';
          this.checksAudioAllOK = false;
        } else {
          (actionLines[i] as HTMLTableRowElement).style.background = 'green';
        }
      } else {
        if (actionNotFound === true) {
          (actionLines[i] as HTMLTableRowElement).style.background = 'red';
          this.checksAudioAllOK = false;
        }
      }

      if (actionlineCode.includes('props:') === true) {
        actionlineCode = actionlineCode + '}';
        actionlineValue = actionlineValue + '}';
      }
      actionlineCode = actionlineCode + `}`;
      actionlineValue = actionlineValue + `}`;
      if (actionlineCode !== '{}') {
        arrActionsCode.push(actionlineCode);
        arrActionsValue.push(actionlineValue);
      }
    }
    return {
      code: arrActionsCode,
      value: arrActionsValue,
    };
  }
}
