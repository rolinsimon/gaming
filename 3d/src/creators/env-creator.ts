import { PointLight } from "@babylonjs/core/Lights/pointLight";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

import { Log } from "@kumu/utils/log";

import { FCU_TN } from "@3d/babylon-types";
import { optimiseMeshes } from "@3d/utils/optimiseMeshes";
import { loadModel } from "@3d/utils/loadModel";
import { asignMaterial } from "@3d/utils/asignMaterial";
import { ShaderCreator, SHADERS } from "./shader-creator";
import { Flowers } from "@3d/elements/Flowers";
import { Catapult } from "@3d/elements/Catapult";
import { Torches } from "@3d/elements/Torches";

export class EnvCreator {
  static tn: TransformNode;
  static envTN: Record<string, TransformNode> = {};

  static env: AbstractMesh;
  static trees: AbstractMesh;
  static mask: AbstractMesh;
  static max_win_wheel: AbstractMesh;
  static gamble_wheel: AbstractMesh;

  static tnLogo: TransformNode;
  static beltMeshes: AbstractMesh[] = [];

  static create = async (progressCallback: () => void): Promise<void> => {
    Log.i(`[3D ModelCreator] loads parts`, 1);

    const tn = new TransformNode(FCU_TN.env);
    tn.rotationQuaternion = null;
    tn.rotation.y = -Math.PI / 2;
    EnvCreator.tn = tn;

    const env = await loadModel("env");
    const envMaterial = ShaderCreator.getShader(SHADERS.workbench);

    asignMaterial(env, envMaterial);

    env.transformNodes.forEach((tn) => {
      EnvCreator.envTN[tn.name] = tn;
    });

    env.transformNodes.forEach((mesh) => {
      if (mesh.name.toLowerCase().includes("torch")) {
        Torches.create(mesh);
      }
    });

    env.meshes.forEach((mesh) => {
      let isNotMovableMaterial = true;

      if (mesh.name.toLowerCase().includes("env")) {
        EnvCreator.env = mesh;
      }

      if (mesh.name.toLowerCase().includes("max_win_wheel")) {
        EnvCreator.max_win_wheel = mesh;
      }

      if (mesh.name.toLowerCase().includes("gamble_wheel")) {
        EnvCreator.gamble_wheel = mesh;
      }

      if (mesh.name.toLowerCase().includes("trees")) {
        EnvCreator.trees = mesh;
      }

      if (mesh.name.toLowerCase().includes("flower")) {
        Flowers.create(mesh);
      }

      if (mesh.name.toLowerCase().includes("catapult")) {
        Catapult.create(mesh);
      }

      if (mesh.name.toLowerCase().includes("waterfall")) {
        mesh.material = ShaderCreator.getShader(SHADERS.waterfall);
        isNotMovableMaterial = false;
      }

      if (mesh.name.toLowerCase().includes("boosterbeltreel")) {
        mesh.material = ShaderCreator.createBeltShader(mesh.name);

        EnvCreator.beltMeshes.push(mesh);
      }

      if (mesh.name.toLowerCase().includes("portal")) {
        mesh.material = ShaderCreator.getShader(SHADERS.portal);
      }

      optimiseMeshes(mesh as Mesh, isNotMovableMaterial);
    });

    // const landscapePosition = new Vector3(-4, 0, 6);
    const poirtrerPosition = new Vector3(0, 0, 0);

    const light = new PointLight("BeltLight", poirtrerPosition);
    light.intensity = 100;
    light.shadowEnabled = false;

    light.includedOnlyMeshes = EnvCreator.beltMeshes;

    const envMesh = env.meshes[0];
    envMesh.name = "env";
    envMesh.parent = EnvCreator.tn;

    progressCallback();
  };
}
