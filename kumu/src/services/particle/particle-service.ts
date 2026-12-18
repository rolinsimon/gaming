// import { Log } from '@kumu/utils/log';
// import { DeepPartial } from '@kumu/global/types/deep-partial';
// import {
//   BaseService,
//   IKumuParticleEmitterProps,
//   KumuParticleEmitter,
// } from '@kumu/services';
// import { KumuParticleContainer } from '@kumu/services/particle';

// export class ParticleService extends BaseService {
//   protected emitters: Map<string, KumuParticleEmitter>;

//   public async init(): Promise<void> {
//     this.emitters = new Map();
//     await Promise.resolve();
//   }

//   public createEmitter(
//     props: IKumuParticleEmitterProps,
//     container: KumuParticleContainer
//   ): KumuParticleEmitter {
//     const { label } = props;
//     if (this.emitters.has(label)) {
//       Log.throw(
//         `[ParticleService:createParticleEmitter] Emitter "${label}" already exist cannot be recreated`
//       );
//       return;
//     }
//     const emitter: KumuParticleEmitter = new KumuParticleEmitter(
//       props,
//       container
//     );
//     this.emitters.set(label, emitter);
//     return emitter;
//   }

//   public removeParticleEmitter(label: string): void {
//     if (!this.emitters.has(label)) {
//       Log.throw(
//         `[ParticleService:removeParticleEmitter] Emitter "${label}" doesn't exist`
//       );
//       return;
//     }

//     const emitterToRemove = this.emitters.get(label);
//     emitterToRemove.clear();
//     this.emitters.delete(label);
//   }

//   public modifyParticleEmitter(
//     label: string,
//     props: DeepPartial<IKumuParticleEmitterProps>
//   ): void {
//     if (!this.emitters.has(label)) {
//       Log.throw(
//         `[ParticleService:modifyParticleEmitter] Emitter "${label}" doesn't exist`
//       );
//       return;
//     }

//     if ('label' in props === true && props.label !== label) {
//       Log.throw(`[ParticleService:modifyParticleEmitter] Emitter "${label}" doesn't
//          correspond to the label given in props`);
//       return;
//     }

//     const emitterToModify: KumuParticleEmitter = this.emitters.get(label);
//     emitterToModify.modifyProperties(props);
//   }
// }
