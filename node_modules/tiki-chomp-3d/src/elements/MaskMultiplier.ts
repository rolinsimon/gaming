import { IVector3Like } from '@babylonjs/core/Maths/math.like';
import { AbstractMesh } from '@babylonjs/core/Meshes/abstractMesh';
import { TransformNode } from '@babylonjs/core/Meshes/transformNode';

import { FCU_TN } from '@3d/babylon-types';
import { POP_EASE } from '@3d/creators/animation-creator';
import { emitAnimationEvent } from '@3d/utils/emitAudioEvent';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Digit, POP_DURATION } from './Digit';
import { Explosion } from './Explosion';

const DIGIT_POSITION = new Vector3(0, 0, 0);
const DIGIT_ROTATION = new Vector3(0, Math.PI, 0);

const TN_POSITION: IVector3Like = { x: 0, y: -1.5, z: 2.5 };

export class MaskMultiplier {
  static onOffValue: boolean = false;
  static value: string = '';
  static tn: TransformNode;
  static mesh: AbstractMesh | TransformNode;
  static digit: Digit;
  static dustExplosion: Explosion;
  /** Set to false to show and swap the digits without the particle burst. */
  static particles: boolean = true;

  static async create(parentBone: AbstractMesh | TransformNode): Promise<void> {
    const tn = new TransformNode(FCU_TN.multiplier);

    tn.rotationQuaternion = null;
    tn.rotation.y = -Math.PI / 2;

    tn.position.x = TN_POSITION.x;
    tn.position.y = TN_POSITION.y;
    tn.position.z = TN_POSITION.z;

    tn.setEnabled(false);
    tn.scaling.setAll(2);

    MaskMultiplier.tn = tn;
    MaskMultiplier.mesh = parentBone;

    tn.parent = parentBone;

    const digit = new Digit('MaskMultiplierDigit', MaskMultiplier.value);
    digit.parent(tn);
    digit.setPosition(DIGIT_POSITION);
    digit.setRotation(DIGIT_ROTATION);

    MaskMultiplier.digit = digit;

    const dustExplosion = new Explosion(
      'MaskMultiplierDustExplosion',
      'dust.json',
      // new Vector3(-0.3, 0.3, 0),
      new Vector3(0, 0.5, 2),
      new Vector3(0, Math.PI / 2, 0),
    );

    await dustExplosion.create();

    dustExplosion.parent(parentBone);

    dustExplosion.scale(3);

    MaskMultiplier.dustExplosion = dustExplosion;

    // ?? Fire

    const fireExplosion = new Explosion(
      'MaskMultiplierFireExplosion',
      'fire.json',
      // new Vector3(0, -1.1, 1.5),
      new Vector3(0, -1, 1.5),
    );

    await fireExplosion.create();

    fireExplosion.parent(parentBone);

    fireExplosion.scale(2);

    fireExplosion.start();
  }

  /**
   * While shown, the old value shrinks away as the new one grows and jumps out
   * from the same spot, then lands with the same particle burst as the first show.
   */
  private static async swapDigit(
    value: string,
    skipPS: boolean,
  ): Promise<void> {
    const digit = MaskMultiplier.digit;

    const shrinking = digit.shrinkOut();
    digit.placeValue(value);

    if (MaskMultiplier.particles) {
      if (!skipPS) {
        gsap.delayedCall(0.25, () => {
          MaskMultiplier.dustExplosion.explode();
        });
      }
    }

    await Promise.all([shrinking, digit.popIn()]);
  }

  static show(
    show: boolean,
    value: string,
    skipPS: boolean = false,
  ): Promise<void> {
    if (value === MaskMultiplier.value) return;
    MaskMultiplier.value = value;

    let updateShow = false;

    if (show !== MaskMultiplier.onOffValue) {
      MaskMultiplier.onOffValue = show;
      updateShow = true;
    }

    return new Promise((resolve) => {
      emitAnimationEvent('showMultiplier');
      if (!updateShow) {
        if (MaskMultiplier.onOffValue) {
          MaskMultiplier.swapDigit(value, skipPS).then(resolve);
        } else {
          MaskMultiplier.digit.showDigit(value, true);
          resolve();
        }
        return;
      }

      MaskMultiplier.digit.showDigit(value, true);

      // Showing uses the same pop speed as a digit swap, so the two match.
      const duration = show ? POP_DURATION : 0.7;
      const scale = show ? 2 : 0;

      MaskMultiplier.tn.setEnabled(true);

      gsap.to(MaskMultiplier.tn.scaling, {
        x: scale,
        y: scale,
        z: scale,
        duration,
        ease: 'power4.inOut',
      });

      gsap.to(MaskMultiplier.tn.position, {
        y: TN_POSITION.y + 2,
        duration,
        ease: POP_EASE,
        onComplete: () => {
          if (show) {
            if (MaskMultiplier.particles) {
              if (!skipPS) {
                MaskMultiplier.dustExplosion.explode();
              }
            }
          } else {
            MaskMultiplier.tn.setEnabled(false);
            MaskMultiplier.value = '';
            MaskMultiplier.digit.showDigit('', true);
          }

          MaskMultiplier.tn.position.y = TN_POSITION.y;

          resolve();
        },
      });
    });
  }
}
