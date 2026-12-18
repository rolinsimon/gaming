import { IKumuDebugProps } from '@kumu/components/debug-tool/debug-tool-interfaces';

/**
 * Defaut value for debugTool
 */
export const defaultDebugProps: IKumuDebugProps = {
  showOverlayProps: {
    opacity: 0.5,
    duration: 0.5,
  },
  hideOverlayProps: {
    duration: 0.5,
  },
  changeContentProps: {
    duration: 1,
  },
  cheatToolProps: {
    indexExtraBelt: 5,
    indexColumnNoUiReelSet: 5,
    indexColumnUiBelt: 0,
    historyLimit: 2,
    indexCheckboxes: 0,
    grid: [
      //type : reelSetindex _ reelIndex _ symbolIndex
      ['X', 'S:1_0_0', 'S:2_1_0', 'S:3_2_0', 'S:4_3_0'],
      ['B:0_0_5', 'B:0_0_4', 'B:0_0_3', 'B:0_0_2', 'B:0_0_1', 'B:0_0_0'],
      ['B:0_0_6', 'S:1_0_1', 'S:2_1_1', 'S:3_2_1', 'S:4_3_1'],
      ['B:0_0_7', 'S:1_0_2', 'S:2_1_2', 'S:3_2_2', 'S:4_3_2'],
      ['B:0_0_8', 'S:1_0_3', 'S:2_1_3', 'S:3_2_3', 'S:4_3_3'],
    ],
    recordedSpins: [
      // [
      //   'no win',
      //   '0|0|0;441;BoosterBeltBaseReel;0;5;|1;166;SeaBaseReels;0;1;|2;190;SeaBaseReels;1;2;|3;185;SeaBaseReels;2;3;|4;119;SeaBaseReels;3;4;',
      // ],
      // [
      //   'no win + FS',
      //   '0|0|0;441;BoosterBeltBaseReel;0;5;|1;364;SeaBaseReels;0;1;|2;249;SeaBaseReels;1;2;|3;185;SeaBaseReels;2;3;|4;255;SeaBaseReels;3;4;',
      // ],
    ],
    initExtraSymbol: false,
    reelGap: 0,
    symbolRemovable: ['J', 'Q', 'K', 'A'],
  },
};

/**
 * Ids for the Debug container
 */
export enum KumuDebugIds {
  DEBUG_CONTAINER = 'debug-tool-id',
  CONTENT_CONTAINER = 'debug-content-container-id',
  TAB_CONTAINER = 'debug-tab-container-id',
  TAB_BTN_PREFIX = 'tab-btn-',
  TAB_BTN_DATA = 'aria-data-tab',
  HACKSAW_UI = 'UiWrapper',
  SHORTCUT_BUTTON = 'shorcut-button',
}

/**
 * Ids for the Debug different Content
 */
export enum KumuDebugContentIds {
  KMS = 'debug-kms-id',
  FORCE = 'debug-force-id',
  CHEAT_TOOL = 'debug-cheat-tool-id',
  COMMS = 'debug-comms-id',
  ANIMS = 'debug-anims-id',
  STATES = 'debug-states-id',
  TESTING = 'debug-testing-id',
  AUDIO = 'debug-audio-id',
  INFO = 'debug-info-id',
  MATH = 'debug-math-id',
  LOCAL_STORAGE_LAST_TOOL_ID = 'local-storage-last-tool-id',
}

export enum KumuMathIds {
  MODE_TABS = 'math-mode-tabs-id',
  START = 'math-start-id',
  STOP = 'math-stop-id',
  TIMEOUT = 'math-timeout-id',
  POOL_TARGET = 'math-pool-target-id',
  CLEAR = 'math-clear-id',
  STATUS = 'math-status-id',
  READOUT = 'math-readout-id',
  CHART = 'math-chart-id',
  TRIGGERS = 'math-triggers-id',
  MANUALS = 'math-manuals-id',
}

/**
 * Ids for the Kumu Mocking System tool
 */
