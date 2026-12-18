import gsap from 'gsap';
import { Container } from 'pixi.js';

import { IFadeOutProps } from '@kumu/global/global-interfaces';
import { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';

export const defaultProps = {
  delay: 0,
  duration: 1,
  alphaFrom: 1,
  alphaTo: 0,
  ease: 'none',
};

export class FadeOut extends BaseSceneTransition<IFadeOutProps> {
  protected defaultProperties: IFadeOutProps = defaultProps;

  public async play(): Promise<void> {
    return new Promise((resolve: (value?: void) => void) => {
      const { delay, duration, alphaFrom, alphaTo, ease } = this.properties;

      gsap.fromTo(
        this.container,
        { alpha: alphaFrom },
        {
          alpha: alphaTo,
          delay,
          duration,
          ease: ease,
          onStart: () => {
            if (this.container instanceof Container) {
              this.container.visible = true;
            } else {
              this.container.style.display = this.htmlOriginDisplay;
            }
          },
          onComplete: () => {
            if (this.container instanceof Container) {
              this.container.visible = false;
            } else {
              this.container.style.display = 'none';
            }
            if (typeof this.properties.onCompleteCallback === 'function') {
              this.properties.onCompleteCallback();
            }
            resolve();
          },
        }
      );
    });
  }
}
