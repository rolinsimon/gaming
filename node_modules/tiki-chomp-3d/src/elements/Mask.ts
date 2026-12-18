import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { AnimationGroup } from "@babylonjs/core/Animations/animationGroup";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Axis, Space } from "@babylonjs/core/Maths/math.axis";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Observer } from "@babylonjs/core/Misc/observable";
import { Scene } from "@babylonjs/core/scene";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";

import { Log } from "@kumu/utils/log";

import { emitAnimationEvent } from "@3d/utils/emitAudioEvent";
import { SceneCreator } from "@3d/creators/scene-creator";
import { ShaderCreator, SHADERS } from "@3d/creators/shader-creator";
import { loadModel } from "@3d/utils/loadModel";
import { asignMaterial } from "@3d/utils/asignMaterial";
import { EnvCreator } from "@3d/creators/env-creator";
import { MaskMultiplier } from "./MaskMultiplier";
import { Explosion } from "./Explosion";
import { AnimationPlayOptions } from "@3d/creators/animation-creator";
import { optimiseMeshes } from "@3d/utils/optimiseMeshes";

/** Black hole tuning - tweak here after first look. */
export const BLACK_HOLE = {
  /** 1 or -1: flips the spin of every ring (neighbours always spin opposite to each other). */
  direction: -1 as 1 | -1,
  /** Local axis the rings spin around: "x" | "y" | "z". */
  spinAxis: "z" as "x" | "y" | "z",
  /** Base spin speed in radians per second. */
  spinSpeed: 2.5,
  /** Each next ring spins this much faster (0.2 = +20% per ring). */
  speedStepPerRing: 0.2,
  /** Random speed wobble amount (0 = steady). */
  wobble: 0,
  /** Final scale of the black hole node - show animates to it, hide animates from it. */
  scale: new Vector3(0.4, 0.4, 1),
  /** Pop-in duration of a single ring. */
  showDuration: 1.2,
  /** Pop-in ease - back.out(n): bigger n = bigger bounce, "power2.out" = no bounce. */
  showEase: "back.out(3q.5)",
  /** Delay between BH_1, BH_2 ... popping in. */
  showStagger: 0.25,
  /** Collapse duration of a single ring. */
  hideDuration: 0.6,
  /** Delay between rings collapsing. */
  hideStagger: 0.12,
  /** Hide order: "same" = BH_1 → BH_5, "reverse" = BH_5 → BH_1. */
  hideOrder: "same" as "same" | "reverse",
};

/** Number from the ring name, e.g. "BH_3" → 3. */
const blackHoleIndex = (mesh: AbstractMesh): number =>
  Number(mesh.name.match(/bh_(\d+)/i)?.[1] ?? 0);

interface BlackHoleElementState {
  mesh: AbstractMesh;
  baseScale: Vector3;
  basePosition: Vector3;
  baseRotation: Vector3;
  /** +1 / -1 - alternates per ring. */
  dir: number;
  speedMul: number;
  phase: number;
}

export const MASK_ANIMATIONS = {
  angry: "Angry",
  blink: "Blink",
  choking: "Choking",
  chokingEnd: "ChokingEnd",
  chomp: "Chomp",
  chompAndGrind: "ChompAndGrind",
  chompOpen: "ChompOpen",
  happy: "Happy",
  laugh: "Laugh",
  wink: "Wink",
  winkLeft: "WinkLeft",
  winkRight: "WinkRight",
} as const;

export type MaskAnimationName =
  (typeof MASK_ANIMATIONS)[keyof typeof MASK_ANIMATIONS] | string;

const JAW_CLOSING_ANIMATIONS: ReadonlySet<MaskAnimationName> = new Set([
  MASK_ANIMATIONS.angry,
  MASK_ANIMATIONS.choking,
  MASK_ANIMATIONS.chokingEnd,
  MASK_ANIMATIONS.chomp,
  MASK_ANIMATIONS.chompAndGrind,
  MASK_ANIMATIONS.happy,
]);

const EYES_GLOW_COLOR = Color3.FromHexString("#7a2b09");

export class Mask {
  static mesh: AbstractMesh;
  static animations: Record<string, AnimationGroup> = {};
  static chilliExplosion: Explosion;

  static blackHoleTn: TransformNode;
  static blackHoleElements: AbstractMesh[] = [];

  protected static material: StandardMaterial | null = null;
  protected static baseEmissive: Color3 = Color3.Black();
  private static eyesGlowTween: gsap.core.Tween | null = null;

  private static blackHoleStates: BlackHoleElementState[] = [];
  private static blackHoleObserver: Observer<Scene> | null = null;
  private static blackHoleTimeline: gsap.core.Timeline | null = null;