export enum KumuKmsIds {
  MOCK_LIST_CONTAINER = 'kms-mock-list-container-id',
  TAG_LIST_CONTAINER = 'kms-tag-list-container-id',
  SELECTED_MOCK_LABEL = 'kms-selected-mock-label-id',
  MOCK_ID_INPUT = 'kms-mock-id-input-id',
  MOCK_LABEL_INPUT = 'kms-mock-label-input-id',
  MOCK_TAGS_INPUT = 'kms-mock-tags-input-id',
  MOCK_EDITOR = 'kms-mock-editor-id',
  MOCK_NOTES = 'kms-mock-notes-id',
  STICKY_SELECTION = 'kms-sticky-selection-id',
  CLEAR_SELECTION = 'kms-clear-selection-id',
  SAVE_LOCAL_MOCK = 'kms-save-local-mock-id',
  CREATE_FROM_LAST_RECORD = 'kms-create-from-last-record-id',
  COPY_EXPORT = 'kms-copy-export-id',
  VALIDATION_MESSAGE = 'kms-validation-message-id',
  MOCK_BUTTON_PREFIX = 'kms-mock-btn-',
  TAG_BUTTON_PREFIX = 'kms-tag-btn-',
  MOCK_BUTTON_DATA = 'aria-data-kms-mock',
  TAG_BUTTON_DATA = 'aria-data-kms-tag',
}

/**
 * Ids for the force tool
 */
export enum KumuForceIds {
  FILTER_DIV_PREFIX = 'force-div-',
  FILTER_TAGS_DIV_PREFIX = 'force-tags-div-',
  FORCE_BTN_PREFIX = 'force-btn-',
  FORCE_BTN_DATA = 'aria-data-preset',
  FILTER_BTN_DATA = 'aria-data-filter',
  FILTER_CONTAINER = 'filter-container-id',
  FILTER_TAGS_CONTAINER = 'filter-tags-container-id',
  FORCE_CONTAINER = 'force-container-id',
  DATA_CONTAINER = 'data-container-id',
  SHORTCUT_BTN_FORCE = 'shortcut-force-btn-id',
  FORCE_SCENARIO_TEXT = 'scenario-force-text-id',
  MANAGE_SCENARIO_CONTAINER = 'manage-scenario-container-id',
  MANAGE_SCENARIO_INPUT = 'manage-scenario-input-id',
  RENAME_SCENARIO_BUTTON = 'rename-scenario-button-id',
  DELETE_SCENARIO_BUTTON = 'delete-scenario-button-id',
  REMEMBER_SCENARIO = 'remember-scenario-id',
  CUSTOM_SCENARIO_INPUT = 'custom-scenario-input-id',
  CUSTOM_SCENARIO_BUTTON = 'custom-scenario-button-id',
  CUSTOM_KMS_SCENARIO_BUTTON = 'custom-kmsscenario-button-id',
}

/**
 * Ids for the info tool
 */
export enum KumuInfoIds {
  GAME_ID_CONTAINER = 'info-game-id-container',
  GAME_NAME_CONTAINER = 'info-game-name-container',
  // Device/Animation Profile IDs
  DEVICE_TIER = 'info-device-tier',
  DEVICE_RENDER_SCALE = 'info-device-render-scale',
  DEVICE_SHADOW_MAP = 'info-device-shadow-map',
  DEVICE_TARGET_FPS = 'info-device-target-fps',
  DEVICE_TEXTURE_SCALE = 'info-device-texture-scale',
  // Graphics caps
  GRAPHICS_WEBGL = 'info-graphics-webgl',
  GRAPHICS_MAX_TEXTURE_SIZE = 'info-graphics-max-texture-size',
  GRAPHICS_MAX_TEXTURE_UNITS = 'info-graphics-max-texture-units',
  GRAPHICS_HIGHP_FRAGMENT = 'info-graphics-highp-fragment',
  GRAPHICS_HIGHP_VERTEX = 'info-graphics-highp-vertex',
  GRAPHICS_ANISOTROPY = 'info-graphics-anisotropy',
  // Device hints
  HINTS_DEVICE_MEMORY = 'info-hints-device-memory',
  HINTS_HARDWARE_CONCURRENCY = 'info-hints-hardware-concurrency',
  HINTS_DEVICE_PIXEL_RATIO = 'info-hints-device-pixel-ratio',
  HINTS_REDUCED_MOTION = 'info-hints-reduced-motion',
  HINTS_IS_TOUCH = 'info-hints-is-touch',
  HINTS_IS_MOBILE = 'info-hints-is-mobile',
  // Benchmark results
  BENCHMARK_SCORE = 'info-benchmark-score',
  BENCHMARK_CPU_MS = 'info-benchmark-cpu-ms',
  BENCHMARK_GPU_MS = 'info-benchmark-gpu-ms',
  BENCHMARK_TIER = 'info-benchmark-tier',
  BENCHMARK_REASONS = 'info-benchmark-reasons',
}
/**
 * Types of spin for the Handler
 */
