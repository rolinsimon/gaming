import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { CreateBox } from "@babylonjs/core/Meshes/Builders/boxBuilder";
import { InstancedMesh } from "@babylonjs/core/Meshes/instancedMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { MorphTarget } from "@babylonjs/core/Morph/morphTarget";
import { IVector3Like } from "@babylonjs/core/Maths/math.like";

import {
  IBabylonPosition,
  IBabylonProps,
  KumuReelType,
} from "@kumu/components/reels/reels-props";

import { BOOSTER_BELT_SCALE, FCU_TN, VORTEX } from "@3d/babylon-types";
import { ReelsCreator } from "@3d/creators/reels-creator";

import { Symbol } from "@3d/elements/Symbol";
import {
  getSymbolCloneName,
  getSymbolReelNameFromPosition,
} from "@3d/utils/getSymbolNames";
import {
  FCU_fruits,
  FCU_other,
  FCU_royals,
  ModelCreator,
} from "@3d/creators/model-creator";
import { ShaderCreator, SHADERS } from "@3d/creators/shader-creator";
import { MeshExploderAdv } from "@3d/utils/meshExploderAdv";
import { ANIMATION_NORMAL } from "@3d/creators/animation-creator";
import { DeepPartial } from "@kumu/global/types/deep-partial";

const explosionDuration = 14;

export class SymbolClone {
  static tn: TransformNode;

  static morphTargets: Record<string, MorphTarget> = {};

  /** Slot nodes (one per reel position), the vortex and exploded holders.
   * Model instances are not kept here: they come from the pool on show. */
  static clones: Record<string, TransformNode | InstancedMesh> = {};
  /** Clone name (`${slot}_${symbol}[_movable]`) -> slot and model it shows. */
  protected static cloneModels: Record<string, { slot: string; model: string }> =
    {};
  /** Instances currently shown, per clone name. */
  protected static instances: Record<string, InstancedMesh | undefined> = {};

  /** Parked (unused) instances per model, under a node that postCreate
   * disables. Separate from Symbol's pool: those are clipped to the reels. */
  protected static poolTn: TransformNode;
  protected static pool: Record<string, InstancedMesh[]> = {};
  static clonesInitialPositions: Record<string, any> = {};

  static clonesVisible: string[] = [];

  static clonesExplosion: Record<string, MeshExploderAdv> = {};
  static clonesExplosionParticles: Record<string, Mesh[]> = {};