  /** Global spin multiplier, tweened by start/stop (0 = still). */
  private static blackHoleSpin = { factor: 0 };
  private static blackHoleTime = 0;

  static goldPlate: TransformNode | null = null;

  static speedMultiplier = 1;

  static mouthClosed = false;

  static async create(progressCallback: () => void): Promise<void> {
    Log.i(`[3D Mask] loads parts`, 1);

    const mask = await loadModel("mask");
    const maskMaterial = ShaderCreator.getShader(SHADERS.workbench);

    asignMaterial(mask, maskMaterial);

    mask.meshes.forEach((mesh) => {
      if (mesh.name.toLowerCase().includes("mask")) {
        Mask.mesh = mesh;
        EnvCreator.mask = mesh;

        mesh.parent = EnvCreator.tn;
      }

      if (mesh.name.toLowerCase().includes("mask_primitive1")) {
        const material = new StandardMaterial("mask_eyes", undefined, true);
        material.diffuseColor = Color3.White();
        material.specularColor = Color3.Black();
        material.emissiveColor = Color3.Black();
        material.maxSimultaneousLights = 1;

        mesh.material = material;
        mesh.useVertexColors = true;

        Mask.material = material;
        Mask.baseEmissive = material.emissiveColor.clone();
      }

      optimiseMeshes(mesh as Mesh, true);
    });

    const blackHole_Tn = new TransformNode("BlackHole_TN");
    blackHole_Tn.setEnabled(false);

    blackHole_Tn.parent = EnvCreator.tn;
    blackHole_Tn.rotationQuaternion = null;
    blackHole_Tn.rotation.y = Math.PI;
    blackHole_Tn.scaling.copyFrom(BLACK_HOLE.scale);
    blackHole_Tn.position.y = -1.7;
    blackHole_Tn.position.z = -4;

    Mask.blackHoleTn = blackHole_Tn;

    mask.meshes.forEach((mesh) => {
      if (mesh.name.toLowerCase().includes("bh_")) {
        mesh.parent = blackHole_Tn;

        mesh.rotationQuaternion = null;

        Mask.blackHoleElements.push(mesh);
      }
    });

    // BH_1 ... BH_5 order drives show/hide sequence and alternating spin
    Mask.blackHoleElements.sort(
      (a, b) => blackHoleIndex(a) - blackHoleIndex(b),
    );

    // put every ring's geometric centre on the spin axis so they are concentric
    Mask.blackHoleElements.forEach((mesh) => {
      if (!(mesh instanceof Mesh)) return;

      const c = mesh.getBoundingInfo().boundingBox.center.clone();
      c[BLACK_HOLE.spinAxis] = 0;

      mesh.bakeTransformIntoVertices(Matrix.Translation(-c.x, -c.y, -c.z));
      mesh.position.x = BLACK_HOLE.spinAxis === "x" ? mesh.position.x : 0;
      mesh.position.y = BLACK_HOLE.spinAxis === "y" ? mesh.position.y : 0;
      mesh.position.z = BLACK_HOLE.spinAxis === "z" ? mesh.position.z : 0;
      mesh.refreshBoundingInfo();
    });

    Mask.blackHoleStates = Mask.blackHoleElements.map((mesh, i) => ({
      mesh,
      baseScale: mesh.scaling.clone(),
      basePosition: mesh.position.clone(),
      baseRotation: mesh.rotation.clone(),
      dir: i % 2 === 0 ? 1 : -1,
      speedMul: 1 + i * BLACK_HOLE.speedStepPerRing,
      phase: Math.random() * Math.PI * 2,
    }));

    // rotate the armature -90° around Y (glTF nodes use rotationQuaternion, so rotate() rather than .rotation.y)
    const armature = mask.transformNodes.find((node) =>
      node.name.toLowerCase().includes("armature"),
    );

    if (armature) {
      armature.rotate(Axis.Y, -Math.PI / 2, Space.LOCAL);
    } else {
      console.warn("[Mask] Armature node not found");
    }

    // glTF bones are driven by linked TransformNodes - grab the one for GoldPlate
    const goldBone = mask.skeletons
      .flatMap((skeleton) => skeleton.bones)
      .find((bone) => bone.name === "GoldPlate");

    Mask.goldPlate =
      goldBone?.getTransformNode() ??
      mask.transformNodes.find((node) => node.name === "GoldPlate") ??
      null;

    if (!Mask.goldPlate) {
      console.warn("[Mask] GoldPlate bone not found");
    } else {
      MaskMultiplier.create(Mask.goldPlate);
    }

    // glTF loader auto-plays the first group - stop everything and register by name
    mask.animationGroups.forEach((group) => {
      group.stop();
      Mask.animations[group.name] = group;
    });

    // console.log(
    //   "[Mask] bone animations:",
    //   mask.animationGroups.map((g) => `${g.name} (frames ${g.from}-${g.to})`),
    // );

    const chilliExplosion = new Explosion(
      "MaskChilliExplosion",
      "chilli.json",
      new Vector3(4, -1.25, 0),
      new Vector3(0, -Math.PI / 2, 0),
    );

    await chilliExplosion.create();

    // chilliExplosion.parent(parentBone);

    // chilliExplosion.scale(2);

    Mask.chilliExplosion = chilliExplosion;

    progressCallback();
  }