export enum CtSpinType {
  SPIN = 'spins',
  RECORD = 'records',
  GAME = 'games',
  HISTORY = 'history',
}

/**
 * Types of reels send by server
 */
export const enum ctReelType {
  STANDARD = 'SeaBaseReels',
  BELT = 'BoosterBeltBaseReel',
  FSBASE = 'SeaFreespinReels',
  FSBELT = 'BoosterBeltFreespinReel',
}

/**
 * Types of reels if FS
 */
export const ctReelTypeFromMode: Map<string, Map<string, string>> = new Map([
  [
    '0',
    new Map([
      [ctReelType.STANDARD, ctReelType.STANDARD],
      [ctReelType.BELT, ctReelType.BELT],
    ]),
  ],
  [
    '1',
    new Map([
      [ctReelType.STANDARD, ctReelType.FSBASE],
      [ctReelType.BELT, ctReelType.FSBELT],
    ]),
  ],
]);

/**
 * Names for SGVs used by cheattool
 */
export const enum ctSvgNames {
  close = 'btn-close',
  plus = 'btn-plus',
  export = 'btn-export',
  arrow_left = 'btn-arrow-left',
  arrow_right = 'btn-arrow-right',
  update = 'btn-update',
  spin = 'btn-spin',
}

/**
 * Ids for the main part of the cheat tool
 */
export const enum KumuCheatToolIds {
  SYMBOL_SELECTION_CONTAINER = 'cheatTool-selection-symbol-id',
  SYMBOL_REELS_CONTAINER = 'cheatTool-reels-symbol-id',
  SYMBOL_EXTRA_REELS_CONTAINER = 'ct-extra-reels-symbol-id',
  SPIN_HANDLER_CONTAINER = 'ct-spin-handler-id',
  ALL_REELS_CONTAINER = 'ct-all-reels-id',
  SYMBOL_SELECTION_PREFIX = 'ct-selec-symbol-',
  SYMBOL_REELS_PREFIX = 'ct-reels-symbol-',
  SYMBOL_EMPTY_PREFIX = 'ct-empty-symbol-',
  SYMBOL_REMOVAL_PREFIX = 'ct-removal-symbol-',
  SYMBOL_EXTRA_REELS_PREFIX = 'ct-extra-reels-symbol-',
  SYMBOL_COLUMN_PREFIX = 'ct-column-symbol-',
  SYMBOL_UI_REEL_PREFIX = 'ct-ui-reel-symbol-',
  SYMBOL_EXTRA_COLUMN_PREFIX = 'ct-extra-column-symbol-',
  ADD_SYMBOL_COLUMN_PREFIX = 'ct-column-futur-symbol-',
  RESEARCH_ANY_SYMBOL_ID = '?',
  RESET_CHEAT_TOOL_SPIN = 'ct-reset-cheat-tool-spins',
  SHORTCUT_BTN_CT = 'ct-shortcut-button',
  STOP_BTN_CT = 'ct-stop-button',
  SAVE_BTN_CT = 'ct-save-button',
  UI_SCENARIO_TEXT_CT = 'ct-ui-scenario-name-text',
}

/**
 * Ids for the interface allowing actions wiht reelset
 */
