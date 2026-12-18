import { AnimationGroup } from "@babylonjs/core/Animations/animationGroup";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

import { Log } from "@kumu/utils/log";

import { AnimationPlayOptions } from "@3d/creators/animation-creator";
import { EnvCreator } from "@3d/creators/env-creator";
import { ShaderCreator, SHADERS } from "@3d/creators/shader-creator";
import { asignMaterial } from "@3d/utils/asignMaterial";
import { emitAnimationEvent } from "@3d/utils/emitAudioEvent";
import { loadModel } from "@3d/utils/loadModel";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Explosion } from "./Explosion";
import { optimiseMeshes } from "@3d/utils/optimiseMeshes";

export const VULCANO_ANIMATIONS = {
  fire: "Fire",
  puff: "Puff",
} as const;

export type VolcanoAnimationName =
  (typeof VULCANO_ANIMATIONS)[keyof typeof VULCANO_ANIMATIONS] | string;

export class Volcano {
  protected static volcanoFire: Record<string, Explosion> = {};

  static animations: Record<string, AnimationGroup> = {};

  // Global speed for all animations. 1 = as authored, 2 = twice as fast.
  static speedMultiplier = 1;

  protected static volcanoFireExplosion: Explosion;
  // protected static volcanoPuffExplosion: Explosion;

  protected static lava: TransformNode | AbstractMesh;
  protected static puffCloud: TransformNode | AbstractMesh;

  protected static material: StandardMaterial | null = null;
  protected static baseEmissive: Color3 = Color3.Black();
  protected static glowTween: gsap.core.Tween | null = null;

  static lavaGlowColor = new Color3(1, 0.35, 0.05);

  /** Glow level held after ramp-up (1 = full lavaGlowColor). */
  static maxGlow = 0.2;
  /** Random flicker around maxGlow, as a fraction of it (0.1 = ±10%). */
  static glowWiggle = 0.75;

  static get lavaMaterial(): StandardMaterial | null {
    return Volcano.material;
  }

  static create = async (progressCallback: () => void): Promise<void> => {
    Log.i(`[3D Volcano] loads parts`, 1);

    const volcano = await loadModel("volcano");
    const volcanoMaterial = ShaderCreator.getShader(SHADERS.workbench);

    asignMaterial(volcano, volcanoMaterial);

    volcano.animationGroups.forEach((group) => {
      group.stop();
      Volcano.animations[group.name] = group;
    });

    volcano.meshes.forEach((mesh) => {
      const name = mesh.name;

      if (name === "volcano_primitive1") {
        Volcano.lava = mesh;

        Volcano.setupLavaMaterial(mesh as AbstractMesh);
      }

      if (name === "__root__") {
        mesh.parent = EnvCreator.tn;
      }

      if (name === "Puff") {
        mesh.rotationQuaternion = null;
        Volcano.puffCloud = mesh;
        mesh.setEnabled(false);
      }

      optimiseMeshes(mesh as Mesh, true);
    });

    // Fire
    const volcanoFireExplosion = new Explosion(
      "VolcanoFireExplosion",
      "volcano_fire.json",
      new Vector3(618, 130, -155),
    );
    await volcanoFireExplosion.create();
    Volcano.volcanoFireExplosion = volcanoFireExplosion;

    // Puff
    // const volcanoPuffExplosion = new Explosion(
    //   "VolcanoPuffExplosion",
    //   "volcano_puff.json",
    //   new Vector3(618, 130, -155),
    // );
    // await volcanoPuffExplosion.create();
    // Volcano.volcanoPuffExplosion = volcanoPuffExplosion;

    // Preloader update
    progressCallback();
  };

  static puffSmoke(duration: number = 3): Promise<void> {
    const source = Volcano.puffCloud;
    if (!source) return Promise.resolve();

    const from = new Vector3(-155, 130, -618);
    const to = from.add(new Vector3(0, 100, 0));

    const fromRotation = Math.random() * Math.PI * 2;
    const toRotation = fromRotation + Math.PI / 4;

    const cloud = source.instantiateHierarchy(null, { doNotInstantiate: true });
    if (!cloud) return Promise.resolve();

    cloud.position.copyFrom(from);
    cloud.rotation.y = fromRotation;
    cloud.scaling.setAll(0.6);
    cloud.setEnabled(true);

    const fadeDelay = duration * 0.8;
    const fadeDuration = duration * 0.2;

    return new Promise((resolve) => {
      gsap.to(cloud.position, {
        x: to.x,
        y: to.y,
        z: to.z,
        duration,
        ease: "power.out",
        onComplete: () => {
          cloud.dispose(false, false);
          resolve();
        },
      });

      gsap.to(cloud.rotation, {
        y: toRotation,
        duration,
        ease: "none",
      });

      gsap.to(cloud.scaling, {
        x: 1,
        y: 1,
        z: 1,
        duration,
        ease: "power3.out",
      });

      gsap.to(cloud, {
        visibility: 0,
        delay: fadeDelay,
        duration: fadeDuration,
        ease: "none",
      });
    });
  }