  static async create(props: DeepPartial<IBabylonProps>): Promise<void> {
    const symbolInReels = props.symbols
      .map((item) => ({ id: item.id, reel: item.reels[0] }))
      .reduce((acc: any, item) => {
        acc[item.id] = item.reel;
        return acc;
      }, {});

    SymbolClone.tn = new TransformNode(FCU_TN.clones);
    SymbolClone.tn.parent = ReelsCreator.tn;

    // Enabled until postCreate: the warm-up instances below render once first
    // (the morph-target fix that used to need every clone enabled).
    SymbolClone.poolTn = new TransformNode(`${FCU_TN.clones}_pool`);
    SymbolClone.poolTn.parent = SymbolClone.tn;

    const warmUp = new Set<string>();

    const fruit_values: Array<string> = Object.values(FCU_fruits);
    const rolal_values: Array<string> = Object.values(FCU_royals);
    const other_values: Array<string> = Object.values(FCU_other);

    for (let i = 0; i < ReelsCreator.symbolClonesData.length; i++) {
      const symbolCloneData = ReelsCreator.symbolClonesData[i];

      const { name: newName, reelType, x, y, z, scale } = symbolCloneData;

      const position = new Vector3(x, y, z);

      SymbolClone.clonesInitialPositions[newName] = { x, y, z, scale };

      const tn = new TransformNode(newName);

      tn.parent = SymbolClone.tn;
      tn.position = position;

      if (reelType === KumuReelType.BoosterBeltReel) {
        tn.scaling.setAll(scale);
      }

      tn.rotation.setAll(0);

      SymbolClone.clones[newName] = tn;

      [...fruit_values, VORTEX].forEach((symbol) => {
        if (!symbolInReels[symbol] === reelType || symbol === VORTEX) {
          return;
        }

        if (fruit_values.indexOf(symbol) !== -1) {
          // Fruits: instance attached on demand by showModel()
          const model = `${symbol}_movable`;
          if (!ModelCreator.isMeshLoaded(model)) return;

          SymbolClone.cloneModels[`${newName}_${model}`] = {
            slot: newName,
            model,
          };
          warmUp.add(model);

          const meshMovable = ModelCreator.getMeshReference(
            `${symbol}_movable`,
          );

          if (meshMovable.morphTargetManager) {
            const smileShapeKey = meshMovable.morphTargetManager.getTarget(0);

            if (smileShapeKey) {
              SymbolClone.morphTargets[symbol] = smileShapeKey;
            }
          }

          return;
        }

        // Vortex (skipped above since 887b60d; kept as before)
        const meshInstance = ModelCreator.getMeshInstance(`${symbol}`);
        meshInstance.position.y = -0.65;
        meshInstance.scaling.setAll(0);
        meshInstance.parent = tn;

        SymbolClone.clones[`${newName}_${symbol}`] = meshInstance;
      });

      [...rolal_values, ...other_values].forEach((symbol) => {
        let meshInstance;

        if (!symbolInReels[symbol] === reelType) {
          return;
        }

        if (ModelCreator.models[`${symbol}_exploded_main`]) {
          const tnClone = new TransformNode(`${symbol}`);
          tnClone.parent = tn;
          SymbolClone.clones[`${newName}_${symbol}`] = tnClone;

          ModelCreator.models[`${symbol}_exploded_main`]
            .getChildren()
            .forEach((child, index: number): void => {
              if (child instanceof Mesh) {
                child.material = ShaderCreator.getShader(SHADERS.workbench);

                meshInstance = child.createInstance(
                  `${symbol}_exploded_${index}`,
                );

                meshInstance.parent = tnClone;

                if (!SymbolClone.clonesExplosionParticles[symbol]) {
                  SymbolClone.clonesExplosionParticles[symbol] = [];
                }

                SymbolClone.clonesExplosionParticles[symbol].push(
                  meshInstance as unknown as Mesh,
                );
              }
            });
        } else if (ModelCreator.isMeshLoaded(symbol)) {
          // instance attached on demand by showModel()
          SymbolClone.cloneModels[`${newName}_${symbol}`] = {
            slot: newName,
            model: symbol,
          };
          warmUp.add(symbol);
        }
      });
    }

    // One instance per model, parked in the (still enabled) pool
    warmUp.forEach((model) => {
      SymbolClone.release(model, ModelCreator.getMeshInstance(model));
    });

    const box = CreateBox("ExplosionCenter", { size: 0.01 });
    box.position.x = -5.25;
    box.position.y = -8;
    box.position.z = 5;
    box.parent = SymbolClone.tn;
    box.setEnabled(false);

    Object.keys(SymbolClone.clonesExplosionParticles).forEach((key) => {
      SymbolClone.clonesExplosion[key] = new MeshExploderAdv(
        SymbolClone.clonesExplosionParticles[key],
        box,
        explosionDuration,
      );
    });
  }

  static async postCreate(): Promise<void> {
    return new Promise((resolve) => {
      gsap.delayedCall(0.1, () => {
        Object.keys(SymbolClone.clones).forEach((clone) => {
          SymbolClone.clones[clone].setEnabled(false);
        });

        SymbolClone.poolTn.setEnabled(false);

        resolve();
      });
    });
  }

  /** An instance of the model, reused from the pool or created on first need. */
  protected static acquire(model: string): InstancedMesh {
    return (
      SymbolClone.pool[model]?.pop() ?? ModelCreator.getMeshInstance(model)
    );
  }

