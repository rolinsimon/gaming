import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { IParticleSystem } from "@babylonjs/core/Particles/IParticleSystem";
import { ParticleInputBlock } from "@babylonjs/core/Particles/Node/Blocks/particleInputBlock";
import { NodeParticleSystemSet } from "@babylonjs/core/Particles/Node/nodeParticleSystemSet";
import { ParticleSystemSet } from "@babylonjs/core/Particles/particleSystemSet";

import { registry } from "@kumu/registry/registry";
import { AssetService } from "@kumu/services/assets/asset-service";

import { SceneCreator } from "@3d/creators/scene-creator";
import { TextureCreator } from "@3d/creators/texture-creator";

// Particles position
// X - Depth / +BACKWARDS, -FORWARDS
// Y - Height / +UP, -DOWN
// Z - Width / -LEFT, +RIGHT

/** Longest wait for particles to fade before a stop counts as idle anyway. */
const IDLE_TIMEOUT_SECONDS = 5;

export class Explosion {
  /** Parsed particle JSON per url: fetched and parsed once, built many times. */
  protected static jsonCache = new Map<string, Promise<any>>();

  static loadJson(url: string): Promise<any> {
    let json = Explosion.jsonCache.get(url);
    if (!json) {
      json = fetch(url).then((response) => {
        if (!response.ok) {
          throw new Error(`[Explosion] ${response.status} ${url}`);
        }
        return response.json();
      });
      // a failed request may be retried later
      json.catch(() => Explosion.jsonCache.delete(url));
      Explosion.jsonCache.set(url, json);
    }
    return json;
  }

  protected name: string;
  protected url: string;

  protected tn: TransformNode;

  protected position: Vector3;
  protected rotation: Vector3;

  protected exploading = false;

  protected initialized = false;
  protected pendingStart = false;

  protected npe: NodeParticleSystemSet;
  protected particleSystemSet: ParticleSystemSet;
  protected pendingValues = new Map<string | number, any>();
  protected initialParticleCounts: number[] = [];

  constructor(
    name: string,
    url: string,
    position: Vector3 = Vector3.Zero(),
    rotation: Vector3 = Vector3.Zero(),
  ) {
    this.name = name;
    this.url = url;

    this.position = position;
    this.rotation = rotation;
  }

  public async create(npeJsonObject: any = undefined): Promise<void> {
    const tn = new TransformNode(this.name);
    tn.position = this.position;

    this.tn = tn;

    const assetService = registry.getService(AssetService);

    const particleSystemUrl = assetService.cgiSrc(this.url);

    const npe = NodeParticleSystemSet.Parse(
      npeJsonObject ?? (await Explosion.loadJson(particleSystemUrl)),
    );
    npe.name = this.name;

    this.npe = npe;

    this.pendingValues.forEach((value, nameOrId) =>
      this.applyValue(nameOrId, value),
    );
    this.pendingValues.clear();

    const particleSystemSet = await npe.buildAsync(SceneCreator.scene);

    particleSystemSet.systems.forEach((system) => {
      this.initialParticleCounts.push(system.manualEmitCount);

      // @ts-expect-error: Intentional error to ignore type mismatch
      system.emitter = this.tn;

      if (!system.particleTexture) {
        system.particleTexture = TextureCreator.textures.flare;
      }

      // @ts-expect-error: Intentional error to ignore type mismatch
      system.emitter.rotation = this.rotation;
    });

    this.particleSystemSet = particleSystemSet;

    this.initialized = true;

    if (this.pendingStart) {
      this.pendingStart = false;
      this.start();
    }
  }

  public setValue(nameOrId: string | number, value: any): void {
    if (this.npe) {
      this.applyValue(nameOrId, value);
    } else {
      this.pendingValues.set(nameOrId, value);
    }
  }

  protected applyValue(nameOrId: string | number, value: any): void {
    const block =
      typeof nameOrId === "number"
        ? this.npe.getBlockByPredicate((b) => b.uniqueId === nameOrId)
        : this.npe.getBlockByName(nameOrId);

    if (block instanceof ParticleInputBlock) {
      block.value = value;
    } else {
      console.warn(
        `Explosion "${this.name}": input block "${nameOrId}" not found`,
      );
    }
  }

  public scale(scale: number): void {
    this.tn.scaling.setAll(scale);
  }

  public parent(parent: TransformNode): void {
    this.tn.parent = parent;
  }

  public explode(): void {
    if (this.initialized) {
      this.exploading = true;

      this.particleSystemSet.systems.forEach(
        (system: IParticleSystem, index) => {
          system.reset();
          system.manualEmitCount = this.initialParticleCounts[index];
        },
      );

      this.particleSystemSet.start();

      gsap.delayedCall(0.1, () => {
        this.particleSystemSet.systems.forEach((system) => {
          system.stop();
        });
      });

      gsap.delayedCall(1, () => {
        this.exploading = false;
      });
    }
  }

  public start(durationSecounds = 0, resolveSecounds = 0): Promise<void> {
    return new Promise((resolve) => {
      if (!this.initialized) {
        this.pendingStart = true;
        return;
      }

      if (this.initialized && !this.exploading) {
        this.exploading = true;

        this.particleSystemSet.systems.forEach(
          (system: IParticleSystem, index) => {
            system.reset();
            system.manualEmitCount = this.initialParticleCounts[index];
          },
        );

        this.particleSystemSet.start();
      }

      if (durationSecounds) {
        gsap.delayedCall(durationSecounds, () => {
          this.stop();
        });

        gsap.delayedCall(
          resolveSecounds ? resolveSecounds : durationSecounds,
          () => {
            resolve();
          },
        );
      } else {
        resolve();
      }
    });
  }

  public stop(reset = false): void {
    this.pendingStart = false;

    if (this.initialized && this.exploading) {
      this.particleSystemSet.systems.forEach((system) => {
        system.stop();
        if (reset) {
          system.reset();
        }
      });

      this.exploading = false;
    }
  }

  /** Resolves once no particle is alive (stopped systems fade out first).
   * After IDLE_TIMEOUT_SECONDS the systems are reset and it resolves anyway. */
  public whenIdle(): Promise<void> {
    const alive = (): boolean =>
      !!this.particleSystemSet?.systems.some(
        (system) => system.getActiveCount() > 0,
      );

    if (!this.initialized || !alive()) return Promise.resolve();

    return new Promise((resolve) => {
      const scene = SceneCreator.scene;
      const finish = (): void => {
        observer.remove();
        timeout.kill();
        resolve();
      };
      const observer = scene.onAfterRenderObservable.add(() => {
        if (!alive()) finish();
      });
      const timeout = gsap.delayedCall(IDLE_TIMEOUT_SECONDS, () => {
        this.particleSystemSet?.systems.forEach((system) => system.reset());
        finish();
      });
    });
  }

  public dispose(): void {
    this.particleSystemSet.dispose();
    this.particleSystemSet = undefined;

    this.npe?.dispose();
    this.npe = undefined;
    this.pendingValues.clear();

    this.position = undefined;
    this.rotation = undefined;
    this.initialParticleCounts = undefined;

    this.name = undefined;
    this.url = undefined;

    this.tn.dispose();
    this.tn = undefined;
  }
}
