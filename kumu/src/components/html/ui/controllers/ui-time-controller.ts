import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';

/**
 * Text that display the time
 */
export class UITimeController extends HtmlDualDiv {
  constructor(ui: HTMLDivElement, id: string) {
    super(ui, id);
  }

  /**
   * Update the time texts on ticker
   */
  public updateTime(): void {
    const date = new Date();
    const time = `${('0' + date.getHours()).slice(-2)}:${('0' + date.getMinutes()).slice(-2)}`;
    this.changeDivText(time);
  }
}
