import { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";

import { emitAnimationEvent } from "@3d/utils/emitAudioEvent";
import { ShaderCreator } from "@3d/creators/shader-creator";
import { Explosion } from "./Explosion";

export class Torches {
  protected static torchesFire: Record<string, Explosion> = {};

  static create = async (tn: TransformNode): Promise<void> => {
    const name = tn.name;

    // if (["torchMaxWheel", "torchGambleWheel"].includes(tn.name)) {
    //   const p = tn.getAbsolutePosition();

    //   console.log("tourch position", tn.name, -p.z, p.y, p.x);
    // }

    const fireExplosion = new Explosion(
      `TorchFireExplosion_${name}`,
      "fire.json",
    );

    // Outer system emit rate 190
    // Outer system 360

    // Inner system emit rate 80
    // Inner system 150

    // Core sphere system emit rate 30
    // Core sphere system 50

    fireExplosion.setValue("Outer flame lifetime min", 1);
    fireExplosion.setValue("Outer flame lifetime max", 1.5);
    fireExplosion.setValue("Inner flame lifetime min", 0.5);
    fireExplosion.setValue("Inner flame lifetime max", 1.2);

    await fireExplosion.create();

    fireExplosion.parent(tn);

    // fireExplosion.start();

    Torches.torchesFire[name] = fireExplosion;
  };

  static startMaskTorches(): void {
    this.startStop(["torchLeft", "torchRight"], true);
  }

  static stopMaskTorches(): void {
    this.startStop(["torchLeft", "torchRight"], false);
  }

  static startGambleWheelTorches(): void {
    const gambleWheelPostion = new Vector3(48, 8.3, 130.5);

    ShaderCreator.wheelLightOn(gambleWheelPostion);
    this.startStop(["torchGambleWheel"], true);
  }

  static startMaxWheelTorches(): void {
    const maxWheelPostion = new Vector3(120, 18, -152);

    ShaderCreator.wheelLightOn(maxWheelPostion);
    this.startStop(["torchMaxWheel"], true);
  }

  static stopOtherTorches(): void {
    ShaderCreator.wheelLightOff();

    this.startStop(["torchMaxWheel", "torchGambleWheel"], false);
  }

  static stopAllTorches(): void {
    ShaderCreator.wheelLightOff();

    this.startStop(Object.keys(this.torchesFire), false);
  }

  protected static startStop(torches: string[], start: boolean = false): void {
    torches.forEach((name, index) => {
      const torch = this.torchesFire[name];

      if (!Touch) return;

      gsap.delayedCall(index * 0.2, () => {
        if (start) {
          torch.start();
          emitAnimationEvent("torchStart");
        } else {
          torch.stop();
          emitAnimationEvent("torchEnd");
        }
      });
    });
  }
}
