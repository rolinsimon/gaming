import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

import { Explosion } from "./Explosion";

/**
 * Reusable particle effects of one file (url): built on demand, never
 * disposed. acquire() hands out an idle effect (or builds one), release()
 * stops it and takes it back once its particles have faded, so a reused
 * effect never drags live particles to its next parent.
 */
export class ParticlePool {
  protected static pools = new Map<string, ParticlePool>();

  /** The pool for one particle file, created on first use. */
  static get(url: string): ParticlePool {
    let pool = ParticlePool.pools.get(url);
    if (!pool) {
      pool = new ParticlePool(url);
      ParticlePool.pools.set(url, pool);
    }
    return pool;
  }

  protected readonly url: string;
  protected readonly root: TransformNode;
  protected idle: Explosion[] = [];
  protected size = 0;
  protected inUse = 0;

  /** Highest number of effects handed out at once (to size prewarm). */
  peak = 0;

  protected constructor(url: string) {
    this.url = url;
    this.root = new TransformNode(`ParticlePool_${url}`);
  }

  /** Builds effects up front so the first uses don't wait for a build. */
  async prewarm(count: number): Promise<void> {
    const builds: Promise<void>[] = [];
    while (this.size < count) {
      const explosion = this.build();
      builds.push(
        explosion.create().then(() => {
          explosion.parent(this.root);
          this.idle.push(explosion);
        }),
      );
    }
    await Promise.all(builds);
  }

  /** An idle effect parented to `parent`, or a new one (it starts when built). */
  acquire(parent: TransformNode): Explosion {
    const explosion = this.idle.pop() ?? this.buildAndCreate();
    explosion.parent(parent);

    this.inUse++;
    this.peak = Math.max(this.peak, this.inUse);

    return explosion;
  }

  /** Stops the effect; it returns to the pool once its particles have faded
   * (at once with reset = true). */
  release(explosion: Explosion, reset = false): void {
    explosion.stop(reset);
    this.inUse--;

    explosion.whenIdle().then(() => {
      explosion.parent(this.root);
      this.idle.push(explosion);
    });
  }

  protected build(): Explosion {
    this.size++;
    return new Explosion(`ParticlePool_${this.url}_${this.size}`, this.url);
  }

  protected buildAndCreate(): Explosion {
    const explosion = this.build();
    explosion.create();
    explosion.parent(this.root);
    return explosion;
  }
}
