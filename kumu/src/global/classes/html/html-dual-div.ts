import gsap from 'gsap';

import { IHTMLDualElement } from '@kumu/global/global-interfaces';
import { registry } from '@kumu/registry/registry';
import { EventsService } from '@kumu/services/events/events-service';
/**
 * Class managing two html texts portrait/landscape as one
 */
export class HtmlDualDiv implements IHTMLDualElement {
  /** Collection of the HTML div containing the text */
  protected divs: HTMLDivElement[];
  /** EventsService {@link EventsService}*/
  protected eventsService: EventsService;

  constructor(ui: HTMLDivElement, id: string) {
    this.divs = ui
      ? Array.prototype.slice.call(ui.getElementsByClassName(id))
      : [];
    this.eventsService = registry.getService(EventsService);
  }

  /**
   * Add actions events
   */
  protected addEventListeners(): void {}

  /**
   * Update both texts
   * @param newText - New text to display
   */
  public changeDivText(newText: string): void {
    for (let i = 0; i < this.divs.length; i++) {
      this.divs[i].innerText = newText;
    }
  }

  /**
   * Show both texts
   * @param duration - Duration of the animation
   * @param delay - Delay before starting  the animation
   */
  public show(duration: number = 0.7, delay: number = 0): void {
    for (let i = 0; i < this.divs.length; i++) {
      gsap.to(this.divs[i], {
        opacity: 1,
        duration,
        delay,
      });
    }
  }

  /**
   * Hide both texts
   * @param duration - Duration of the animation
   * @param delay - Delay before starting  the animation
   */
  public hide(duration: number = 0.7, delay: number = 0): void {
    for (let i = 0; i < this.divs.length; i++) {
      gsap.to(this.divs[i], {
        opacity: 0,
        duration,
        delay,
      });
    }
  }

  /**
   * Access one of the div
   * @param index - index of the div wanted
   * @returns The selected div
   */
  public getDiv(index: number): HTMLElement {
    return this.divs[index];
  }
}
