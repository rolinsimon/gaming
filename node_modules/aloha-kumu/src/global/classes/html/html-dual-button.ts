import gsap from 'gsap';

import { HtmlDualDiv } from '@kumu/global/classes/html/html-dual-div';
import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { IHTMLDualElement } from '@kumu/global/global-interfaces';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { AudioService } from '@kumu/services/audio/audio-service';
import { EventsService } from '@kumu/services/events/events-service';
import { AudioEvent,svgSheet } from '@kumu/services/services-enums';
import { StateService } from '@kumu/services/state/state-service';
import { Log } from '@kumu/utils';

/**
 * Class managing two buttons portrait/landscape as one
 */
export class HtmlDualButton implements IHTMLDualElement {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  /** State Service */
  protected stateService: StateService;
  /** Asset Service */
  protected assetService: AssetService;
  /** Audio Service */
  protected audioService: AudioService;
  /** Id of the dual button */
  protected id: string;
  /** Collection of the HTML buttons */
  protected buttons: HTMLButtonElement[];
  /** is button visible*/
  protected isVisible: boolean;

  constructor(ui: HTMLDivElement, id: string) {
    this.id = id;
    this.stateService = registry.getService(StateService);
    this.assetService = registry.getService(AssetService);
    this.audioService = registry.getService(AudioService);
    this.events = registry.getService(EventsService);
    this.isVisible = true;

    this.buttons = ui
      ? Array.prototype.slice.call(
          ui.getElementsByClassName(
            this.id
          ) as HTMLCollectionOf<HTMLButtonElement>
        )
      : [];

    this.addEventListeners();
  }

  /** Add Custom Event listeners to both buttons
   * @param callback - function to be called on click
   */
  public addCustomEventListeners(callback: () => void): void {
    for (let i = 0; i < this.buttons.length; i++) {
      this.buttons[i].addEventListener('click', callback);
    }
  }

  /** Add Event listeners to both buttons */
  protected addEventListeners(): void {
    for (let i = 0; i < this.buttons.length; i++) {
      addKumuClickListeners(this.buttons[i], () => this.onButtonPressHandler());
    }
  }

  /**
   * Action activated when pressing one button
   */
  protected onButtonPressHandler(): boolean {
    if (this.isVisible === false) {
      return false;
    }
    Log.d(`[HtmlDualButton:${this.id}] press`);
    this.events.router.emit(AudioEvent.onButtonPressed);
  }

  /**
   * Show this button
   * @param duration - duration of the animation
   * @param delay - delay before the annimation
   */
  public show(duration: number = 0.7, delay: number = 0): void {
    for (let i = 0; i < this.buttons.length; i++) {
      gsap.to(this.buttons[i], {
        opacity: 1,
        duration,
        delay,
        onComplete: () => {
          this.isVisible = true;
        },
      });
    }
  }

  /**
   * Hide this button
   * @param duration - duration of the animation
   * @param delay - delay before the annimation
   */
  public hide(duration: number = 0.7, delay: number = 0): void {
    for (let i = 0; i < this.buttons.length; i++) {
      gsap.to(this.buttons[i], {
        opacity: 0,
        duration,
        delay,
        onComplete: () => {
          this.isVisible = false;
        },
      });
    }
  }

  /**
   * Change the image of the button
   * @param svgName - Name of the new svg to display
   */
  public changeImage(svgName: string): void {
    const svg = this.assetService.svgFromSheet(svgSheet.kumuUi, svgName);
    for (let i = 0; i < this.buttons.length; i++) {
      const svgUse = this.buttons[i].firstElementChild
        .firstElementChild as SVGElement;
      if (svgUse !== null && svgUse !== undefined) {
        svgUse.setAttribute('xlink:href', svg);
      }
    }
  }

  /**
   * Access one of the div
   * @param index - index of the div wanted
   * @returns The selected div
   */
  public getDiv(index: number): HTMLButtonElement {
    return this.buttons[index];
  }

  /**
   * Add a Button or a Text around the button
   * @param newButton - element to add
   */
  public addButtonOrText(newButton: HtmlDualButton | HtmlDualDiv): void {
    for (let i = 0; i < this.buttons.length; i++) {
      (this.buttons[i].parentElement as HTMLDivElement).appendChild(
        newButton.getDiv(i)
      );
    }
  }
}
