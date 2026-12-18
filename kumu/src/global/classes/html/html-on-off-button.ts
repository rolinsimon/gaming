import { addKumuClickListeners } from '@kumu/global/functions/add-kumu-click-listener';
import { registry } from '@kumu/registry/registry';
import { AudioService } from '@kumu/services/audio/audio-service';
import { EventsService } from '@kumu/services/events/events-service';
import { AudioEvent } from '@kumu/services/services-enums';

/**
 * Classe to create and manage On/Off Button
 */
export class HtmlOnOFFButton {
  /** EventsService {@link EventsService}*/
  protected events: EventsService;
  /** Audio Service */
  protected audioService: AudioService;
  /** Html container of the image */
  protected button: HTMLButtonElement;
  /** SVG image display the position of the button */
  protected buttonImg: SVGImageElement;
  /** On / Off current position */
  protected currentPosition: boolean;

  constructor(
    id: string,
    protected onIcon: string,
    protected offIcon: string,
    initPosition: boolean,
    callback: () => void
  ) {
    this.button = document.getElementById(id) as HTMLButtonElement;
    this.buttonImg = this.button.getElementsByTagName(
      'use'
    )[0] as SVGImageElement;
    this.switchPosition(initPosition);
    this.audioService = registry.getService(AudioService);
    this.events = registry.getService(EventsService);

    addKumuClickListeners(this.button, () => {
      this.switchPosition();
      this.events.router.emit(AudioEvent.onButtonPressed);
      callback();
    });
  }

  /**
   * Access the ID of the button
   * @returns Id of the button
   */
  public getId(): string {
    return this.button.id;
  }

  /**
   * Access the current position of the button
   * @returns current position of the button
   */
  public getPosition(): boolean {
    return this.currentPosition;
  }

  /**
   * Switch between On / Off position
   * @param force - If needed position can be forced
   */
  public switchPosition(force?: boolean): void {
    this.currentPosition = force ?? !this.currentPosition;

    this.buttonImg.setAttribute(
      'xlink:href',
      this.currentPosition === true ? this.onIcon : this.offIcon
    );
  }
}
