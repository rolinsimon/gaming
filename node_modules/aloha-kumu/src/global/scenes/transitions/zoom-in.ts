import gsap from 'gsap';
import { Container } from 'pixi.js';

import { IZoomInProps } from '@kumu/global/global-interfaces';
import { BaseSceneTransition } from '@kumu/global/scenes/transitions/base-scene-transition';

export const defaultProps = {
  delay: 0,
  duration: 1,
  scaleFrom: {
    x: 0,
    y: 0,
  },
  scaleTo: {
    x: 1,
    y: 1,
  },
  ease: 'none',
};

export class ZoomIn extends BaseSceneTransition<IZoomInProps> {
  protected defaultProperties: IZoomInProps = defaultProps;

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