  protected static release(model: string, instance: InstancedMesh): void {
    instance.parent = SymbolClone.poolTn;
    (SymbolClone.pool[model] ??= []).push(instance);
  }

  /** True if a clone (model or exploded holder) exists under this name. */
  protected static hasClone(cloneName: string): boolean {
    return Boolean(
      SymbolClone.clones[cloneName] || SymbolClone.cloneModels[cloneName],
    );
  }

  /** Shows a clone: gives its slot an instance of the model if it has none. */
  protected static showModel(cloneName: string): void {
    const holder = SymbolClone.clones[cloneName];
    if (holder) {
      holder.setEnabled(true);
      return;
    }

    const entry = SymbolClone.cloneModels[cloneName];
    if (!entry || SymbolClone.instances[cloneName]) return;

    const instance = SymbolClone.acquire(entry.model);
    instance.parent = SymbolClone.clones[entry.slot];
    SymbolClone.instances[cloneName] = instance;
  }

  /** Hides a clone and hands its instance back to the pool. */
  protected static hideModel(cloneName: string): void {
    SymbolClone.clones[cloneName]?.setEnabled(false);

    const instance = SymbolClone.instances[cloneName];
    if (instance) {
      SymbolClone.instances[cloneName] = undefined;
      SymbolClone.release(SymbolClone.cloneModels[cloneName].model, instance);
    }
  }

  static hasSymbolClone(position: IBabylonPosition, symbolId: string): boolean {
    const symbolCloneName = getSymbolCloneName(position, symbolId);

    return SymbolClone.hasClone(symbolCloneName);
  }

  static async showClone(
    position: IBabylonPosition,
    symbolId: string,
    explode = true,
    skipAnimation = false,
  ): Promise<void> {
    const symbolCloneName = getSymbolCloneName(position, symbolId);

    const symbolReelName = getSymbolReelNameFromPosition(position);

    if (explode && SymbolClone.clonesExplosion[symbolCloneName]) {
      SymbolClone.clonesExplosion[symbolCloneName].explode(0);
    }

    const reelClone = SymbolClone.clones[symbolReelName];
    const symbolCloneShown = `${symbolCloneName}${explode ? "" : "_movable"}`;

    if (reelClone && SymbolClone.hasClone(symbolCloneShown)) {
      const symbol =
        Symbol.symbolsPositions[getSymbolReelNameFromPosition(position)];

      // SymbolClone.tn.setEnabled(true);

      // console.log(symbolReelName);
      reelClone.setEnabled(true);

      // console.log(symbolCloneName);
      SymbolClone.showModel(symbolCloneShown);

      // try {
      // } catch (error) {
      //   console.log(Object.values(SymbolClone.clones));
      //   console.log(SymbolClone.clones);
      //   console.log(SymbolClone.clones[symbolCloneName]);
      //   console.log(error);

      //   throw error;
      // }

      SymbolClone.clonesVisible.push(symbolReelName, symbolCloneName);

      if (!skipAnimation) {
        if (["1", "2", "3", "4", "5", "6"].includes(symbolId)) {
          SymbolClone.animateFruit(symbolId);
        }
      }

      symbol.reset(true);
    }
  }

