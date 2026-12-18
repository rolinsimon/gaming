import { ChompActionEventType } from '@game/comms/parser/hacksaw/chomp-hs-casino-wager-response-parser';
import { ChompSymbolIdMap } from '@game/setup/hacksaw/chomp-hs-symbol-map';
import { HsForceDebugContent } from '@hacksaw/components/debug-tool/hs-force-debug-content';
import { HacksawCasino } from '@hacksaw/schema/hs-casino-schema';

import Action = HacksawCasino.Wager.Action2;

/**
 * Select one of the senario given by the server for tests
 */
export class ChompHsForceDebugContent extends HsForceDebugContent {
  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string,
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
    this.hacksawCasinoSymbolMap = ChompSymbolIdMap;
  }

  protected generateDefaultActionTag(action: Action): string {
    const name = action.at;
    const data = action.data as any; // eslint-disable-line
    switch (name) {
      case ChompActionEventType.GOLDEN_APPLE_BOOSTER:
        return `${name}_${data.s}`;
      case ChompActionEventType.MULTIPLIER_STEP:
        return `${name}_${data.newLadderStep}}`;
      case 'boosterBelt':
        return `belt`;
      case ChompActionEventType.CHILLI_BOOSTER:
        return `${name}_${data.m}`;
      case ChompActionEventType.BLANK_BOOSTER:
        return `${name}`;
      case ChompActionEventType.BLACK_HOLE_BOOSTER:
        return `${name}`;
      case ChompActionEventType.COLLECT_SCATTERS:
        return `${name}_${data.v}}`;
      case ChompActionEventType.MAXWIN_WHEEL_BOOSTER:
        return `${name}_${data.v}`;
      case ChompActionEventType.LOW_REMOVE_BOOSTER:
        return `${name}_${this.hacksawCasinoSymbolMap[data.i]}}`;
      case ChompActionEventType.APPLY_MULTIPLIER:
        return `${name}_${data.m}}`;
    }

    return '';
  }
}
