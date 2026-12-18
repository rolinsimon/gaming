import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { InstancedMesh } from "@babylonjs/core/Meshes/instancedMesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

import {
  IBabylonPosition,
  KumuReelType,
} from "@kumu/components/reels/reels-props";

import {
  getSymbolPositionFromXandY,
  ReelsCreator,
} from "@3d/creators/reels-creator";
import {
  getSymbolReelName,
  getSymbolReelNameFromPosition,
} from "@3d/utils/getSymbolNames";
import {
  FCU_fruits,
  FCU_other,
  FCU_royals,
  ModelCreator,
} from "@3d/creators/model-creator";
import { ANIMATION_FASTER } from "@3d/creators/animation-creator";
import { Explosion } from "./Explosion";
import { ParticlePool } from "./ParticlePool";
import { FCU_TN } from "@3d/babylon-types";

const highlightPSIds: string[] = ["BH", "CH"];

/** Particle file per highlight id. The effects are pooled: only symbols that
 * show one hold it, instead of every symbol owning both. */
const HIGHLIGHT_PS_FILES: Record<string, string> = {
  BH: "symbol_black_hole.json",
  CH: "symbol_fire.json",
};

/** Effects built per file at load: covers the booster-belt window. More are
 * built on demand if ever needed (ParticlePool.peak shows the real need). */
const HIGHLIGHT_PS_PREWARM = 6;

export class Symbol {
  static symbols: Record<number, Symbol> = {};

  static symbolsPositions: Record<string, Symbol> = {};

  static symbolsSpinning: boolean = false;

  static tn: TransformNode;

  /** Parked (unused) instances per model, under a disabled node below Symbol.tn
   * so they stay in applyQuality's symbol set (clip, G-buffer) while hidden. */
  protected static poolTn: TransformNode;
  protected static pool: Record<string, InstancedMesh[]> = {};

  protected uid: number;

  protected symbolTn: TransformNode;
  protected active: string = "";
  /** One holder node per model (keeps its own transform, as before); it only
   * holds an instance while the model is shown. */
  protected meshes: Record<string, TransformNode | InstancedMesh> = {};
  protected meshKeys: string[] = [];
  protected instances: Record<string, InstancedMesh | undefined> = {};

  protected reelType: KumuReelType;
  protected reelIndex: number;
  protected symbolIndex: number;

  protected highlightPS: Record<string, Explosion | undefined> = {};
  protected highlightPSStarted: Record<string, boolean> = {};

  protected symbolRemoved: boolean = false;

  static create = async (): Promise<void> => {
    const tn = new TransformNode(FCU_TN.symbols);
    tn.parent = ReelsCreator.tn;

    Symbol.tn = tn;

    const poolTn = new TransformNode(`${FCU_TN.symbols}_pool`);
    poolTn.parent = tn;
    poolTn.setEnabled(false);
    Symbol.poolTn = poolTn;

    // Prewarm: one parked instance per model, so applyQuality (run after this)
    // sets every source up with the clip material at load. Without it, the first
    // instance of a model was drawn unclipped for one frame (the source still had
    // the unclipped look, e.g. from SymbolClone's warm-up instances).
    [
      ...Object.values(FCU_fruits),
      ...Object.values(FCU_royals),
      ...Object.values(FCU_other),
    ].forEach((key: string) => {
      if (ModelCreator.isMeshLoaded(key))
        Symbol.release(key, ModelCreator.getMeshInstance(key, true));
    });

    await Promise.all(
      Object.values(HIGHLIGHT_PS_FILES).map((url) =>
        ParticlePool.get(url).prewarm(HIGHLIGHT_PS_PREWARM),
      ),
    );
  };

  /** Set to applyQuality's add: registers an instance made after load in the
   * same frame (clip, G-buffer, glow) instead of on the next one. */
  static onInstanceCreated?: (meshes: InstancedMesh[]) => void;

  /** An instance of the model under parent, reused from the pool or created on first need. */
  protected static acquire(key: string, parent: TransformNode): InstancedMesh {
    const pooled = Symbol.pool[key]?.pop();
    // freeze = true: only _freeze() runs. Do NOT re-enable freezeWorldMatrix()
    // in optimiseMeshes: pooled instances move between holders and would render
    // at their old position.
    const instance = pooled ?? ModelCreator.getMeshInstance(key, true);
    instance.parent = parent;
    if (!pooled) Symbol.onInstanceCreated?.([instance]);
    return instance;
  }

