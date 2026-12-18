import "@babylonjs/core/Materials/Node";

import { NodeMaterial } from "@babylonjs/core/Materials/Node/nodeMaterial";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Vector3 } from "@babylonjs/core/Maths/math.vector";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { VertexBuffer } from "@babylonjs/core/Buffers/buffer";
import { InputBlock } from "@babylonjs/core/Materials/Node";

import { Log } from "@kumu/utils/log";

import { CanvasCreator } from "./canvas-creator";
import { SceneCreator } from "@3d/creators/scene-creator";
import { getColorNodeMaterial } from "@3d/utils/getColorNodeMaterial";
import { loadMaterial } from "@3d/utils/loadMaterial";
import {
  getWorkbenchMaterial,
  WorkbenchMaterial,
} from "@3d/utils/WorkbenchMaterial";
import { Torches } from "@3d/elements/Torches";
import { Mask } from "@3d/elements/Mask";
import { Volcano } from "@3d/elements/Volcano";

export enum SHADERS {
  belt = "material_belt",
  colors = "material_colors",
  fcu_colors = "material_fcu_colors",
  fcu_bones_colors = "material_fcu_bones_colors",
  portal = "material_portal",
  waterfall = "material_waterfall",
  workbench = "workbench",
  vortex = "material_vortex",
}

export const WORKBENCH_LERP_COLOR: Color3 = Color3.FromHexString("#10102b"); // waterfall overlay color: #0A0A1FFF
export const WORKBENCH_LERP_MAX_VALUE: number = 1;

export const WORKBENCH_LERP_FIRE_COLOR: Color3 =
  Color3.FromHexString("#ffab5d");

export const WORKBENCH_LERP_FIRE_RADIUS: number = 31.5;
export const WORKBENCH_LERP_FIRE_MAX_VALUE: number = 1.3;

/** Fake point light (night only: scaled by workbenchLerpValue). World space position. */
export interface FireLight {
  position: Vector3;
  radius: number;
  strength: number; // 0 = off
}

/** Fixed slots of ShaderCreator.workbenchFireLights (the shader has exactly these 3). */
export enum FIRE_LIGHT {
  mask = 0,
  volcano = 1,
  wheel = 2,
}

export const WORKBENCH_FIRE_LIGHTS: FireLight[] = [
  // mask
  {
    position: new Vector3(-9, -5, 0),
    radius: WORKBENCH_LERP_FIRE_RADIUS,
    strength: WORKBENCH_LERP_FIRE_MAX_VALUE,
  },
  // volcano
  {
    position: new Vector3(600, 200, -140),
    radius: 220,
    strength: 3.5,
  },
  // wheel: off until wheelLightOn(position)
  {
    position: new Vector3(0, 0, 0),
    radius: WORKBENCH_LERP_FIRE_RADIUS,
    strength: 0,
  },
];

export class ShaderCreator {
  static isNight: boolean = false;

  static shaders: Record<string, NodeMaterial | WorkbenchMaterial> = {};
  static beltSpeedBlocks: Record<string, InputBlock> = {};

  static shaderCutBlocks: Record<string, InputBlock> = {};

  static shaderWaterfallNightModeBlock: InputBlock;

  static workbenchLerpColor: Color3 = WORKBENCH_LERP_COLOR;
  static workbenchLerpValue: number = 0;

  static workbenchLerpFireColor: Color3 = WORKBENCH_LERP_FIRE_COLOR;
  /** Read once per frame by the workbench material; mutate freely (no recompiles). */
  static workbenchFireLights: FireLight[] = WORKBENCH_FIRE_LIGHTS;

  /** Change any of a light's position / radius / strength. */
  static setFireLight(slot: FIRE_LIGHT, values: Partial<FireLight>): void {
    const l = ShaderCreator.workbenchFireLights[slot];
    if (values.position) l.position.copyFrom(values.position);
    if (values.radius !== undefined) l.radius = values.radius;
    if (values.strength !== undefined) l.strength = values.strength;
  }

  /** Wheel light on, instantly, at a world space position. */
  static wheelLightOn(position: Vector3): void {
    ShaderCreator.setFireLight(FIRE_LIGHT.wheel, {
      position,
      strength: WORKBENCH_LERP_FIRE_MAX_VALUE,
    });
  }

  /** Wheel light off, instantly (the shader then skips it). */
  static wheelLightOff(): void {
    ShaderCreator.workbenchFireLights[FIRE_LIGHT.wheel].strength = 0;
  }