  static isMaskAnimationGroup(group: AnimationGroup): boolean {
    return Object.values(Mask.animations).includes(group);
  }

  static playMaskAnimation(
    name: MaskAnimationName,
    options: AnimationPlayOptions = {},
  ): Promise<void> {
    const { speed = 1, loop = false, from, to } = options;

    return new Promise((resolve) => {
      emitAnimationEvent(name);
      const group = Mask.animations[name];

      if (!group) {
        console.warn(
          `[Mask] animation "${name}" not found. Available:`,
          Object.keys(Mask.animations),
        );
        resolve();
        return;
      }

      // restart from the beginning if already playing
      group.stop();

      Mask.mouthClosed = JAW_CLOSING_ANIMATIONS.has(name);

      group.start(
        loop,
        speed * Mask.speedMultiplier,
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

  static stopMaskAnimation(name: MaskAnimationName): Promise<void> {
    const group = Mask.animations[name];

    if (group) {
      group.stop();
      group.reset();
    }

    return Promise.resolve();
  }

  static stopAllMaskAnimations(): void {
    Object.values(Mask.animations).forEach((group) => {
      group.stop();
      group.reset();
    });
  }

  static async chomp(): Promise<void> {
    await Mask.playMaskAnimation(MASK_ANIMATIONS.chomp);
  }

  static async openMouth(): Promise<void> {
    if (!Mask.mouthClosed) {
      return;
    }
    await Mask.playMaskAnimation(MASK_ANIMATIONS.chompOpen);
  }

  static async blink(): Promise<void> {
    await Mask.playMaskAnimation(MASK_ANIMATIONS.blink);
  }

  static async wink(): Promise<void> {
    await Mask.playMaskAnimation(MASK_ANIMATIONS.wink);
  }

  static async winkRight(): Promise<void> {
    await Mask.playMaskAnimation(MASK_ANIMATIONS.winkRight);
  }

  static async winkLeft(): Promise<void> {
    await Mask.playMaskAnimation(MASK_ANIMATIONS.winkLeft);
  }

  static async angry(): Promise<void> {
    await Mask.playMaskAnimation(MASK_ANIMATIONS.angry);
  }

  static async chilliStart(): Promise<void> {
    emitAnimationEvent("chilliStart");
    Mask.chilliExplosion.start();
  }

  static async chilliStop(): Promise<void> {
    Mask.chilliExplosion.stop();
  }

  static startEyesGlow(): Promise<void> {
    return Mask.tweenEyesEmissive(EYES_GLOW_COLOR, 0.05, "sine.out", 0.4);
  }

  static stopEyesGlow(): Promise<void> {
    return Mask.tweenEyesEmissive(Mask.baseEmissive, 0.05, "sine.in", 0.4);
  }

  private static tweenEyesEmissive(
    target: Color3,
    duration: number,
    ease: string,
    delay: number = 0,
  ): Promise<void> {
    const material = Mask.material;
    if (!material) return Promise.resolve();

    Mask.eyesGlowTween?.kill();

    return new Promise((resolve) => {
      Mask.eyesGlowTween = gsap.to(material.emissiveColor, {
        r: target.r,
        g: target.g,
        b: target.b,
        duration,
        delay,
        ease,
        onComplete: () => {
          Mask.eyesGlowTween = null;
          resolve();
        },
        onInterrupt: resolve,
      });
    });
  }

  static async blackHoleStart(): Promise<void> {
    if (!Mask.blackHoleTn || !Mask.blackHoleStates.length) return;

    emitAnimationEvent("blackHoleStart");
    Mask.blackHoleTimeline?.kill();
    gsap.killTweensOf(Mask.blackHoleSpin);

    const tn = Mask.blackHoleTn;
    tn.scaling.copyFrom(BLACK_HOLE.scale);
    tn.setEnabled(true);

    // spin at cruise speed right away - same as when fully open
    Mask.blackHoleSpin.factor = 1;
    Mask.startBlackHoleSpin();

    const tl = gsap.timeline();
    Mask.blackHoleTimeline = tl;

    Mask.blackHoleStates.forEach((st, i) => {
      const { mesh, baseScale: bs, basePosition: bp } = st;
      const grow = { t: 0 };

      mesh.setEnabled(true);
      mesh.position.copyFrom(bp);
      mesh.scaling.setAll(0);

      // single uniform factor -> scales proportionally on all axes
      tl.to(
        grow,
        {
          t: 1,
          duration: BLACK_HOLE.showDuration,
          ease: BLACK_HOLE.showEase,
          onUpdate: () => mesh.scaling.copyFrom(bs).scaleInPlace(grow.t),
        },
        i * BLACK_HOLE.showStagger,
      );
    });

    await tl.then();
  }

  static async blackHoleStop(): Promise<void> {
    if (!Mask.blackHoleTn || !Mask.blackHoleTn.isEnabled()) return;

    Mask.blackHoleTimeline?.kill();
    gsap.killTweensOf(Mask.blackHoleSpin);

    const tn = Mask.blackHoleTn;
    const { hideDuration: d } = BLACK_HOLE;
    const tl = gsap.timeline();
    Mask.blackHoleTimeline = tl;

    const axis = BLACK_HOLE.spinAxis;
    const states =
      BLACK_HOLE.hideOrder === "reverse"
        ? [...Mask.blackHoleStates].reverse()
        : Mask.blackHoleStates;
    const lastDelay = (states.length - 1) * BLACK_HOLE.hideStagger;
    const total = lastDelay + d;

    // spin winds up like it's being sucked in
    tl.to(
      Mask.blackHoleSpin,
      { factor: 8, duration: total, ease: "power3.in" },
      0,
    );

    states.forEach((st, i) => {
      const { mesh, baseScale: bs, basePosition: bp } = st;
      const delay = i * BLACK_HOLE.hideStagger;
      // jitter only along the spin axis - rings stay concentric
      const j = () => gsap.utils.random(-0.2, 0.2);
      const jitter = (a: "x" | "y" | "z") => (a === axis ? j() : 0);
      const swell = gsap.utils.random(1.1, 1.4);
      const rest = d;

      tl.to(
        mesh.scaling,
        {
          keyframes: [
            {
              x: bs.x * swell,
              y: bs.y * gsap.utils.random(0.6, 1.4),
              z: bs.z * swell,
              duration: rest * 0.35,
              ease: "power2.out",
            },
            { x: 0, y: 0, z: 0, duration: rest * 0.65, ease: "back.in(2.5)" },
          ],
        },
        delay,
      );

      tl.to(
        mesh.position,
        {
          keyframes: [
            {
              x: bp.x + jitter("x"),
              y: bp.y + jitter("y"),
              z: bp.z + jitter("z"),
              duration: rest * 0.35,
              ease: "sine.inOut",
            },
            {
              x: bp.x,
              y: bp.y,
              z: bp.z,
              duration: rest * 0.65,
              ease: "power3.in",
            },
          ],
        },
        delay,
      );
    });

    tl.to(
      tn.scaling,
      { x: 0, y: 0, z: 0, duration: d * 0.4, ease: "back.in(2)" },
      lastDelay + d * 0.7,
    );

    await tl.then();

    // reset for next start
    Mask.stopBlackHoleSpin();
    tn.setEnabled(false);
    tn.scaling.copyFrom(BLACK_HOLE.scale);
    Mask.blackHoleStates.forEach(
      ({ mesh, baseScale, basePosition, baseRotation }) => {
        mesh.scaling.copyFrom(baseScale);
        mesh.position.copyFrom(basePosition);
        mesh.rotation.copyFrom(baseRotation);
      },
    );
    Mask.blackHoleSpin.factor = 0;
  }

  private static startBlackHoleSpin(): void {
    if (Mask.blackHoleObserver) return;

    const scene = SceneCreator.scene;
    Mask.blackHoleTime = 0;

    Mask.blackHoleObserver = scene.onBeforeRenderObservable.add(() => {
      const dt = Math.min(scene.getEngine().getDeltaTime() / 1000, 0.1);
      Mask.blackHoleTime += dt;

      const { spinAxis, spinSpeed, wobble, direction } = BLACK_HOLE;
      const factor = Mask.blackHoleSpin.factor;

      Mask.blackHoleStates.forEach((st) => {
        const noise = 1 + Math.sin(Mask.blackHoleTime * 3 + st.phase) * wobble;
        const angle =
          spinSpeed * st.speedMul * st.dir * direction * factor * noise * dt;

        st.mesh.rotation[spinAxis] += angle;
      });
    });
  }

  private static stopBlackHoleSpin(): void {
    if (!Mask.blackHoleObserver) return;

    SceneCreator.scene.onBeforeRenderObservable.remove(Mask.blackHoleObserver);
    Mask.blackHoleObserver = null;
  }
}
