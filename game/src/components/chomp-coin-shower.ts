import gsap from 'gsap';
import { Container, Particle, ParticleContainer, Texture } from 'pixi.js';

import { AlohaCanvas } from '@kumu/core-enums';
import { registry } from '@kumu/registry/registry';
import { AssetService } from '@kumu/services/assets/asset-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import { randomRangeFloat } from '@kumu/utils';

const COIN_ATLAS = 'static-symbols';
const COIN_ANIMATION = 'aloha-coin';

/** Coin size: a share of `size`, which is relative to the 128 unit frame. */
const COIN_SCALE = { size: 0.55, min: 0.4, max: 0.6 };
const COIN_FPS = { min: 14, max: 24 };
const COIN_SPIN = 4;
const COIN_MAX_AGE = 6;

/**
 * Motion is in multiples of the visible height, so the shower fills portrait
 * and landscape alike. Gravity of 2 heights/s² puts a launch speed of
 * 2·√h heights/s at an apex h heights up.
 */
const GRAVITY = 2;

const CENTRE_BURST = {
  count: 45,
  countPerTier: 20,
  speed: { min: 0.6, max: 1.3 },
};
/** Upward kick on centre burst coins, so the burst fans up before it falls. */
const CENTRE_LIFT = 0.45;

const CORNER_BURST = { count: 14, countPerTier: 8 };
/** Fountain coins per second per corner, at the first tier and added per tier. */
const FOUNTAIN_RATE = { base: 9, perTier: 7 };
/** Apex height, in visible heights, at the first tier and added per tier. */
const FOUNTAIN_APEX = { min: 0.3, max: 0.5, perTier: 0.06, cap: 0.92 };
/** Launch angle from straight up, towards the middle of the screen. */
const FOUNTAIN_ANGLE = { min: 0.15, max: 0.6 };

const MAX_COINS = 900;

interface IViewRect {
  left: number;
  top: number;
  right: number;
  bottom: number;
  height: number;
}

interface ICoin {
  particle: Particle;
  vx: number;
  vy: number;
  spin: number;
  fps: number;
  phase: number;
  age: number;
}

type Corner = 'left' | 'right';

/**
 * Coin shower for the big win board: a burst from the board centre at each
 * tier, and a fountain in each bottom corner that bursts and gets stronger
 * with each tier. Coins in the air finish falling after the shower stops.
 */
export class ChompCoinShower {
  private readonly container: ParticleContainer;
  private readonly textures: Texture[];
  private readonly origin: () => { x: number; y: number };
  private coins: ICoin[] = [];
  /** Fountain tier; -1 while the fountains are off. */
  private level = -1;
  private readonly owed: Record<Corner, number> = { left: 0, right: 0 };
  private destroyWhenEmpty = false;
  private readonly onTick = (_time: number, deltaMs: number): void =>
    this.update(Math.min(deltaMs / 1000, 0.05));

  /**
   * @param origin - burst centre, in `layer` space
   */
  constructor(layer: Container, origin: () => { x: number; y: number }) {
    this.textures = coinTextures();
    this.origin = origin;
    this.container = new ParticleContainer({
      label: 'big-win-coins',
      dynamicProperties: {
        position: true,
        rotation: true,
        vertex: true,
        uvs: true,
        color: false,
      },
    });
    this.container.eventMode = 'none';
    layer.addChild(this.container);
    gsap.ticker.add(this.onTick);
  }

  /** Bursts from the centre and both corners, and steps the fountains up to `tier`. */
  public burst(tier: number): void {
    if (
      this.textures.length === 0 ||
      this.destroyWhenEmpty ||
      !this.container.parent
    ) {
      return;
    }
    const view = this.viewRect();
    const centre = this.origin();
    const centreCount = CENTRE_BURST.count + CENTRE_BURST.countPerTier * tier;
    for (let i = 0; i < centreCount; i++) {
      const angle = randomRangeFloat(0, Math.PI * 2);
      const speed =
        randomRangeFloat(CENTRE_BURST.speed.min, CENTRE_BURST.speed.max) *
        view.height;
      this.spawn(
        centre.x,
        centre.y,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed - CENTRE_LIFT * view.height,
      );
    }
    const cornerCount = CORNER_BURST.count + CORNER_BURST.countPerTier * tier;
    for (let i = 0; i < cornerCount; i++) {
      this.spawnFromCorner('left', view, tier + 1);
      this.spawnFromCorner('right', view, tier + 1);
    }
    this.level = Math.max(this.level, tier);
  }