  protected static release(key: string, instance: InstancedMesh): void {
    instance.parent = Symbol.poolTn;
    (Symbol.pool[key] ??= []).push(instance);
  }

  /** Shows a model's holder, giving it an instance if it has none. */
  protected show(key: string): void {
    const holder = this.meshes[key];
    if (!holder) return;

    if (!this.instances[key]) {
      this.instances[key] = Symbol.acquire(key, holder);
    }

    holder.setEnabled(true);
  }

  /** Hides a model's holder and hands its instance back to the pool. */
  protected hide(key: string): void {
    this.meshes[key]?.setEnabled(false);

    const instance = this.instances[key];
    if (instance) {
      this.instances[key] = undefined;
      Symbol.release(key, instance);
    }
  }

  constructor(uid: number) {
    this.uid = uid;

    this.symbolTn = new TransformNode(`symbol_${uid}`);
    this.symbolTn.parent = Symbol.tn;

    const fruit_keys: Array<string> = Object.values(FCU_fruits);
    const rolal_keys: Array<string> = Object.values(FCU_royals);
    const other_keys: Array<string> = Object.values(FCU_other);

    // Holders only; instances are attached on demand by show()
    [...fruit_keys, ...rolal_keys, ...other_keys].forEach((key) => {
      if (!ModelCreator.isMeshLoaded(key)) return;

      const meshTn = new TransformNode(key);
      meshTn.parent = this.symbolTn;
      meshTn.setEnabled(false);

      this.meshes[key] = meshTn;
    });

    Symbol.symbols[uid] = this;

    this.meshKeys = Object.keys(this.meshes);
  }

  public setActive(symbolId: string): void {
    if (this.active !== symbolId) {
      this.active = symbolId;

      this.meshKeys.forEach((key) => {
        if (key !== symbolId) this.hide(key);
      });

      if (this.meshes[symbolId]) {
        this.show(symbolId);
        /*
        if (['R', 'X', 'Y', 'Z'].includes(symbolId)) {
          this.meshes[symbolId].getChildMeshes(true).forEach((mesh) => {
            if (mesh.name.includes('Fcu')) {
              mesh.setEnabled(false);
            } else {
              mesh.setEnabled(true);
            }
          });
        }
        */
      }
    }
  }

  static async setActiveSymbol(
    symbolId: string,
    reelType: KumuReelType,
    reelIndex: number,
    symbolIndex: number,
  ): Promise<Symbol | undefined> {
    const symbol =
      Symbol.symbolsPositions[
        getSymbolReelName(reelType, reelIndex, symbolIndex)
      ];

    if (symbol) {
      symbol.setActive(symbolId);

      if (symbolId === "0") {
        highlightPSIds.forEach((id) => {
          symbol.stopPS(id);
        });
      }

      return symbol;
    }
  }

  public update(
    position: IBabylonPosition,
    symbolId: string,
    positionX: number,
    positionY: number,
  ) {
    const { reelType, reelIndex, symbolIndex } = position;

    this.reelType = reelType;
    this.reelIndex = reelIndex;
    this.symbolIndex = symbolIndex;

    // // ??
    // const isBB = reelType === KumuReelType.BoosterBeltReel;

    // if (isBB) {
    //   this.symbolTn.scaling.setAll(BOOSTER_BELT_SCALE);
    // } else {
    //   this.symbolTn.scaling.setAll(1);
    // }

    this.setActive(symbolId);

    if (this.symbolTn) {
      const { x, y, z, scale } = getSymbolPositionFromXandY(
        reelType,
        positionX,
        positionY,
      );

      // ??
      this.symbolTn.position.x = x;
      this.symbolTn.position.y = y;
      this.symbolTn.position.z = z;
      this.symbolTn.scaling.setAll(scale);
    }

    // ?? performance check and hide symbols

    // if (
    //   this.symbolTn.position.x > 1 ||
    //   this.symbolTn.position.x < -9 ||
    //   this.symbolTn.position.z > 10
    // ) {
    //   // this.tn.setEnabled(false);
    // } else {
    //   this.symbolTn.setEnabled(true);
    // }
  }

