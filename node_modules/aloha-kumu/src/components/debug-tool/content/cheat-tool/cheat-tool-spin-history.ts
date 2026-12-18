import { CtSpin } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin';
import { CtSpinReel } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-reel';
import { CtSpinType } from '@kumu/components/debug-tool/debug-tool-enums';

/**
 * Spin comming for the history storedin local memory of the browser
 */
export class CtSpinHistory extends CtSpin {
  constructor(
    isFreespinReelset: boolean,
    isCascade: boolean,
    symbolRemovals: string[] = [],
    spinReels: Map<number, CtSpinReel> = null,
    spinInString: string = null
  ) {
    super(
      isFreespinReelset,
      isCascade,
      symbolRemovals,
      spinReels,
      spinInString
    );
    this.spinType = CtSpinType.HISTORY;
  }

  protected addButtons(): void {
    this.addSpinButton();
    this.addExportButton();
  }
}
