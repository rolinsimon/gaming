import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';
import { KumuSpinType } from '@kumu/services/comms/data/kumu-wager-response';
import { ChompActionEventType } from './chomp-hs-casino-wager-response-parser';

export const hsParseChomMultiplierLadder = (
  actions: HacksawCasino.Wager.Action[],
  lastSpin: KumuSpinType,
): void => {
  const previousGM = lastSpin.features?.globalMultiplier ?? {
    previous: undefined,
    delta: 0,
    current: 1,
  };
  actions.forEach((action: HacksawCasino.Wager.Action) => {
    if (action.at !== ChompActionEventType.MULTIPLIER_STEP) {
      return;
    }
    const oldM = parseInt(action.data.oldM);
    const newM = parseInt(action.data.newM as string);

    const previous =
      previousGM.previous !== undefined
        ? Math.min(oldM, previousGM.previous)
        : oldM;
    const current = Math.max(newM, previousGM.current);

    lastSpin.features.globalMultiplier = {
      previous: previous,
      delta: current - previous,
      current: current,
    };
  });
};
