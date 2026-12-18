import { CtSpin } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin';
import { CtSpinReel } from '@kumu/components/debug-tool/content/cheat-tool/cheat-tool-spin-reel';
import { CtSpinType } from '@kumu/components/debug-tool/debug-tool-enums';

/**
 * Spin stored and restored in the local memory of the browser
 */
export class CtSpinRecord extends CtSpin {
  protected inputTitle: HTMLInputElement;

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
    this.spinType = CtSpinType.RECORD;
    this.spinTitle = this.getFormatedSpinTitle(spinTitle);
  }

  protected addButtons(): void {
    this.addCloseButton();
    this.addSpinButton();
    this.addUpdateButton();
    this.addExportButton();

    this.inputTitle = document.createElement('input');
    this.inputTitle.value =
      this.spinTitle ??
      this.getFormatedSpinTitle('' + this.spinContainer.children.length);
    this.spinTitle = this.getFormatedSpinTitle(this.inputTitle.value);
    this.inputTitle.className =
      'w-[80%] h-[1.5rem] absolute left-[10%] -bottom-4 text-black text-center';

    this.parentDiv.appendChild(this.inputTitle);

    this.inputTitle.addEventListener('change', () => {
      this.debugToolService.removeRecordedSpin(this.spinTitle);
      this.spinTitle = this.getFormatedSpinTitle(this.inputTitle.value);
      this.debugToolService.recordSpin(this.spinTitle, this.spinInString);
    });
  }

  public createSpinImage(imageSrc: string, spinContainer: HTMLDivElement) {
    super.createSpinImage(imageSrc, spinContainer);
    this.spinInString = this.toString();
    this.debugToolService.recordSpin(this.spinTitle, this.spinInString);
  }

  public setImage(newSrc: string) {
    super.setImage(newSrc);
    this.spinInString = this.toString();
    this.debugToolService.recordSpin(this.spinTitle, this.spinInString);
  }

  public destroy() {
    super.destroy();
    this.debugToolService.removeRecordedSpin(this.spinTitle);
  }
}