export const enum CtSpinHandlerIds {
  SPIN_CONTAINER = 'ct-spins-container-id',
  CREATE_SPIN_BUTTON = 'ct-create-spin-btn-id',
  RECORD_CONTAINER = 'ct-records-container-id',
  CREATE_RECORD_BUTTON = 'ct-create-record-btn-id',
  GAME_CONTAINER = 'ct-game-container-id',
  HISTORY_CONTAINER = 'ct-history-container-id',
  MESSAGE_ERROR = 'ct-message-error-id',
  STRING_INPUT = 'ct-string-input-id',
  STRING_ERASE = 'ct-string-erase-id',
  STRING_IMPORT = 'ct-string-import-id',
  SPINS_ERASE = 'ct-spins-erase-id',
  SCENARIO_SELECTION = 'ct-scenario-selection-id',
  SCENARIO_LIST = 'ct-scenario-list-id',
  ADD_SCENARIO = 'ct-add-scenario-id',
  SPIN_SCENARIO = 'ct-spin-scenario-id',
  RECORD_SCENARIO = 'ct-record-scenario-id',
  ERASE_SCENARIO = 'ct-erase-scenario-id',
  EXPORT_SCENARIO = 'ct-export-scenario-id',
}

/**
 * Ids Ui for ReelSet
 */
export const enum CtUiReelSetIds {
  reelSetUi = 'reel-set-ui-',
  arrowUp = 'reel-set-arrow-up-',
  random = 'reel-set-random-',
  input = 'reel-set-input-',
  arrowDown = 'reel-set-arrow-own-',
  searchDiv = 'reel-set-search-',
  searchSelect = 'reel-set-select-search-',
  searchValid = 'reel-set-search-valid-',
}

/**
 * Ids from Comms tool
 */
export enum KumuCommsIds {
  ACTION_FIELDSET = 'debug-action-fieldset',
  ACTION_BTN_PREFIX = 'action-btn-',
  RECORDS_CONTAINER = 'comms-records',
  RESPONSE_CONTAINER_PARSED = 'response-details-parsed',
  RESPONSE_CONTAINER_RAW = 'response-details-raw',
  COPY_CT_STRING_BTN = 'copy_ct_string_btn_id',
}

/**
 * Ids from Audio tool
 */
export enum KumuAudioIds {
  TABLE_ID = 'debug-audio-table',
  VALIDATE_AUDIO_CONFIG_ID = 'validate-audio-config-table',
  RESET_AUDIO_CONFIG_ID = 'reset-audio-config-table',
  REFRESH_FOR_AUDIO_FILE = 'refresh-for-audio-file',
  BROWSE_AUDIO_FILE_INPUT = 'browse-audio-files-input',
  USE_CUSTOM_AUDIO_FILE_CHECKBOX = 'use-custom-audio-file-checkbox',
  PLAY_SOUND_BTN = 'play-test-sound-btn-',
  STOP_SOUND_BTN = 'stop-test-sound-btn-',
  ACTIONS_TABLE_ID = 'debug-audio-actions-table',
  ACTION_LINE_ID = 'debug-audio-action-line-id-',
  EVENTS_TABLE_ID = 'debug-audio-events-table',
  ACTION_NAME_SELECT_ID = 'select-audio-action-id-',
  ACTION_EVENT_NAME_SELECT_ID = 'select-audio-action-event-id-',
  ACTION_AUDIO_SINGLETON_CHECK_ID = 'check-audio-singleton-id-',
  ACTION_STATE_EVENT_SELECT_ID = 'select-audio-state-event-id-',
  ACTION_SPIN_EVENT_SELECT_ID = 'select-audio-spin-event-id-',
  ACTION_SPIN_REEL_ID = 'input-spin-reel-id-',
  ACTION_FIRST_STRING_INPUT_ID = 'input_first_string-audio-id-',
  ACTION_SOUND_NOT_PLAYING_SELECT_ID = 'select-audio-not-playing-id-',
  ACTION_BIGWIN_INDEX_CONDITION_ID = 'number-audio-bigwin-index-condition-id-',
  ACTION_DELAY_NUMBER_ID = 'number-audio-delay-id-',
  ACTION_VOL_TO_NUMBER_ID = 'number-audio-vol-to-id-',
  ACTION_DURATION_NUMBER_ID = 'number-audio-duration-id-',
  ACTION_VOL_FROM_NUMBER_ID = 'number-audio-vol-from-id-',
  ACTION_OTHER_VOL_NUMBER_ID = 'number-audio-other-vol-id-',
  ACTION_OTHER_DURATION_NUMBER_ID = 'number-audio-other-duration-id-',
  ACTION_RATE_NUMBER_ID = 'number-rate-id-',
  ACTION_LOOPS_NUMBER_ID = 'number-loops-id-',

