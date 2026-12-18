import { AnimationGroup } from "@babylonjs/core/Animations/animationGroup";
import { Mask } from "@3d/elements/Mask";
import { Animation } from "@babylonjs/core/Animations/animation";

import { SceneCreator } from "./scene-creator";

/** Grows 0 -> 1 -> 0 over the tween, so the text pops up and is gone on arrival. */
export const POP_EASE = CustomEase.create(
  "multipliersPop",
  "M0,0 C0,1 1,1 1,0 ",
);
export const POP_SUPER_EASE = CustomEase.create(
  "multipliersPop",
  "M0,0 C0,100 100,100 100,0 ",
);

export class AnimationCreator {
  static animations: Record<string, AnimationGroup> = {};

  static async create(): Promise<void> {
    SceneCreator.scene.animationGroups.forEach((group: AnimationGroup) => {
      // mask bone animations are driven by Mask, not AnimationCreator
      if (Mask.isMaskAnimationGroup(group)) return;

      group.stop();

      const label = group.name.replace("|mixamo.com|Layer0", "").trim();

      AnimationCreator.animations[label] = group;

      group.targetedAnimations.forEach((targetedAnimation) => {
        const animation: Animation = targetedAnimation.animation;

        animation.enableBlending = true;
        animation.blendingSpeed = 0.05;
      });
    });
  }

  static stopAllAnimations(): void {
    Object.values(AnimationCreator.animations).forEach((group) => {
      group.stop();
    });
  }

  static async animate(groupKey: string, loop = false): Promise<void> {
    return new Promise((resolve) => {
      AnimationCreator.stopAllAnimations();

      const animationGroup = AnimationCreator.animations[groupKey].play(loop);

      if (!loop) {
        animationGroup.onAnimationGroupEndObservable.addOnce(() => resolve());
      }
    });
  }
}

export const ANIMATION_FASTER = 0.1; // secounds
export const ANIMATION_FAST = 0.3; // secounds
export const ANIMATION_NORMAL = 0.7; // secounds
export const ANIMATION_SLOW = 1; // secounds
export const ANIMATION_SLOWER = 1.5; // secounds

export const KillAnimations = (animations: Array<GSAPTween>): void => {
  const n = animations.length;

  for (let index = 0; index < n; index++) {
    animations[index].kill();
  }

  animations = [];
};

export interface AnimationPlayOptions {
  /** Per-call speed, multiplied with Mask.speedMultiplier. Default 1. */
  speed?: number;
  /** Loop the animation. Promise resolves immediately when looping. */
  loop?: boolean;
  /** Optional start frame (defaults to the group's first frame). */
  from?: number;
  /** Optional end frame (defaults to the group's last frame). */
  to?: number;
}
