import { Material } from "@babylonjs/core/Materials/material";
import type { MaterialDefines } from "@babylonjs/core/Materials/materialDefines";
import { MaterialPluginBase } from "@babylonjs/core/Materials/materialPluginBase";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import type { UniformBuffer } from "@babylonjs/core/Materials/uniformBuffer";
import { Color3 } from "@babylonjs/core/Maths/math.color";
import type { Scene } from "@babylonjs/core/scene";

type Vec3 = [number, number, number];

export interface WorkbenchLight {
  direction: Vec3;
  diffuse: Vec3;
  specular: Vec3;
  wrap: number;
}

export interface WorkbenchShadow {
  enabled: boolean;
  intensity: number;
  direction: Vec3;
  shift: number;
  focus: number;
}

export interface WorkbenchSettings {
  lights: WorkbenchLight[];
  roughness: number;
  ambient: Vec3;
  shadow: WorkbenchShadow;
  useSpecular: boolean;
  backfaceCulling?: boolean;
}

export interface WorkbenchOptions {
  specular: boolean;
  shadows: boolean;
}

export type WorkbenchMaterial = StandardMaterial & {
  workbench: WorkbenchPlugin;

  refreshWorkbench: () => void;
};

const f = (v: number): string => {
  const s = Number(v).toFixed(7);
  return s.includes(".") ? s : s + ".0";
};
const v3 = (a: readonly number[]): string => `vec3(${a.map(f).join(", ")})`;
const v4 = (a: readonly number[]): string => `vec4(${a.map(f).join(", ")})`;

const _f32 = new Float32Array(1);
const _i32 = new Int32Array(_f32.buffer);
function fastRcp(v: number): number {
  _f32[0] = v;
  _i32[0] = 0x7eef370b - _i32[0];
  return _f32[0];
}

function buildFragmentDefinitions(s: WorkbenchSettings): string {
  const L = s.lights.slice(0, 4);
  while (L.length < 4)
    L.push({
      direction: [1, 0, 0],
      diffuse: [0, 0, 0],
      specular: [0, 0, 0],
      wrap: 0,
    });
  const rough = s.roughness;
  const wrap = L.map((l) => l.wrap);
  const diffRcp = wrap.map((w) => fastRcp((w + 1) * (w + 1)));
  const specW = wrap.map((w) => w + (1 - w) * rough); // mix(wrap, 1, roughness)
  const specRcp = specW.map((w) => fastRcp((w + 1) * (w + 1)));
  const shininess = wrap.map((w) =>
    Math.pow(2, 10 * (1 - rough) * (1 - w) + 1),
  );
  const consts = L.map(
    (l, i) =>
      `const vec3 WB_L${i} = ${v3(l.direction)};\nconst vec3 WB_D${i} = ${v3(l.diffuse)};\nconst vec3 WB_S${i} = ${v3(l.specular)};`,
  ).join("\n");
  // metallic is 0 in vertex-colour mode -> specular colour 0.05, diffuse = base colour
  return `
#ifdef WORKBENCH
${consts}
const vec4 WB_WRAP = ${v4(wrap)};
const vec4 WB_DIFF_RCP = ${v4(diffRcp)};
const vec4 WB_SPEC_W = ${v4(specW)};
const vec4 WB_SPEC_RCP = ${v4(specRcp)};
const vec4 WB_SHININESS = ${v4(shininess)};
const float WB_ROUGHNESS = ${f(rough)};
const vec3 WB_AMBIENT = ${v3(s.ambient)};
const vec3 WB_SHADOW_DIR = ${v3(s.shadow.direction)};
const float WB_SHADOW_SHIFT = ${f(s.shadow.shift)};
const float WB_SHADOW_FOCUS = ${f(s.shadow.focus)};
const float WB_SHADOW_INTENSITY = ${f(s.shadow.intensity)};

vec3 wb_world_lighting(vec3 base_color, vec3 N, vec3 I) {
  vec3 specular_light = WB_AMBIENT;
  vec3 diffuse_light = WB_AMBIENT;
#ifdef WB_SPECULAR
  vec3 specular_color = vec3(0.05);
  vec3 R = -reflect(I, N);
  vec4 spec_angle = clamp(vec4(dot(normalize(WB_L0 + I), N), dot(normalize(WB_L1 + I), N),
                               dot(normalize(WB_L2 + I), N), dot(normalize(WB_L3 + I), N)), 0.0, 1.0);
  vec4 spec_NL = clamp(vec4(dot(WB_L0, N), dot(WB_L1, N), dot(WB_L2, N), dot(WB_L3, N)), 0.0, 1.0);
  vec4 wrapped_NL = vec4(dot(WB_L0, R), dot(WB_L1, R), dot(WB_L2, R), dot(WB_L3, R));
  vec4 spec_light = pow(spec_angle, WB_SHININESS) * spec_NL * (WB_SHININESS * 0.125 + 1.0);
  vec4 spec_env = clamp((wrapped_NL + WB_SPEC_W) * WB_SPEC_RCP, 0.0, 1.0);
  spec_light = mix(spec_light, spec_env, WB_WRAP * WB_WRAP);
  specular_light += spec_light.x * WB_S0 + spec_light.y * WB_S1 + spec_light.z * WB_S2 + spec_light.w * WB_S3;
  float NV = clamp(dot(N, I), 0.0, 1.0);
  specular_color = mix(specular_color, vec3(1.0), exp2(-8.35 * NV) * (1.0 - WB_ROUGHNESS));
  specular_light *= specular_color;
  float spec_energy = dot(specular_color, vec3(0.33333));
#else
  specular_light = vec3(0.0);
  float spec_energy = 0.0;
#endif
  vec4 diff_NL = vec4(dot(WB_L0, N), dot(WB_L1, N), dot(WB_L2, N), dot(WB_L3, N));
  vec4 diff_light = clamp((diff_NL + WB_WRAP) * WB_DIFF_RCP, 0.0, 1.0);
  diffuse_light += diff_light.x * WB_D0 + diff_light.y * WB_D1 + diff_light.z * WB_D2 + diff_light.w * WB_D3;
  diffuse_light *= base_color * (1.0 - spec_energy);
  return diffuse_light + specular_light;
}

vec3 wb_linear_to_srgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
#endif
`;
}

