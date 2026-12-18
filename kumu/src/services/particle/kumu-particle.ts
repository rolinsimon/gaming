//
// import { limitToRange } from '@kumu/utils';
// import {
//   IKumuParticleMutation,
//   KumuParticleContainer,
// } from '@kumu/services/particle';

// export interface IKumuParticleProps extends PIXI.ParticleOptions {
//   textures: PIXI.Texture[];
//   fps?: number;
//   textureIndex?: number;
//   vx: number;
//   vy: number;
//   scaling: {
//     duration: number;
//     from: {
//       x: number;
//       y: number;
//     };
//     to: {
//       x: number;
//       y: number;
//     };
//   };
//   createdAt: number;
// }

// export class KumuParticle extends PIXI.Particle {
//   protected properties: IKumuParticleProps;
//   protected textures: PIXI.Texture[];
//   protected textureIndex: number;
//   protected vx: number;
//   protected vy: number;
//   public createdAt: number;

//   constructor(props: IKumuParticleProps) {
//     super(props);
//     this.properties = props;
//     this.textures = props.textures;
//     this.textureIndex = props.textureIndex || 0;
//   }

//   public update(elapsed: number, container: KumuParticleContainer): void {
//     const t = elapsed - this.createdAt;
//     this.updateFrame(t);
//     this.updateScale(t);
//     this.updateRotation();
//     this.updatePosition(container.getMutations());
//   }

//   public updateFrame(t: number): void {
//     const frameIndex = Math.floor(
//       (t / (1 / this.properties.fps)) % this.textures.length
//     );
//     if (this.textureIndex !== frameIndex) {
//       this.textureIndex = frameIndex;
//       this.texture = this.textures[this.textureIndex];
//     }
//   }

//   protected updateScale(t: number): void {
//     const { from, to, duration } = this.properties.scaling;
//     const perc = limitToRange(0, 1, t / duration);
//     this.scaleX = from.x + (to.x - from.x) * perc;
//     this.scaleY = from.y + (to.y - from.y) * perc;
//   }

//   protected updateRotation(): void {
//     this.rotation += this.properties.rotation;
//   }

//   protected updatePosition(mutations: IKumuParticleMutation[]): void {
//     this.vx += mutations.reduce((p, c) => (p += c.global.x), 0);
//     this.vy += mutations.reduce((p, c) => (p += c.global.y), 0);
//     this.x += this.vx;
//     this.y += this.vy;
//   }
// }
