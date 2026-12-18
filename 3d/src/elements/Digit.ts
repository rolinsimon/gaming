import { Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Node } from "@babylonjs/core/node";

import { FontCreator } from "../creators/font-creator";
import { ShaderCreator, SHADERS } from "@3d/creators/shader-creator";
import { POP_EASE } from "@3d/creators/animation-creator";
import { optimiseMeshes } from "@3d/utils/optimiseMeshes";

const EDGES_COLOR = new Color4(0.57, 0.16, 0.08, 0.75);

const DIGIT_SIZE = 0.6;
const DIGIT_SHADER = `${SHADERS.colors}_white`;

const DIGIT_OUT_DURATION = 0.3;
const DIGIT_IN_DURATION = 0.7;

export const POP_DURATION = 0.3;
const POP_HEIGHT = 2;

export interface DigitOptions {
  /** Text height of the digit. */
  size?: number;
  /** ShadersManager shader name the digit is painted with. */
  shader?: string;
  /** Written in front of the value, e.g. 'x' for multipliers. */
  prefix?: string;
}

/**
 * A single piece of 3D text that can be swapped for another value: the old
 * mesh shrinks away and the new one springs in where it stood.
 */
export class Digit {
  protected name: string;
  protected value: string | number;
  protected size: number;
  protected shader: string;
  protected prefix: string;

  protected tn: TransformNode;
  /** Holds the current mesh, so each value can jump on its own. */
  protected pivot: TransformNode;
  protected mesh: Mesh;

  constructor(
    name: string,
    value: string | number = "",
    options: DigitOptions = {},
  ) {
    this.name = name;
    this.value = value;
    this.size = options.size ?? DIGIT_SIZE;
    this.shader = options.shader ?? DIGIT_SHADER;
    this.prefix = options.prefix ?? "";

    this.tn = new TransformNode(this.name);
    this.tn.rotationQuaternion = null;

    this.showDigit(this.value, true);
  }

  parent(parent: Node): void {
    this.tn.parent = parent;
  }

  setPosition(position: Vector3): void {
    this.tn.position.copyFrom(position);
  }

  setRotation(rotation: Vector3): void {
    this.tn.rotation.copyFrom(rotation);
  }

  setEnabled(value: boolean): void {
    this.tn.setEnabled(value);
  }

  getNode(): TransformNode {
    return this.tn;
  }

  getValue(): string | number {
    return this.value;
  }

  /**
   * Swaps in the given value only when it differs from the one on show.
   */
  bumpDigit(value: string | number): Promise<void> {
    if (this.value === value) {
      return Promise.resolve();
    }

    return this.showDigit(value);
  }

  /**
   * Replaces whatever is on show with the given value: the old digit shrinks
   * away, then the new one springs in. `inPlace` skips the animation.
   */
  showDigit(value: string | number, inPlace = false): Promise<void> {
    this.value = value;

    const prev = this.mesh;
    const prevPivot = this.pivot;

    if (prev) {
      gsap.killTweensOf(prev.scaling);

      gsap.to(prev.scaling, {
        x: 0,
        y: 0,
        z: 0,
        duration: inPlace ? 0 : DIGIT_OUT_DURATION,
        ease: "back.in(2)",
        onComplete: () => {
          prev.dispose();
          prevPivot.dispose();
        },
      });
    }

    const mesh = this.createMesh(value);
    mesh.scaling.setAll(0);

    this.mesh = mesh;

    return new Promise((resolve) => {
      gsap.to(mesh.scaling, {
        x: 1,
        y: 1,
        z: 1,
        delay: inPlace || !prev ? 0 : DIGIT_OUT_DURATION,
        duration: inPlace ? 0 : DIGIT_IN_DURATION,
        ease: "elastic.out(2,0.5)",
        onComplete: () => resolve(),
        // Killed tweens have to settle too, or an awaiting caller never returns.
        onInterrupt: () => resolve(),
      });
    });
  }

  /**
   * Shrinks the value on show from 1 to 0 and removes it.
   */
  shrinkOut(): Promise<void> {
    const prev = this.mesh;
    const prevPivot = this.pivot;
    this.mesh = undefined;
    this.pivot = undefined;

    if (!prev) {
      return Promise.resolve();
    }

    gsap.killTweensOf(prev.scaling);

    return new Promise((resolve) => {
      gsap.to(prev.scaling, {
        x: 0,
        y: 0,
        z: 0,
        duration: DIGIT_OUT_DURATION,
        ease: "power4.in",
        onComplete: () => {
          prev.dispose();
          prevPivot.dispose();
          resolve();
        },
      });
    });
  }

  /**
   * Makes the given value the current one at zero scale, without animating.
   */
  placeValue(value: string | number): void {
    this.value = value;

    const mesh = this.createMesh(value);
    mesh.scaling.setAll(0);

    this.mesh = mesh;
  }

  /**
   * Jumps the current value up and back down while it grows from 0 to 1.
   */
  popIn(): Promise<void> {
    const mesh = this.mesh;
    const pivot = this.pivot;
    const baseY = pivot.position.y;

    return new Promise((resolve) => {
      gsap.to(mesh.scaling, {
        x: 1,
        y: 1,
        z: 1,
        duration: POP_DURATION,
        ease: "power4.inOut",
      });

      gsap.to(pivot.position, {
        y: baseY + POP_HEIGHT,
        duration: POP_DURATION,
        ease: POP_EASE,
        onComplete: () => {
          pivot.position.y = baseY;
          resolve();
        },
      });
    });
  }

  dispose(): void {
    if (this.mesh) {
      gsap.killTweensOf(this.mesh.scaling);
    }

    // Disposes the mesh, and any previous one still shrinking, with the node.
    this.tn.dispose();

    this.mesh = undefined;
  }

  protected createMesh(value: string | number): Mesh {
    const mesh = FontCreator.createText(
      `${this.name}_${value}`,
      `${this.prefix}${value}`,
      this.size,
      0.02,
      2,
      true,
    );
    optimiseMeshes(mesh, true);

    mesh.material = ShaderCreator.getShader(this.shader);

    mesh.rotation.y = -Math.PI / 2;

    // Each value gets its own pivot, so a jump moves only that value.
    const pivot = new TransformNode(`${this.name}_${value}_pivot`);
    pivot.parent = this.tn;
    this.pivot = pivot;

    mesh.parent = pivot;

    mesh.enableEdgesRendering();
    mesh.edgesWidth = 4;
    mesh.edgesColor = EDGES_COLOR;

    return mesh;
  }
}