  protected static setupLavaMaterial(mesh: AbstractMesh): void {
    const material = new StandardMaterial("volcano_lava", undefined, true);
    material.diffuseColor = Color3.White();
    material.specularColor = Color3.Black();
    material.emissiveColor = Color3.Black();
    material.maxSimultaneousLights = 1;

    mesh.material = material;
    mesh.useVertexColors = true;

    Volcano.material = material;
    Volcano.baseEmissive = material.emissiveColor.clone();
  }

  static startLavaGlow(duration: number = 1.2): void {
    const material = Volcano.material;
    if (!material) return;

    Volcano.glowTween?.kill();

    const from = Volcano.baseEmissive;
    const to = Volcano.lavaGlowColor;
    const state = { t: 0 };
    const apply = (): void => {
      Color3.LerpToRef(from, to, state.t, material.emissiveColor);
    };

    // Random flicker around maxGlow: each step picks a new target in
    // maxGlow * [1 - glowWiggle, 1 + glowWiggle]. Values are read every step,
    // so they can be changed live.
    const flicker = (): void => {
      const max = Volcano.maxGlow;
      const w = Volcano.glowWiggle;
      Volcano.glowTween = gsap.to(state, {
        t: gsap.utils.random(max * (1 - w), max * (1 + w)),
        duration: gsap.utils.random(0.5, 1.5),
        ease: "sine.inOut",
        onUpdate: apply,
        onComplete: flicker,
      });
    };

    Volcano.glowTween = gsap.to(state, {
      t: Volcano.maxGlow,
      duration,
      ease: "sine.out",
      onUpdate: apply,
      onComplete: flicker,
    });
  }

  static stopLavaGlow(duration: number = 0.5): void {
    const material = Volcano.material;
    if (!material) return;

    Volcano.glowTween?.kill();

    const base = Volcano.baseEmissive;

    Volcano.glowTween = gsap.to(material.emissiveColor, {
      r: base.r,
      g: base.g,
      b: base.b,
      duration,
      ease: "sine.out",
      onComplete: () => {
        Volcano.glowTween = null;
      },
    });
  }

  static startVolcanoFire(): void {
    this.playVolcanoAnimation(VULCANO_ANIMATIONS.fire);

    gsap.delayedCall(1.1, () => {
      emitAnimationEvent("startVolcanoFirePS");
      this.startVolcanoFirePS();
    });

    gsap.delayedCall(4.2, () => {
      // emitAnimationEvent('stopVolcanoFirePS');
      this.stopVolcanoFirePS();
    });
  }

  static startVolcanoPuff(): void {
    this.playVolcanoAnimation(VULCANO_ANIMATIONS.puff);

    gsap.delayedCall(0.7, () => {
      emitAnimationEvent("puffSmoke");
      this.puffSmoke();
      // this.startVolcanoPuffPS();
    });
  }

  protected static startVolcanoFirePS(): void {
    this.volcanoFireExplosion.start();
  }

  protected static stopVolcanoFirePS(): void {
    this.volcanoFireExplosion.stop();
  }

  // protected static startVolcanoPuffPS(): void {
  //   this.volcanoPuffExplosion.explode();
  // }

  static isVolcanoAnimationGroup(group: AnimationGroup): boolean {
    return Object.values(Volcano.animations).includes(group);
  }

  static playVolcanoAnimation(
    name: VolcanoAnimationName,
    options: AnimationPlayOptions = {},
  ): Promise<void> {
    const { speed = 1, loop = false, from, to } = options;

    return new Promise((resolve) => {
      emitAnimationEvent(name);
      const group = Volcano.animations[name];

      if (!group) {
        console.warn(
          `[Volcano] animation "${name}" not found. Available:`,
          Object.keys(Volcano.animations),
        );
        resolve();
        return;
      }

      // restart from the beginning if already playing
      group.stop();

      group.start(
        loop,
        speed * Volcano.speedMultiplier,
        from ?? group.from,
        to ?? group.to,
      );

      if (loop) {
        resolve();
        return;
      }

      group.onAnimationGroupEndObservable.addOnce(() => {
        return resolve();
      });
    });
  }

  /** Stop an animation and return the bones to its first frame. */
  static stopVolcanoAnimation(name: VolcanoAnimationName): Promise<void> {
    const group = Volcano.animations[name];

    if (group) {
      group.stop();
      group.reset();
    }

    return Promise.resolve();
  }

  static stopAllVolcanoAnimations(): void {
    Object.values(Volcano.animations).forEach((group) => {
      group.stop();
      group.reset();
    });
  }
}

// Debug: tweak live from the browser console, e.g. Volcano.maxGlow = 1.5
// (window as unknown as { Volcano: typeof Volcano }).Volcano = Volcano;
