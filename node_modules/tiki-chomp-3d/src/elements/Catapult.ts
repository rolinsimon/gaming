import { emitAnimationEvent } from "@3d/utils/emitAudioEvent";
import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";

export class Catapult {
  static mesh: AbstractMesh;
  static animations: string[] = [];

  static async create(mesh: AbstractMesh): Promise<void> {
    Catapult.mesh = mesh;

    mesh.rotationQuaternion = null;
  }

  static async shoot(): Promise<void> {
    emitAnimationEvent("catapultScenario");
    await gsap.to(Catapult.mesh.rotation, {
      x: -Math.PI / 2.5,
      duration: 0.6,
      ease: "bounce.out",
    });

    await gsap.to(Catapult.mesh.rotation, { x: 0, duration: 0.7 });
  }
}
