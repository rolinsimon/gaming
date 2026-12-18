import { KumuWagerResponse } from '../../data/kumu-wager-response';

export enum KumuAction {
  init = 'init',
  wager = 'wager',
  buy = 'buy',
  gamble = 'gamble',
  finish = 'finish',
  initScenario = 'scenarios',
  wagerScenario = 'wagerScenarios',
  saveScenario = 'saveScenarios',
  validateScenario = 'validateScenario',
  deleteScenario = 'deleteScenario',
  renameScenario = 'renameScenario',
  saveLastSpin = 'saveLastSpin',
}

export type KumuActionData = {
  action: KumuAction;
  name?: string;
  id?: string;
  /** Live collect vs gamble pick. Milestone A reads `KumuGambleData` instead. */
  wager?: KumuWagerResponse;
  choice?: 'collect' | 'gamble';
};
