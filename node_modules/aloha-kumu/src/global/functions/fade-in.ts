import gsap from 'gsap';
import { Container } from 'pixi.js';

/**
 * Fonction to animation fade In animation for PIXI
 * @param target - Taxi container
 * @param duration - Duration of the animation
 * @param delay - Delay before animation
 * @returns Promise resolving at the end of the animation
 */
export const fadeIn = async (
  target: Container,
  duration: number = 1,
  delay: number = 0
): Promise<void> => {
  return new Promise((resolve: (value?: void) => void) => {
    gsap.fromTo(
      target,
      { alpha: 0 },
      {
        alpha: 1,
        duration,
        delay,
        onStart: () => {
          target.visible = true;
        },
        onComplete: () => resolve(),
      }
    );
  });
};