  static async hideClone(
    position: IBabylonPosition,
    symbolId: string,
  ): Promise<void> {
    const reelType = position.reelType;

    const symbolCloneName = getSymbolCloneName(position, symbolId);

    const symbolReelName = getSymbolReelNameFromPosition(position);

    if (SymbolClone.clonesExplosion[symbolCloneName]) {
      SymbolClone.clonesExplosion[symbolCloneName].explode(0);
    }

    const symbolCloneMovableName = `${symbolCloneName}_movable`;

    const reelClone = SymbolClone.clones[symbolReelName];

    const reelClonePosition =
      SymbolClone.clonesInitialPositions[symbolReelName];
    if (reelClone) {
      reelClone.scaling.setAll(
        reelType === KumuReelType.BoosterBeltReel ? BOOSTER_BELT_SCALE : 1,
      );
      reelClone.rotation.setAll(0);

      reelClone.position.x = reelClonePosition.x;
      reelClone.position.y = reelClonePosition.y;
      reelClone.position.z = reelClonePosition.z;

      reelClone.scaling.setAll(reelClonePosition.scale);

      reelClone.setEnabled(false);
      SymbolClone.hideModel(symbolCloneName);
      SymbolClone.hideModel(symbolCloneMovableName);

      for (let i = SymbolClone.clonesVisible.length - 1; i >= 0; i--) {
        if (
          SymbolClone.clonesVisible[i] === symbolReelName ||
          SymbolClone.clonesVisible[i] === symbolCloneName ||
          SymbolClone.clonesVisible[i] === symbolCloneMovableName
        ) {
          SymbolClone.clonesVisible.splice(i, 1);
        }
      }

      const sameFruitSuffix = `_${symbolId}_movable`;

      const sameFruitStillVisible = SymbolClone.clonesVisible.some((name) =>
        name.endsWith(sameFruitSuffix),
      );

      if (!sameFruitStillVisible) {
        SymbolClone.resetMorphTarget(symbolId);
      }

      if (!SymbolClone.clonesVisible.length) {
        // SymbolClone.tn.setEnabled(false);
      }
    }
  }

  static async cascadeClone(
    position: IBabylonPosition,
    symbolId: string,
    scale = 0,
    duration = ANIMATION_NORMAL,
    hide = true,
  ): Promise<void> {
    return new Promise((resolve) => {
      const symbolReelName = getSymbolReelNameFromPosition(position);

      const tn = SymbolClone.clones[symbolReelName];

      if (tn) {
        gsap.to(tn.rotation, {
          y: Math.PI * 6,
          duration,
          ease: "power1.inOut",
        });

        gsap.to(tn.rotation, {
          z: Math.PI / 3,
          duration,
          ease: CustomEase.create(
            "custom",
            "M0,0 C0.039,0.078 0.097,0.209 0.142,0.209 0.19,0.209 0.233,-0.2 0.3,-0.2 0.361,-0.2 0.382,0.173 0.447,0.173 0.505,0.173 0.537,-0.2 0.6,-0.2 0.657,-0.2 0.687,0.196 0.753,0.196 0.827,0.196 0.836,-0.228 0.9,-0.228 0.963,-0.226 1,0 1,0 ",
          ),
        });

        gsap.to(tn.scaling, {
          x: scale,
          y: scale,
          z: scale,
          duration: duration / 2,
          delay: duration / 2,
          ease: "power1.inOut",
          onComplete: () => {
            if (hide) {
              SymbolClone.hideClone(position, symbolId);
            }
          },
        });

        const vortex = SymbolClone.clones[`${symbolReelName}_${VORTEX}`];
        const vortexScale = 1.1;

        gsap.to(vortex.scaling, {
          x: vortexScale,
          y: vortexScale,
          z: vortexScale,
          duration,
          ease: CustomEase.create("custom", "M0,0 C0,1 1,1 1,0 "),
          onStart: () => {
            vortex.rotate(Vector3.Up(), Math.random() * Math.PI * 2);
            vortex.setEnabled(true);
          },
          onComplete: () => {
            vortex.setEnabled(false);

            resolve();
          },
        });
      }
    });
  }

  static async breakApartClone(
    position: IBabylonPosition,
    symbolId: string,
    duration = ANIMATION_NORMAL,
    hide = true,
  ): Promise<void> {
    return new Promise((resolve) => {
      const symbolName = getSymbolCloneName(position, symbolId);

      const easexplosion = SymbolClone.clonesExplosion[symbolName];

      if (easexplosion) {
        const data = { x: 0 };

        const onUpdateHandler = () => {
          easexplosion.explode(data.x);
        };

        gsap.to(data, {
          x: explosionDuration,
          duration,
          delay: 0,
          ease: "none",
          onUpdate: onUpdateHandler,
          onComplete: () => {
            if (hide) {
              SymbolClone.hideClone(position, symbolId);
            }
            easexplosion.explode(0);
            resolve();
          },
        });
      } else {
        resolve();
      }
    });
  }

