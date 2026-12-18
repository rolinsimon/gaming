import gsap from 'gsap';
import { Container } from 'pixi.js';

import { IFadeInProps } from '@kumu/global/global-interfaces';
import { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';

export const defaultProps = {
  delay: 0,
  duration: 1,
  alphaFrom: 0,
  alphaTo: 1,
  ease: 'none',
};

/**
 * Classe for animation IN using fading
 */
export class FadeIn extends BaseSceneTransition<IFadeInProps> {
  /** Default properties for this animation */
  protected defaultProperties: IFadeInProps = defaultProps;

  /**
   * Play the animation
   * @returns Promise resolving at the end of animation
   */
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
