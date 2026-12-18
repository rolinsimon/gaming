// import { DeepPartial } from '@kumu/global/types/deep-partial';
//
// import { randomRangeFloat } from '@kumu/utils';
// import { deepMerge } from '@kumu/utils';
// import {
//   KumuParticle,
//   KumuParticleContainer,
// } from '@kumu/services/particle';
// import { CanvasService, KumuServices, Services } from '@kumu/services';

// export interface IKumuParticleEmitterProps {
//   label: string;
//   // container: KumuParticleContainer;
//   emit: boolean;
//   anim: {
//     textures: PIXI.Texture[];
//     fps: number;
//   };
//   spawn: {
//     frequency: number;
//     lifeSpan: number;
//     speed: {
//       min: {
//         x: number;
//         y: number;
//       };
//       max: {
//         x: number;
//         y: number;
//       };
//     };
//     rotation: {
//       min: number;
//       max: number;
//     };
//     rect: {
//       x: number;
//       y: number;
//       width: number;
//       height: number;
//     };
//     scaling: {
//       duration: number;
//       from: {
//         x: number;
//         y: number;
//       };
//       to: {
//         x: number;
//         y: number;
//       };
//     };
//   };
// }

// export class KumuParticleEmitter {
//   protected properties: IKumuParticleEmitterProps;
//   protected container: KumuParticleContainer;
//   protected lastSpawn: number;
//   protected emitting: boolean;
//   protected particles: KumuParticle[] = [];
//   private ticker: gsap.Ticker;
//   private callback: gsap.TickerCallback;

//   constructor(
//     props: IKumuParticleEmitterProps,
//     container: KumuParticleContainer
//   ) {
//     this.properties = props;
//     this.container = container;
//     this.emitting = this.properties.emit;
//     this.lastSpawn = 0;

//     this.ticker = registry.getService(CanvasService).getTicker();
//     this.callback = (elapsed: number) => this.update(elapsed);
//     this.ticker.add(this.callback);
//   }

//   public emit(emit: boolean): void {
//     this.emitting = emit;
//   }

//   public modifyProperties(props: DeepPartial<IKumuParticleEmitterProps>): void {
//     this.properties = deepMerge(this.properties, props);
//   }

//   public setSpawnFrequency(frequency: number): void {
//     this.properties.spawn.frequency = frequency;
//   }

//   public setSpawnPositionX(newX: number): KumuParticleEmitter {
//     this.properties.spawn.rect.x = newX;
//     return this;
//   }
//   public setSpawnSpeedX(minX: number, maxX: number): KumuParticleEmitter {
//     this.properties.spawn.speed.min.x = minX;
//     this.properties.spawn.speed.max.x = maxX;
//     return this;
//   }

//   public clear(): void {
//     this.emit(false);
//     this.particles.forEach((particle: KumuParticle) => {
//       this.container.removeParticle(particle);
//     });
//     this.particles = [];
//     this.ticker.remove(this.callback);
//   }

//   protected update(elapsed: number): void {
//     if (this.emitting) {
//       this.spawnNewParticles(elapsed);
//     }
//     this.updateParticles(elapsed);
//     this.container.update();
//   }

//   protected updateParticles(elapsed: number): void {
//     this.particles.forEach((particle: KumuParticle, index: number) => {
//       particle.update(elapsed, this.container);
//       if (elapsed - particle.createdAt > this.properties.spawn.lifeSpan) {
//         this.particles.splice(index, 1);
//         this.container.removeParticle(particle);
//       }
//     });
//   }

//   protected spawnNewParticles(elapsed: number): void {
//     const { textures, fps } = this.properties.anim;
//     const { rect, frequency, scaling, rotation, speed } = this.properties.spawn;

//     if (elapsed - this.lastSpawn >= frequency) {
//       const particle = new KumuParticle({
//         textures,
//         texture: textures[0],
//         x: randomRangeFloat(rect.x, rect.x + rect.width),
//         y: randomRangeFloat(rect.y, rect.y + rect.height),
//         vx: randomRangeFloat(speed.min.x, speed.max.x),
//         vy: randomRangeFloat(speed.min.y, speed.max.y),
//         rotation: randomRangeFloat(rotation.min, rotation.max),
//         anchorX: 0.5,
//         anchorY: 0.5,
//         fps,
//         scaling,
//         scaleX: scaling.from.x,
//         scaleY: scaling.from.y,
//         createdAt: elapsed,
//       });
//       this.container.addParticle(particle);
//       this.particles.push(particle);

//       this.lastSpawn = elapsed;
//     }
//   }
// }