  protected startPS(psId: string): void {
    const url = HIGHLIGHT_PS_FILES[psId];
    if (!url || this.highlightPSStarted[psId]) return;

    this.highlightPSStarted[psId] = true;

    const explosion = ParticlePool.get(url).acquire(this.symbolTn);
    this.highlightPS[psId] = explosion;
    explosion.start();
  }

  protected stopPS(psId: string): void {
    if (!this.highlightPSStarted[psId]) return;

    this.highlightPSStarted[psId] = false;

    const explosion = this.highlightPS[psId];
    this.highlightPS[psId] = undefined;

    if (explosion) {
      // black hole clears at once; fire fades, then goes back to the pool
      ParticlePool.get(HIGHLIGHT_PS_FILES[psId]).release(
        explosion,
        psId === "BH",
      );
    }
  }

  protected stopAllPS(): void {
    highlightPSIds.forEach((id) => {
      this.stopPS(id);
    });
  }

  public checkParticleEffect(symbolId: string): void {
    const hasParticles =
      symbolId === "BH" ||
      symbolId === "CH5" ||
      symbolId === "CH10" ||
      symbolId === "CH25";

    const psId = symbolId?.substring(0, 2);

    if (hasParticles) {
      // console.log('Mike', symbolId);

      // Stoping PS
      if (
        !this.symbolRemoved &&
        this.symbolTn.position.x < 5.7 &&
        this.symbolTn.position.x > -1
      ) {
        this.startPS(psId);
      } else {
        this.stopPS(psId);
      }
    } else {
      this.stopPS(psId);
    }
  }

  public getActive(): string {
    return this.active;
  }

  public getActiveMesh(): TransformNode | InstancedMesh {
    return this.meshes[this.active];
  }

  public getTNPosition(): Vector3 {
    return this.symbolTn.position.clone();
  }
  public getUID(): number {
    return this.uid;
  }

  public remove() {
    // Mike stops its PS to start again after remove animation is triggered
    this.symbolRemoved = true;
    this.stopAllPS();
  }

  public resetForced() {
    this.active = "";
    this.symbolRemoved = false;
    this.stopAllPS();
  }

  public reset(soft = false, event: any = undefined) {
    const symbolId = event && event.symbolId ? event.symbolId : undefined;

    if (!soft) {
      this.active = "";
    }

    this.stopAllPS();

    // const defaultRotation = getSymbolRotationQuaterion(false);
    this.meshKeys.forEach((key) => {
      const mesh = this.meshes[key];
      mesh.position.setAll(0);
      mesh.rotation.setAll(0);
      // mesh.rotationQuaternion.copyFrom(defaultRotation);
      mesh.scaling.setAll(1);

      if (symbolId && key === symbolId) return;

      this.hide(key);
    });
  }

  public async scaleDown(
    scale = 0,
    duration = ANIMATION_FASTER,
    ease = "none",
  ): Promise<void> {
    const mesh = this.meshes[this.active];

    if (mesh) {
      return new Promise((resolve: () => void) => {
        gsap.to(mesh.scaling, {
          x: scale,
          y: scale,
          z: scale,
          duration,
          delay: 0,
          ease,
          onStart: () => {
            this.remove();
          },
          onComplete: () => {
            resolve();
          },
        });
      });
    }
  }

  static async scaleDownSymbol(
    position: IBabylonPosition,
    scale = 0,
    duration = ANIMATION_FASTER,
    ease = "none",
  ): Promise<void> {
    const symbol =
      Symbol.symbolsPositions[getSymbolReelNameFromPosition(position)];

    if (symbol) {
      //?? remove await
      await symbol.scaleDown(scale, duration, ease);
    }
  }

  static setPosition(
    uid: number,
    symbolId: string,
    x: number,
    y: number,
    position: IBabylonPosition,
  ): void {
    let symbol = Symbol.symbols[uid];

    if (!symbol) {
      symbol = new Symbol(uid);
    }

    Symbol.symbolsPositions[getSymbolReelNameFromPosition(position)] = symbol;

    // if (symbolId === "M" && symbol.active === "0") {
    //   return;
    // }

    // console.log(reelType, reelIndex, symbolIndex, x, y);

    symbol.update(position, symbolId, x, y);

    const { reelType } = position;

    if (reelType === KumuReelType.BoosterBeltReel) {
      symbol.checkParticleEffect(symbolId);
    }
  }
}