  ACTION_SYM_LAND_REEL_TYPE_ID = 'input-sym-land-reel-type-id-',
  ACTION_SYM_LAND_REEL_INDEX_ID = 'input-sym-land-reel-index-id-',
  ACTION_SYM_LAND_ID_ID = 'input-sym-land-id-id-',
  ACTION_SYM_LAND_IS_NEW_ID = 'input-sym-land-is-new-id-',
  ACTION_SYM_LAND_WTO_INDEX_ID = 'input-sym-land-wto-index-id-',
  ACTION_SYM_HAS_MOVED_ID = 'input-sym-has-moved-id-',

  ARIA_DATA_AUDIO_CELL_ID = 'aria-data-audio-cell-id',
  DATA_CELL_SOUND_NAME_ID = 'data-audio-cell-soundname',
  DATA_CELL_ACTIONS_ID = 'data-audio-cell-actions',
  ACTION_DELETE_BTN = 'button-delete-id-',
  USING_CUSTOM_AUDIO_FILE = 'using_custom_audio_file',
  DEFAULT_AUDIO_FILE_STRING = 'Default File',
}

export enum KumuAudioTitles {
  ACTION_NAME = 'Action',
  ACTION_EVENT_NAME = 'Event',
  ACTION_AUDIO_SINGLETON = 'Singleton',
  ACTION_STATE_EVENT = 'State Condition',
  ACTION_SPIN_EVENT = 'Spin State',
  ACTION_SPIN_REEL_ID = 'ReelID spin State',
  ACTION_FIRST_STRING = '1st String',
  ACTION_SOUND_NOT_PLAYING = 'Sound Not Playing',
  ACTION_BIGWIN_INDEX = 'BigWin Index',
  ACTION_DELAY = 'Delay',
  ACTION_VOL_TO = 'Vol. To',
  ACTION_DURATION = 'Duration',
  ACTION_VOL_FROM = 'Vol. From',
  ACTION_OTHER_VOL = 'Fade Other Vol',
  ACTION_OTHER_DURATION = 'Fade Other Duration',
  ACTION_RATE = 'Rate',
  ACTION_LOOPS = 'Loops (-1=infinity)',
  ACTION_SYM_LAND_REEL_TYPE = 'Symbol Land Reel Type',
  ACTION_SYM_LAND_REEL_INDEX = 'Symbol Land Reel Index',
  ACTION_SYM_LAND_ID = 'Symbol Land ID',
  ACTION_SYM_IS_NEW = 'Symbol Land is new',
  ACTION_SYM_WTO_INDEX = 'Symbol Land wTo Index',
  ACTION_SYM_HAS_MOVED = 'Symbol has moved',
  ACTION_DELETE = 'Delete',
}

/**
 * Ids from State tool
 */
export enum KumuStateIds {
  DISPLAY = 'state-display-container',
  DISPLAY_LINE = 'state-display-line-container',
  DISPLAY_BREAKPOINTS = 'state-display-breakpoint-container',
  DIV_PREFIX_ID = 'state-div-',
  DATA_POINT_X = 'data-point-x',
  DATA_POINT_Y = 'data-point-y',
  LINE_TYPE = 'data-line-type',
  CHECKBOX_ON_COMPLETE = 'checkbox-on-complete-id',
  CHECKBOX_ON_ALTERNATE = 'checkbox-on-alternate-id',
  CHECKBOX_ON_SKIP = 'checkbox-on-skip-id',
  CHECKBOX_ON_ERROR = 'checkbox-on-error-id',
  TEST_BUTTON_CONTAINER = 'test-button-container-id',
  TEST_BUTTON_SPIN = 'test-button-spin-id',
  SELECTED_STATE = 'state-selected-name',
  CHECKBOX_ENTER_BREAKPOINT = 'state-checkbox-enter-breakpoint',
  CHECKBOX_EXIT_BREAKPOINT = 'state-checkbox-exit-breakpoint',
  ENTER_BREAKPOINT_SUFFIX = '-enter-breakpoint',
  EXIT_BREAKPOINT_SUFFIX = '-exit-breakpoint',
  STORAGE_BREAKPOINTS = 'state-breakpoints',
}