  static async create(progressCallback: () => void): Promise<void> {
    const keys: Array<string> = Object.keys(SHADERS);

    Log.i(`[3D ShaderCreator] loads parts`, keys.length);

    ShaderCreator.shaders["white"] = getColorNodeMaterial(
      `material_white`,
      Color3.White(),
    );

    return new Promise((resolve) => {
      const promises = [];

      for (let index = 0; index < keys.length; index++) {
        const name = SHADERS[keys[index] as keyof typeof SHADERS];

        if (name === SHADERS.workbench) {
          ShaderCreator.shaders[name] = getWorkbenchMaterial();
        } else {
          promises.push(
            loadMaterial(name, `material_${keys[index]}`).then(
              (materialLoaded) => {
                materialLoaded.maxSimultaneousLights = 1;
                materialLoaded.ignoreAlpha = true;
                materialLoaded.unfreeze();
                materialLoaded.transparencyMode = 0;
                materialLoaded.fogEnabled = false;
                // materialLoaded.freeze();

                ShaderCreator.shaders[name] = materialLoaded;

                if (name === SHADERS.belt) {
                  ShaderCreator.shaders[name].maxSimultaneousLights = 2;
                }

                if (name === SHADERS.colors) {
                  const key_red = `${SHADERS.colors}_red`;

                  ShaderCreator.shaders[key_red] = getColorNodeMaterial(
                    key_red,
                    Color3.FromHexString("#FFFF00"),
                  );

                  // @ts-expect-error: Intentional error to ignore type mismatch
                  ShaderCreator.shaders[key_red].emissiveColor =
                    Color3.FromHexString("#FF0000");
                }

                if (name === SHADERS.colors) {
                  const key_white = `${SHADERS.colors}_white`;

                  ShaderCreator.shaders[key_white] = getColorNodeMaterial(
                    key_white,
                    Color3.FromHexString("#ffffff"),
                  );

                  // @ts-expect-error: Intentional error to ignore type mismatch
                  ShaderCreator.shaders[key_white].emissiveColor =
                    Color3.FromHexString("#FF2200");
                }

                if (name === SHADERS.fcu_colors) {
                  const maskA = ShaderCreator.shaders[name].getBlockByName(
                    "maskAInvWorld",
                  ) as InputBlock;
                  const maskB = ShaderCreator.shaders[name].getBlockByName(
                    "maskBInvWorld",
                  ) as InputBlock;

                  ShaderCreator.shaderCutBlocks.maskA = maskA;
                  ShaderCreator.shaderCutBlocks.maskB = maskB;
                }

                if (name === SHADERS.waterfall) {
                  const block = ShaderCreator.shaders[name].getBlockByName(
                    "nightMode",
                  ) as InputBlock;

                  ShaderCreator.shaderWaterfallNightModeBlock = block;
                }

                if (name === SHADERS.vortex) {
                  ShaderCreator.shaders[name].transparencyMode = 2;
                  ShaderCreator.shaders[name].alphaMode = 1;
                  ShaderCreator.shaders[name].maxSimultaneousLights = 0;
                  ShaderCreator.shaders[name].backFaceCulling = false;
                }

                progressCallback();
              },
            ),
          );
        }
      }

      Promise.all(promises)
        .then(() => {
          SceneCreator.scene.cleanCachedTextureBuffer();
          resolve();
        })
        .catch((error) => {
          console.error("Shaders request failed:", error);
        });
    });
  }

  static createBeltShader(reelName: string): NodeMaterial {
    const materialClone = ShaderCreator.getShaderClone(SHADERS.belt, reelName);

    ShaderCreator.shaders[reelName] = materialClone;

    ShaderCreator.beltSpeedBlocks[reelName] = materialClone.getBlockByName(
      "Speed",
    ) as InputBlock;

    return materialClone;
  }

  static getShader(name: string): NodeMaterial {
    return ShaderCreator.shaders[name];
  }

  static getShaderClone(name: string, newName: string): NodeMaterial {
    return ShaderCreator.shaders[name].clone(newName);
  }

  static setMeshColorsAndUvs(
    mesh: Mesh,
    color: Color3 | Color4 = undefined,
    uv1: number[] = undefined,
    uv2: number[] = undefined,
  ): void {
    if (!mesh) return;

    const totalVerts = mesh.getTotalVertices();

    if (!totalVerts) return;

    if (color) {
      let alpha = 1;

      if (color instanceof Color4) {
        alpha = color.a;
      }

      const colors = new Float32Array(totalVerts * 4);
      for (let i = 0; i < totalVerts; i++) {
        colors[i * 4 + 0] = color.r;
        colors[i * 4 + 1] = color.g;
        colors[i * 4 + 2] = color.b;
        colors[i * 4 + 3] = alpha;
      }
      mesh.setVerticesData(VertexBuffer.ColorKind, colors);
      mesh.useVertexColors = true;
    }

    if (uv1) {
      const uv1new = new Float32Array(totalVerts * 2);
      for (let i = 0; i < totalVerts; i++) {
        uv1new[i * 2 + 0] = uv1[0]; // x (U)
        uv1new[i * 2 + 1] = uv1[1]; // y (V)
      }
      mesh.setVerticesData(VertexBuffer.UVKind, uv1new);
    }

    if (uv2) {
      const uv2new = new Float32Array(totalVerts * 2);
      for (let i = 0; i < totalVerts; i++) {
        uv2new[i * 2 + 0] = uv2[0]; // x (U)
        uv2new[i * 2 + 1] = uv2[1]; // y (V)
      }
      mesh.setVerticesData(VertexBuffer.UV2Kind, uv2new);
    }
  }

  static async setNight(value: boolean = false): Promise<void> {
    if (value === ShaderCreator.isNight) return;

    if (!value) {
      ShaderCreator.isNight = value;
    }

    if (!value) {
      Torches.stopAllTorches();
      Mask.stopEyesGlow();
      Volcano.stopLavaGlow();
    } else {
      Torches.startMaskTorches();
      Mask.startEyesGlow();
      Volcano.startLavaGlow();
    }

    Mask.blink();

    CanvasCreator.lightning();

    await ShaderCreator.setWorkbenchLerpValue(
      value ? WORKBENCH_LERP_MAX_VALUE : 0,
      0.7,
    );

    if (value) {
      ShaderCreator.isNight = value;
    }
  }

  protected static setWorkbenchLerpValue(
    lerp: number = 0,
    duration = 0.3,
  ): Promise<void> {
    return new Promise((resolve) => {
      const data = { x: ShaderCreator.workbenchLerpValue };

      const onUpdateHandler = () => {
        ShaderCreator.workbenchLerpValue = data.x;
        ShaderCreator.shaderWaterfallNightModeBlock.value = data.x;
      };

      gsap.to(data, {
        x: lerp,
        duration,
        delay: 0,
        ease: "power2.inOut",
        onUpdate: onUpdateHandler,
        onComplete: () => {
          ShaderCreator.workbenchLerpValue = lerp;

          resolve();
        },
      });
    });
  }
}