  /** Stops the fountains; the shower removes itself once the last coin lands. */
  public stop(): void {
    this.level = -1;
    this.destroyWhenEmpty = true;
    if (this.coins.length === 0) {
      this.destroy();
    }
  }

  public destroy(): void {
    if (this.container.destroyed) {
      return;
    }
    gsap.ticker.remove(this.onTick);
    this.coins = [];
    this.container.destroy();
  }

  private update(dt: number): void {
    if (this.level >= 0) {
      const view = this.viewRect();
      const rate = FOUNTAIN_RATE.base + FOUNTAIN_RATE.perTier * this.level;
      (['left', 'right'] as Corner[]).forEach((corner) => {
        this.owed[corner] += rate * dt;
        for (; this.owed[corner] >= 1; this.owed[corner]--) {
          this.spawnFromCorner(corner, view, this.level);
        }
      });
    }
    if (this.coins.length === 0) {
      return;
    }

    const view = this.viewRect();
    const gravity = GRAVITY * view.height;
    const floor = view.bottom + view.height * 0.1;
    const frames = this.textures.length;
    let culled = false;
    this.coins = this.coins.filter((coin) => {
      coin.age += dt;
      coin.vy += gravity * dt;
      const { particle } = coin;
      particle.x += coin.vx * dt;
      particle.y += coin.vy * dt;
      particle.rotation += coin.spin * dt;
      particle.texture =
        this.textures[Math.floor(coin.phase + coin.age * coin.fps) % frames];
      const alive =
        coin.age < COIN_MAX_AGE && (coin.vy < 0 || particle.y < floor);
      culled ||= !alive;
      return alive;
    });
    if (culled) {
      this.container.particleChildren = this.coins.map((coin) => coin.particle);
      this.container.update();
    }
    if (this.destroyWhenEmpty && this.coins.length === 0) {
      this.destroy();
    }
  }

  private spawnFromCorner(corner: Corner, view: IViewRect, tier: number): void {
    const apex = Math.min(
      FOUNTAIN_APEX.cap,
      randomRangeFloat(FOUNTAIN_APEX.min, FOUNTAIN_APEX.max) +
        FOUNTAIN_APEX.perTier * tier,
    );
    const speed = 2 * Math.sqrt(apex) * view.height;
    const lean =
      randomRangeFloat(FOUNTAIN_ANGLE.min, FOUNTAIN_ANGLE.max) *
      (corner === 'left' ? 1 : -1);
    this.spawn(
      corner === 'left' ? view.left : view.right,
      view.bottom,
      Math.sin(lean) * speed,
      -Math.cos(lean) * speed,
    );
  }

  private spawn(x: number, y: number, vx: number, vy: number): void {
    if (this.coins.length >= MAX_COINS) {
      return;
    }
    const scale =
      COIN_SCALE.size * randomRangeFloat(COIN_SCALE.min, COIN_SCALE.max);
    const phase = randomRangeFloat(0, this.textures.length);
    const particle = new Particle({
      texture: this.textures[Math.floor(phase)],
      x,
      y,
      scaleX: scale,
      scaleY: scale,
      anchorX: 0.5,
      anchorY: 0.5,
      rotation: randomRangeFloat(-Math.PI, Math.PI),
    });
    this.container.addParticle(particle);
    this.coins.push({
      particle,
      vx,
      vy,
      spin: randomRangeFloat(-COIN_SPIN, COIN_SPIN),
      fps: randomRangeFloat(COIN_FPS.min, COIN_FPS.max),
      phase,
      age: 0,
    });
  }

  /** The canvas, including the area outside the design frame, in layer space. */
  private viewRect(): IViewRect {
    const layer = this.container.parent;
    const size = registry
      .getService(CanvasService)
      .getSize(AlohaCanvas.canvasGame);
    const topLeft = layer.toLocal({ x: 0, y: 0 });
    const bottomRight = layer.toLocal({ x: size.width, y: size.height });
    return {
      left: topLeft.x,
      top: topLeft.y,
      right: bottomRight.x,
      bottom: bottomRight.y,
      height: bottomRight.y - topLeft.y,
    };
  }
}

function coinTextures(): Texture[] {
  return (
    registry
      .getService(AssetService)
      .getAnimationFromAtlas(COIN_ANIMATION, COIN_ATLAS) ?? []
  );
}
