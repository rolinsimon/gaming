import { CtSpin } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin';
import { CtSpinReel } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-reel';
import { CtSpinType } from '@kumu/components/debug-tool/debug-tool-enums';

/**
 * Spin comming for the properties of the game
 */
export class CtSpinGame extends CtSpin {
  /** Title for spin */
  protected divTitle: HTMLDivElement;

  constructor(
    isFreespinReelset: boolean,
    isCascade: boolean,
    symbolRemovals: string[] = [],
    spinReels: Map<number, CtSpinReel> = null,
    spinInString: string = null,
    spinTitle: string = null
  ) {
    super(
      isFreespinReelset,
      isCascade,
      symbolRemovals,
      spinReels,
      spinInString
    );
    this.spinType = CtSpinType.GAME;
    this.spinTitle = this.getFormatedSpinTitle(spinTitle);
  }

  protected addButtons(): void {
    this.addSpinButton();
    this.addExportButton();

    this.divTitle = document.createElement('div');
    this.divTitle.innerHTML =
      this.spinTitle ??
      this.getFormatedSpinTitle('' + this.spinContainer.children.length);
    this.divTitle.className =
      'w-[80%] h-[1.5rem] absolute left-[10%] -bottom-4 bg-black text-white text-left whitespace-nowrap';

    this.parentDiv.appendChild(this.divTitle);
  }
}
