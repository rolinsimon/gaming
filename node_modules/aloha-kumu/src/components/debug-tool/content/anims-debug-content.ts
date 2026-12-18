import gsap from 'gsap';

import { Log, limitToRange, renderTemplate } from '@kumu/utils';

import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import {
  ATT_HTML_TITLE,
  KumuDebugContentIds,
} from '@kumu/components/debug-tool/debug-tool-enums';

import animsDebugTemplate from '@kumu/components/debug-tool/content/anims-debug-content.html.ejs';
import { urlParamNames } from '@kumu/core-enums';

/**
 * Tool to manage the speed of the animations
 */
export class AnimsDebugContent extends AbstractDebugContent {
  protected slider: HTMLInputElement;
  protected label: HTMLLabelElement;
  protected currentSpeed: number;

  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string,
  ) {
    super(id, contentContainer, tabContainer, tabAsset);
  }

  public init(): void {
    const urlSearchParams = new URLSearchParams(window.location.search);
    const speed = Number(urlSearchParams.get(urlParamNames.gameSpeed));
    if (speed && !isNaN(speed)) {
      this.setSpeed(speed);
    }
  }

  protected initComponentAndServices(): void {}

  protected createContent(): string {
    return renderTemplate(animsDebugTemplate, {
      content_id: KumuDebugContentIds.ANIMS,
      content_title: ATT_HTML_TITLE,
    });
  }
  protected initHtmlElements(): void {
    this.slider = document.getElementById(
      'gsap-speed-slider',
    ) as HTMLInputElement;
    this.label = document.getElementById(
      'gsap-speed-slider-label',
    ) as HTMLLabelElement;

    this.currentSpeed = Number(this.slider.value);
  }

  protected createListeners(): void {
    this.slider.addEventListener('input', (event: Event) => {
      this.setSpeed(Number((event.target as HTMLInputElement).value));
    });

    document.addEventListener('keydown', (evt: KeyboardEvent) => {
      switch (evt.key) {
        case '0':
          this.setSpeed(0);
          break;
        case '1':
          this.setSpeed(1);
          break;
        case '2':
          this.setSpeed(2);
          break;
        case '3':
          this.setSpeed(3);
          break;
        case '4':
          this.setSpeed(4);
          break;
        case '5':
          this.setSpeed(5);
          break;
        case '6':
          this.setSpeed(6);
          break;
        case '7':
          this.setSpeed(7);
          break;
        case '8':
          this.setSpeed(8);
          break;
        case '9':
          this.setSpeed(9);
          break;
        case '+':
        case '=':
        case '.':
          if (this.currentSpeed < 1) {
            this.setSpeed(limitToRange(0, 9, this.currentSpeed + 0.1));
          } else {
            this.setSpeed(limitToRange(0, 9, this.currentSpeed + 1));
          }
          break;
        case ')':
        case '-':
        case ',':
          if (this.currentSpeed <= 1) {
            this.setSpeed(limitToRange(0, 9, this.currentSpeed - 0.1));
          } else {
            this.setSpeed(limitToRange(0, 9, this.currentSpeed - 1));
          }
          break;
      }
    });
  }

  protected setSpeed(speed: number): void {
    const jsSafeSpeed = speed.toFixed(1);
    Log.d(`[AnimsDebugContent] SET GAME SPEED`, jsSafeSpeed);
    if (this.slider) {
      this.slider.value = jsSafeSpeed;
    }
    if (this.label) {
      this.label.innerHTML = `${jsSafeSpeed}x`;
    }
    this.currentSpeed = parseFloat(jsSafeSpeed);
    gsap.globalTimeline.timeScale(parseFloat(jsSafeSpeed));
  }
}