  static async resetMorphTarget(symbolId: string): Promise<void> {
    const morphTarget = SymbolClone.morphTargets[symbolId];

    if (morphTarget) {
      gsap.killTweensOf(morphTarget);
      morphTarget.influence = 0;
    }
  }

  static async animateFruit(
    symbolId: string,
    duration: number = 0.7,
    delay: number = 0,
  ): Promise<void> {
    return new Promise((resolve) => {
      const morphTarget = SymbolClone.morphTargets[symbolId];

      if (!morphTarget) {
        resolve();
        return;
      }

      gsap.fromTo(
        morphTarget,
        { influence: 0 },
        {
          influence: 1,
          duration,
          delay,
          ease: CustomEase.create(
            "custom",
            "M0,0 C0.036,0.071 0.028,1.006 0.215,1.006 0.241,1.006 0.21,0.9 0.308,0.9 0.357,0.9 0.353,0.998 0.406,1.007 0.445,1.014 0.459,0.897 0.504,0.898 0.544,0.898 0.554,1.015 0.599,1.014 0.631,1.013 0.667,0.902 0.7,0.903 0.735,0.903 0.768,0.975 0.801,0.996 0.821,1.009 0.859,0.905 0.9,0.903 0.942,0.9 0.987,1 1,1 ",
          ),
          overwrite: true,
          immediateRender: true,
          onComplete: () => {
            resolve();
          },
        },
      );
    });
  }

  // Animations

  static async animateToTarget(
    position: IBabylonPosition,
    symbolId: string,
    target: Vector3 | IVector3Like,
    scale = 1,
    duration = ANIMATION_NORMAL,
    offset?: Vector3 | IVector3Like,
    ease: string | EaseFunction = "power1.inOut",
    easeScale: string | EaseFunction = "power1.inOut",
    delay = 0,
    hide = true,
  ): Promise<void> {
    return new Promise((resolve) => {
      const symbolReelName = getSymbolReelNameFromPosition(position);

      const tn = SymbolClone.clones[symbolReelName];

      if (tn) {
        if (offset) {
          // Smooth quadratic Bezier from A to B that passes exactly through
          // C = midpoint(A, B) + offset (at curve parameter 0.5).
          // Control point P = 2C - (A + B) / 2 makes B(0.5) = C.
          const from = tn.position.clone();
          const to = new Vector3(target.x, target.y, target.z);
          const viaPoint = Vector3.Lerp(from, to, 0.5).add(
            new Vector3(offset.x, offset.y, offset.z),
          );
          const control = viaPoint
            .scale(2)
            .subtract(Vector3.Lerp(from, to, 0.5));

          const proxy = { t: 0 };

          gsap.to(proxy, {
            t: 1,
            duration,
            delay,
            ease,
            onUpdate: () => {
              const u = proxy.t;
              const v = 1 - u;
              tn.position.set(
                v * v * from.x + 2 * v * u * control.x + u * u * to.x,
                v * v * from.y + 2 * v * u * control.y + u * u * to.y,
                v * v * from.z + 2 * v * u * control.z + u * u * to.z,
              );
            },
          });
        } else {
          gsap.to(tn.position, {
            x: target.x,
            y: target.y,
            z: target.z,
            duration,
            delay,
            ease,
          });
        }

        gsap.to(tn.scaling, {
          x: scale,
          y: scale,
          z: scale,
          duration,
          delay,
          ease: easeScale,
          onComplete: () => {
            if (hide) {
              SymbolClone.hideClone(position, symbolId);
            }

            resolve();
          },
        });
      }
    });
  }
}
