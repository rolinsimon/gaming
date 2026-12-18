import gsap from 'gsap';
import { Container } from 'pixi.js';

/**
 * Fonction to animation fade out animation for PIXI
 * @param target - Taxi container
 * @param duration - Duration of the animation
 * @param delay - Delay before animation
 * @returns Promise resolving at the end of the animation
 */
export const fadeOut = async (
  target: Container,
  duration: number = 1,
  delay: number = 0
): Promise<void> => {
  return new Promise((resolve: (value?: void) => void) => {
    gsap.fromTo(
      target,
      { alpha: 1 },
      {
        alpha: 0,
        duration,
        delay,
        onComplete: () => {
          target.visible = false;
          resolve();
        },
      }
    );
  });
};
