import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

import { optimiseMeshes } from "@3d/utils/optimiseMeshes";
import { PostProcessCreator } from "@3d/creators/post-process-creator";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";

const flowers = [
  {
    position: { x: -3.05901, y: -7.12995, z: -7.78134 },
    rotation: { x: -0.38119, y: 0.4567, z: -0.62232 },
  },
  {
    position: { x: -2.37128, y: -7.50735, z: -8.03513 },
    rotation: { x: -0.54375, y: 0.95156, z: -0.79493 },
  },
  {
    position: { x: -1.61978, y: -7.78298, z: -8.23105 },
    rotation: { x: -0.27759, y: -0.10272, z: -0.18968 },
  },
  {
    position: { x: -0.82099, y: -7.94554, z: -8.35157 },
    rotation: { x: -0.25915, y: 0.04216, z: -0.11417 },
  },
  {
    position: { x: 0.00087, y: -7.99997, z: -8.39318 },
    rotation: { x: -0.30002, y: -0.55718, z: 0.16238 },
  },
  {
    position: { x: 0.8228, y: -7.94534, z: -8.35281 },
    rotation: { x: -0.26062, y: -0.11812, z: 0.13547 },
  },
  {
    position: { x: 1.62198, y: -7.78238, z: -8.23535 },
    rotation: { x: -0.27823, y: -0.13547, z: 0.25925 },
  },
  {
    position: { x: 2.37412, y: -7.50608, z: -8.04285 },
    rotation: { x: -0.3429, y: -0.47243, z: 0.50064 },
  },
  {
    position: { x: 3.06212, y: -7.128, z: -7.79086 },
    rotation: { x: -0.37171, y: -0.41404, z: 0.60427 },
  },
];

export class Flowers {
  static mesh: AbstractMesh;
  static animations: string[] = [];

  static count = 9;
  static glowColor = new Color3(1, 0.8, 0.3);

  static glowStrength = 0.2;

  static flowers: Mesh[] = [];
  static glowLevels: { value: number }[] = [];
  static glowCount = 0;

  static async create(mesh: AbstractMesh): Promise<void> {
    Flowers.mesh = mesh;

    mesh.rotationQuaternion = null;

    const source = mesh as Mesh;
    // const spacing = 7.6 / Flowers.count;

    for (let i = 0; i < Flowers.count; i++) {
      const flowersData = flowers[i];

      const flower = source.clone(`${source.name}_${i}`, source.parent);
      // flower.position.x = source.position.x + i * spacing + 0.1;
      // flower.position = new Vector3(x, y - 0.65, -z - 0.5);
      // flower.rotation.z = Math.random() * Math.PI * 2;

      const { position, rotation } = flowersData;
      const { x, y, z } = position;
      const { x: xRot, y: yRot, z: zRot } = rotation;

      flower.position = new Vector3(x, z, -y);
      flower.rotation = new Vector3(xRot, zRot * 0.25, yRot);

      flower.setEnabled(true);
      optimiseMeshes(flower, true);

      Flowers.flowers.push(flower);
      Flowers.glowLevels.push({ value: 0 });
    }

    source.setEnabled(false);
  }

  static setGlow(count: number, duration: number = 0.3): void {
    if (count === Flowers.glowCount) return;

    Flowers.glowCount = count;

    Flowers.applyGlowSelector();

    Flowers.glowLevels.forEach((level, i) => {
      gsap.to(level, {
        value: i < count ? 1 : 0,
        duration,
        ease: "power2.out",
        overwrite: true,
      });
    });
  }

  static applyGlowSelector(): void {
    const glow = PostProcessCreator.glow;
    if (!glow || glow.customEmissiveColorSelector) return;

    glow.customEmissiveColorSelector = (
      mesh,
      _subMesh,
      material,
      result: Color4,
    ) => {
      const index = Flowers.flowers.indexOf(mesh as Mesh);

      if (index !== -1) {
        const level = Flowers.glowLevels[index].value * Flowers.glowStrength;
        const c = Flowers.glowColor;
        result.set(c.r * level, c.g * level, c.b * level, 1);
        return;
      }

      const emissive = (material as any)?.emissiveColor as Color3 | undefined;
      if (emissive) {
        result.set(emissive.r, emissive.g, emissive.b, material.alpha);
      } else {
        result.set(0, 0, 0, 1);
      }
    };
  }
}