const BEFORE_FOG = `
#ifdef WORKBENCH
{
  // Back faces shade with the flipped normal, like Blender's normal_encode(front_face, n).
  vec3 wbNW = normalize(vNormalW);
  if (!gl_FrontFacing) wbNW = -wbNW;
  vec3 wbN = normalize((wbView * vec4(wbNW, 0.0)).xyz);
  vec3 wbI = normalize((wbView * vec4(vEyePosition.xyz - vPositionW, 0.0)).xyz);
  vec3 wbBase = vDiffuseColor.rgb;
#ifdef VERTEXCOLOR
  wbBase = vColor.rgb;
#endif
  vec3 wbColor = wb_world_lighting(wbBase, wbN, wbI);
#ifdef WB_SHADOW
  float wbShadowMix = smoothstep(WB_SHADOW_SHIFT, WB_SHADOW_FOCUS, -dot(wbNW, WB_SHADOW_DIR));
  wbShadowMix *= aggShadow * WB_SHADOW_INTENSITY;      // aggShadow: Babylon shadow map, 1 = lit
  wbColor *= wbShadowMix + (1.0 - WB_SHADOW_INTENSITY);
#endif
  color = vec4(wb_linear_to_srgb(max(wbColor, vec3(0.0))), 1.0);
}
#endif
`;

export class WorkbenchPlugin extends MaterialPluginBase {
  readonly settings: WorkbenchSettings;
  readonly options: WorkbenchOptions;

  private readonly _definitions: string;

  constructor(
    material: Material,
    settings: WorkbenchSettings,
    options: WorkbenchOptions,
  ) {
    super(material, "Workbench", 300, {
      WORKBENCH: false,
      WB_SPECULAR: false,
      WB_SHADOW: false,
    });
    this.settings = settings;
    this.options = options;
    this._definitions = buildFragmentDefinitions(settings);
    this._enable(true);
  }

  getClassName(): string {
    return "WorkbenchPlugin";
  }

  prepareDefines(defines: MaterialDefines): void {
    defines.WORKBENCH = true;
    defines.WB_SPECULAR = !!(
      this.settings.useSpecular && this.options.specular
    );
    defines.WB_SHADOW = !!(
      this.settings.shadow?.enabled && this.options.shadows
    );
  }

  getUniforms() {
    return {
      ubo: [{ name: "wbView", size: 16, type: "mat4" }],
      fragment: "uniform mat4 wbView;",
    };
  }

  bindForSubMesh(uniformBuffer: UniformBuffer, scene: Scene): void {
    uniformBuffer.updateMatrix("wbView", scene.getViewMatrix());
  }

  getCustomCode(shaderType: string): Record<string, string> | null {
    if (shaderType !== "fragment") return null;
    return {
      CUSTOM_FRAGMENT_DEFINITIONS: this._definitions,
      CUSTOM_FRAGMENT_BEFORE_FOG: BEFORE_FOG,
    };
  }
}

export const DEFAULT_SETTINGS: WorkbenchSettings = {
  lights: [
    {
      direction: [0.033898, 0.40678, 0.912897],
      diffuse: [1, 1, 1],
      specular: [0.28101, 0.28101, 0.28101],
      wrap: 0.374078,
    },
  ],
  roughness: 0.6324555,
  ambient: [0, 0, 0],
  shadow: {
    enabled: true,
    intensity: 0.735,
    direction: [0, -0.5773503, -0.5773503],
    shift: 0.1,
    focus: 0.99991,
  },
  useSpecular: true,
  backfaceCulling: true,
};

export function getWorkbenchMaterial(
  settings: WorkbenchSettings = DEFAULT_SETTINGS,
  options: WorkbenchOptions = { specular: true, shadows: false },
): WorkbenchMaterial {
  const mat = new StandardMaterial(
    "Workbench_Solid",
    null,
    true,
  ) as WorkbenchMaterial;

  mat.maxSimultaneousLights = 1;

  mat.diffuseColor = new Color3(1, 1, 1);
  mat.specularColor = Color3.Black();

  mat.backFaceCulling = !!settings.backfaceCulling;

  // GLB counter-clockwise front faces
  mat.sideOrientation = Material.CounterClockWiseSideOrientation;

  mat.workbench = new WorkbenchPlugin(mat, settings, options);

  mat.refreshWorkbench = () => mat.markAsDirty(Material.AllDirtyFlag);

  return mat;
}
