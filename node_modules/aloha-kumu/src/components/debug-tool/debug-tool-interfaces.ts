import { CtSpin } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin';
import { IKumuMenuChangeContentProps } from '@kumu/components/html/menu/html-menu-interfaces';
import { IKumuOverlayProps } from '@kumu/components/html/overlay/html-overlay-interfaces';
import { KumuStates } from '@kumu/core-enums';
import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { DeepPartial } from '@kumu/global/types/deep-partial';
import { KumuStateExpectedTypes } from './debug-tool-enums';

/**
 * Properties for the debug tools container
 */
export interface IKumuDebugProps {
  showOverlayProps: DeepPartial<IKumuOverlayProps>;
  hideOverlayProps: DeepPartial<IKumuOverlayProps>;
  changeContentProps: IKumuMenuChangeContentProps;
  cheatToolProps: IKumuCheatToolProps;
}

/**
 * Data for each content inside the debug tool
 */
export interface IKumuDebugContentMap {
  class: HTMLDivElement;
  content: HTMLDivElement;
  tab: HTMLLIElement;
}

/**
 * Properties for the cheat tool
 */
export interface IKumuCheatToolProps {
  indexExtraBelt: number;
  indexColumnNoUiReelSet: number;
  indexColumnUiBelt: number;
  indexCheckboxes: number;
  historyLimit: number;
  recordedSpins: Iterable<readonly [string, string]>;
  initExtraSymbol: boolean;
  reelGap: number;
  symbolRemovable: string[];
  grid: string[][];
}

/**
 * Toolbox to handle Spins in fonction of their type
 */
export interface ICtHandlerToolBox {
  containerName: string;
  buttonName?: string;
  container?: HTMLDivElement;
  listSpins?: CtSpin[];
  createButton?: HTMLButtonElement;
}

/**
 * Format to send CallRecord key data to server
 */
export interface ICtCallRecordData {
  actionType: string;
  dataSet: string;
  setIndex: string;
}

/**
 * Format to send SPIN data to server
 */
export interface ICtCallRecord {
  keyData: ICtCallRecordData;
  result: number;
}

/**
 * Format to send SPIN to server
 */
export interface ICtSpinRequest {
  scenarioName: string;
  callRecords: ICtCallRecord[];
}

/**
 * Format to scenario data response
 */
export interface ICtSpinResponse {
  scenarioName: string;
  callRecords: ICtCallRecord[];
  sequenceId: string;
  tags: string[];
  wagerType: string;
}

export interface IDebugAudioExtracts {
  code: string[];
  value: string[];
}

export interface IDebugStateBreakpoint {
  onEnter: boolean;
  onEnterSvg: HTMLDivElement;
  onExit: boolean;
  onExitSvg: HTMLDivElement;
}

export type TVarInitTesting = (() => void | number | string) | number | string;
export type TVarTesting =
  | HtmlDualDiv
  | number
  | string
  | (() => number | string);

export interface IDebugScenarioTests {
  stateName: KumuStates;
  entering: boolean;
  expectedResults: IDebugScenarioExpectedResult[];
}

export interface IDebugScenarioExpectedResult {
  name: string;
  var: TVarTesting;
  expectedType: KumuStateExpectedTypes;
  expected: string;
}

export interface arrayTestingFunctions {
  [key: string]: (variables: Map<string, TVarTesting>) => IDebugScenarioTests[];
}