export enum KumuStateValues {
  DISPLAY_WIDTH = 1280,
  DISPLAY_HEIGHT = 800,
  STATE_DIV_WIDTH = 200,
  STATE_DIV_HEIGHT = 50,
  STATE_DIV_SPACE = 10,
  RADIUS = 350,
  OPACITY_FULL = '100%',
  OPACITY_NONE = '0%',
  OPACITY_HIDDEN_STATES = '30%',
  OPACITY_HIDDEN_LINES = '20%',
  OPACITY_LINKED = '60%',
  CLASS_LINE_ON_START = 'stroke:white;stroke-width:1;stroke-dasharray:20 4',
  CLASS_LINE_ON_COMPLETE = 'stroke:green;stroke-width:3',
  CLASS_LINE_ON_ALTERNATE = 'stroke:orange;stroke-width:2;stroke-dasharray:5 10',
  CLASS_LINE_ON_SKIP = 'stroke:deeppink;stroke-width:2;stroke-dasharray:5 10',
  CLASS_LINE_ON_ERROR = 'stroke:red;stroke-width:1;stroke-dasharray:4 15',
  DELAY_ENTERING_STATE = 0.5,
  SEPARATOR_STORAGE_STATE = '|',
  SEPARATOR_STORAGE_BREAKPOINT = ';',
  DEFAULT_COLOR_BREAKPOINT = 'red',
  HIGHLIGHT_COLOR_BREAKPOINT = 'yellow',
}
/**
 * Ids from State tool
 */
export enum KumuTestingIds {
  SCENARIO_LIST_CONTAINER = 'scenario-list-container-id',
  SCENARIO_RESULTS_CONTAINER = 'testing-result-container-id',
  SCENARIO_NAME_PREFIX = 'scenario-testing-name_',
  SCENARIO_SPIN_PREFIX = 'scenario-testing-spin_',
  SCENARIO_SPIN_SELECTION_PREFIX = 'scenario-testing-selected_',
  SCENARIO_SPIN_ALL_TESTS = 'scenario-testing-spin-all-tests',
  SCENARIO_SPIN_SELECTED_TESTS = 'scenario-testing-spin-selected-tests',
  RESULT_DIV_PREFIX = 'scenario-testing-result-div_',
  RESULT_DISPLAY_PREFIX = 'scenario-testing-result-display_',
  RESULT_LINE_CONTAINER = 'scenario-testing-line-container-id',
  RESULT_LINE_EXPECTED = 'scenario-testing-line-expected-id',
  RESULT_LINE_ACTUAL = 'scenario-testing-line-actual-id',
  SYMBOL_SEPARATOR = '-',
  MULTIPLIER_SEPARATOR = '/',
}

export enum KumuStateExpectedTypes {
  CALCULATION = 'calculation',
  NUMBER = 'number',
  STRING = 'string',
}
// export enum KumuStateTesting {
//   OPERATION_MINUS=
// }

/** Ids for Info tool */
export enum KumuInfoIds {}
/** Ids for State tool */
export enum KumuStatesIds {}

export const suffixImg = '_img';
export const suffixSvg = '_svg';

/** HTML Attribute name for title */
export const ATT_HTML_TITLE = 'html-container-title';

/** HTML Attribute name for the original style.display */
export const ATT_ORIGIN_DISPLAY = 'origin-display';

/** HTML attribute marking development/staging overlays to hide on `h` */
export const DEV_OVERLAY_ATTR = 'data-dev-overlay';

/** Body class toggled to hide all `[data-dev-overlay]` chrome */
export const DEV_OVERLAYS_HIDDEN_CLASS = 'dev-overlays-hidden';

/** HTML attribute name for the height of the container of the given content*/
export const ATT_MENU_HEIGHT = 'menu-container-height';
export const ATT_MENU_HEIGHT_LANDSCAPE = 'menu-container-height-landscape';

/** HTML attribute name for the width of the container  of the given content*/
export const ATT_MENU_WIDTH = 'menu-container-witdh';
export const ATT_MENU_WIDTH_LANDSCAPE = 'menu-container-witdh-landscape';

/** HTML ID for the closing button of the menu*/
export const MENU_CLOSE_BUTTON = 'id-close-Button';
