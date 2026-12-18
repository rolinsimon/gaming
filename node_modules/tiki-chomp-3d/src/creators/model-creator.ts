import { InstancedMesh } from "@babylonjs/core/Meshes/instancedMesh";
import { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { TransformNode } from "@babylonjs/core/Meshes/transformNode";

import { Log } from "@kumu/utils/log";

import { FCU_TN, VORTEX } from "@3d/babylon-types";
import { loadModel } from "@3d/utils/loadModel";
import { ShaderCreator, SHADERS } from "./shader-creator";
import { optimiseMeshes } from "@3d/utils/optimiseMeshes";

export enum FCU_models_to_load {
  Symbols = "symbols",
  Vortex = "vortex",
}

export const FCU_fruits = {
  "1": "1",
  "2": "2",
  "3": "3",
  "4": "4",
  "5": "5",
  "6": "6",
} as const;

export enum FCU_royals {
  A = "A",
  K = "K",
  Q = "Q",
  // J = "J",
  // T = 'T',
}

export enum FCU_other {
  BH = "BH",
  BL = "BL",
  CH5 = "CH5",
  CH10 = "CH10",
  CH25 = "CH25",
  GA = "GA",
  MW = "MW",
  // R = "R",
  RA = "RA",
  RK = "RK",
  RQ = "RQ",
  S = "S",
}

export class ModelCreator {
  static tn: TransformNode;
  static models: Record<string, Mesh> = {};

  static otherModels: string[] = [];

  static async create(progressCallback: () => void): Promise<void> {
    ModelCreator.tn = new TransformNode(FCU_TN.models);
    ModelCreator.tn.setEnabled(false);

    await ModelCreator.loadModels(progressCallback);
  }

  static async loadModels(progressCallback: () => void): Promise<void> {
    const keys: Array<string> = Object.keys(FCU_models_to_load);

    Log.i(`[3D ModelCreator] loads parts`, keys.length);

    const fruit_keys: Array<string> = Object.keys(FCU_fruits);
    // const royal_keys: Array<string> = Object.keys(FCU_royals);

    return new Promise((resolve) => {
      const promises = [];

      for (let index = 0; index < keys.length; index++) {
        const name =
          FCU_models_to_load[keys[index] as keyof typeof FCU_models_to_load];

        promises.push(
          loadModel(name).then(async (modelLoaded) => {
            modelLoaded.meshes.forEach((mesh: AbstractMesh): void => {
              optimiseMeshes(mesh as Mesh);

              if (mesh.name !== "__root__") {
                if (mesh) {
                  mesh.setEnabled(false);
                }

                mesh.material = ShaderCreator.getShader(SHADERS.workbench);

                if (mesh.name === VORTEX) {
                  mesh.material = ShaderCreator.getShader(SHADERS.vortex);
                }

                ModelCreator.models[mesh.name] = mesh as Mesh;

                if (fruit_keys.indexOf(mesh.name) !== -1) {
                  ModelCreator.models[`${mesh.name}_movable`] =
                    ModelCreator.models[mesh.name].clone(
                      `${mesh.name}_movable`,
                      ModelCreator.tn,
                    );

                  if (ModelCreator.models[mesh.name].morphTargetManager) {
                    ModelCreator.models[mesh.name].morphTargetManager = null;
                  }
                }
              } else {
                mesh.name = name;
                mesh.parent = ModelCreator.tn;
              }
            });

            progressCallback();
          }),
        );
      }

      Promise.all(promises)
        .then(() => {
          // console.log(Object.keys(ModelCreator.models));

          resolve();
        })
        .catch((error) => {
          console.error("Model request failed:", error);
        });
    });
  }

  static getMeshReference(name: string): Mesh {
    return ModelCreator.models[name];
  }

  static getMeshInstance(
    name: string,
    freezeWorldMatrix = false,
  ): InstancedMesh {
    // console.log(name);

    const mesh: Mesh = ModelCreator.models[name];

    const meshInstance = mesh.createInstance(name);

    optimiseMeshes(meshInstance, freezeWorldMatrix);

    return meshInstance;
  }

  static getMeshClone(name: string): Mesh {
    // console.log(name);

    const mesh: Mesh = ModelCreator.models[name];

    const meshClone = mesh.clone(name);

    optimiseMeshes(meshClone);

    meshClone.setEnabled(true);

    return meshClone;
  }

  static isMeshLoaded(name: string): boolean {
    return name in ModelCreator.models;
  }
}
