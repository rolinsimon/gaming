import gsap from 'gsap';
import { Container } from 'pixi.js';

import { IZoomOutProps } from '@kumu/global/global-interfaces';
import { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';

export const defaultProps: IZoomOutProps = {
  delay: 0,
  duration: 1,
  scaleFrom: {
    x: 1,
    y: 1,
  },
  scaleTo: {
    x: 0,
    y: 0,
  },
};

export class ZoomOut extends BaseSceneTransition<IZoomOutProps> {
  protected defaultProperties: IZoomOutProps = defaultProps;

  public async play(): Promise<void> {
    if (this.container instanceof Container) {
      return this.tweenPixi(this.container);
    } else {
      return this.tweenHtml(this.container);
    }
  }

  protected tweenPixi(container: Container): Promise<void> {
    return new Promise((resolve: (value?: void) => void) => {
      const { delay, duration, scaleFrom, scaleTo, ease, onCompleteCallback } =
        this.properties;

      gsap.to(container, {
        alpha: 0,
        delay: duration / 2,
        duration: duration,
      });
      gsap.fromTo(
        container.scale,
        {
          x: scaleFrom.x,
          y: scaleFrom.y,
        },
        {
          x: scaleTo.x,
          y: scaleTo.y,
          delay,
          duration,
          ease: ease,
          onStart: () => {
            container.alpha = 1;
            container.visible = true;
          },
          onComplete: () => {
            container.alpha = 0;
            container.visible = false;
            if (typeof onCompleteCallback === 'function') {
              onCompleteCallback();
            }
            resolve();
          },
        },
      );
    });
  }

  protected tweenHtml(container: HTMLElement): Promise<void> {
    return new Promise((resolve: (value?: void) => void) => {
      const { delay, duration, scaleFrom, scaleTo, ease, onCompleteCallback } =
        this.properties;
      gsap.fromTo(
        container,
        {
          scaleX: scaleFrom.x,
          scaleY: scaleFrom.y,
        },
        {
          scaleX: scaleTo.x,
          scaleY: scaleTo.y,
          delay,
          duration,
          ease: ease,
          onStart: () => {
            container.style.display = this.htmlOriginDisplay;
          },
          onComplete: () => {
            container.style.display = 'none';
            if (typeof onCompleteCallback === 'function') {
              onCompleteCallback();
            }
            resolve();
          },
        },
      );
    });
  }
}
