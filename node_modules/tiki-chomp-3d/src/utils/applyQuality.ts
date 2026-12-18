import type { WorkbenchMaterial } from "@3d/utils/WorkbenchMaterial";
import { ShaderCreator } from "@3d/creators/shader-creator";
import { registry } from "@kumu/registry/registry";
import { DeviceService } from "@kumu/services/device/device-service";

import { Constants } from "@babylonjs/core/Engines/constants";
import { Effect } from "@babylonjs/core/Materials/effect";
import { MaterialPluginBase } from "@babylonjs/core/Materials/materialPluginBase";
import { ShaderMaterial } from "@babylonjs/core/Materials/shaderMaterial";
import { StandardMaterial } from "@babylonjs/core/Materials/standardMaterial";
import { RenderTargetTexture } from "@babylonjs/core/Materials/Textures/renderTargetTexture";
import { Texture } from "@babylonjs/core/Materials/Textures/texture";
import { Color3, Color4 } from "@babylonjs/core/Maths/math.color";
import { Matrix, Vector3 } from "@babylonjs/core/Maths/math.vector";
import { VertexBuffer } from "@babylonjs/core/Buffers/buffer";
import { ArcRotateCamera } from "@babylonjs/core/Cameras/arcRotateCamera";
import { DirectionalLight } from "@babylonjs/core/Lights/directionalLight";
import { ShadowGenerator } from "@babylonjs/core/Lights/Shadows/shadowGenerator";
import { InstancedMesh } from "@babylonjs/core/Meshes/instancedMesh";
import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { Tools } from "@babylonjs/core/Misc/tools";
import { FxaaPostProcess } from "@babylonjs/core/PostProcesses/fxaaPostProcess";
import { PostProcess } from "@babylonjs/core/PostProcesses/postProcess";
import { PassPostProcess } from "@babylonjs/core/PostProcesses/passPostProcess";
import type { GlowLayer } from "@babylonjs/core/Layers/glowLayer";
import type { Material } from "@babylonjs/core/Materials/material";
import type { UniformBuffer } from "@babylonjs/core/Materials/uniformBuffer";
import type { AbstractMesh } from "@babylonjs/core/Meshes/abstractMesh";
import type { SubMesh } from "@babylonjs/core/Meshes/subMesh";
import type { TransformNode } from "@babylonjs/core/Meshes/transformNode";
import type { Observer } from "@babylonjs/core/Misc/observable";
import type { Scene } from "@babylonjs/core/scene";

// side effects: deep imports skip what the barrel registered
import "@babylonjs/core/Lights/Shadows/shadowGeneratorSceneComponent"; // ShadowGenerator renders
import "@babylonjs/core/Layers/effectLayerSceneComponent"; // scene.effectLayers
// #include chunks used by the wbGBuffer / wbGlowClip vertex shaders
import "@babylonjs/core/Shaders/ShadersInclude/bonesDeclaration";
import "@babylonjs/core/Shaders/ShadersInclude/bonesVertex";
import "@babylonjs/core/Shaders/ShadersInclude/instancesDeclaration";
import "@babylonjs/core/Shaders/ShadersInclude/instancesVertex";
import "@babylonjs/core/Shaders/ShadersInclude/morphTargetsVertexGlobalDeclaration";
import "@babylonjs/core/Shaders/ShadersInclude/morphTargetsVertexDeclaration";
import "@babylonjs/core/Shaders/ShadersInclude/morphTargetsVertexGlobal";
import "@babylonjs/core/Shaders/ShadersInclude/morphTargetsVertex";

// Flat "solid" look for vertex-coloured meshes: wrapped diffuse light, blurred shadow, cavity
// lines (screen-space curvature), object outline and FXAA. Self-contained: the look and the
// camera come from `setup`; `qualityJson` only picks what is on and how expensive it is.
//
//   const { material, camera, setView, add } = applyQuality(qualityJson, scene, meshes, {
//     casters,                       // default: every mesh added casts
//     setup: await (await fetch('/scene_setup.json')).json(),   // see applyQuality.setup.example.json
//     include: (m) => m.isDescendantOf(reelsRoot),             // pick up meshes created later
//     clip: { boxes: [maskA, maskB], meshes: (m) => m.isDescendantOf(symbolsRoot) },  // cut to boxes
//   });
//   setView('top');
//   add([mesh]);                     // or add later meshes by hand
//
// qualityJson keys used: shadows, shadowMapSize, shadowBlur, shadowBlurScale, shadowSharpness,
// outline, curvature. Anti-aliasing: see ANTI_ALIAS. Shadow map size and render scale come from
// DeviceService.getRenderPolicy(): iOS advertises a MAX_TEXTURE_SIZE it cannot actually afford.

/** Anti-aliasing for the whole session: "fxaa" | "msaa" | "off". One mode, never combined.
 *  Set it here, or per device by passing options.antiAlias to applyQuality. */
export type AntiAliasMode = "fxaa" | "msaa" | "off";

export const ANTI_ALIAS: { mode: AntiAliasMode; msaaSamples: number } = {
  mode: "fxaa",
  msaaSamples: 4, // msaa only; clamped to the GPU's maximum
};

export interface LookSetup {
  light?: {
    direction?: number[]; // points toward the light. camera space: x right, y up, z toward the viewer
    space?: "camera" | "world"; // camera: the light turns with the view (studio light)
    color?: number[]; // linear RGB
    wrap?: number; // 0 = hard terminator, higher = softer
  };
  shadow?: {
    direction?: number[]; // world space, direction the light travels
    intensity?: number; // 0..1, how dark shadowed areas get
    shift?: number; // where the self-shadow terminator starts (-1..1)
    focus?: number; // where it is fully dark (-1..1)
  };
  cavity?: {
    ridge?: number; // ridge line strength (0 = none)
    valley?: number; // valley line strength (0 = none)
  };
  outline?: { color?: number[] }; // linear RGB
}

export interface CameraView {
  target?: number[];
  alpha?: number; // degrees, around the up axis
  beta?: number; // degrees from the up axis (90 = level)
  radius?: number;
}

export interface CameraSetup {
  fov?: number; // degrees, vertical
  minZ?: number;
  maxZ?: number;
  view?: string; // name in `views` used at start
  views?: Record<string, CameraView>;
  attachControl?: boolean; // default true
}

export interface Setup {
  look?: LookSetup;
  camera?: CameraSetup; // omitted: the scene's active camera is used as it is
}

export const DEFAULT_LOOK = {
  light: {
    direction: [0.033898, 0.40678, 0.912897],
    space: "camera" as "camera" | "world",
    color: [1, 1, 1],
    wrap: 0.374078,
  },
  shadow: {
    direction: [0.5, -0.7, -0.5],
    intensity: 0.735,
    shift: 0.1,
    focus: 0.99991,
  },
  cavity: { ridge: 1.77, valley: 0.85 },
  outline: { color: [0, 0, 0] },
};

const f = (v: number) => (Number.isInteger(v) ? v + ".0" : v.toFixed(7));
const v3 = (a: number[]) => `vec3(${a.map(f).join(", ")})`;
// const unit = (a: number[]) => Vector3.FromArray(a).normalize().asArray();

/** fast reciprocal (bit trick), matches the reference shading it was tuned against */
function fastRcp(v: number) {
  const f32 = new Float32Array([v]);
  const i32 = new Int32Array(f32.buffer);
  i32[0] = 0x7eef370b - i32[0];
  return f32[0];
}

// ---------- main pass: wrapped diffuse lighting + shadow ----------

function mainPassCode(look: typeof DEFAULT_LOOK, shadows: boolean) {
  const { light, shadow } = look;
  const definitions = `
const vec3 WB_D = ${v3(light.color)};
const float WB_WRAP = ${f(light.wrap)};
const float WB_DIFF_RCP = ${f(fastRcp((light.wrap + 1) * (light.wrap + 1)))};
const float WB_SHADOW_SHIFT = ${f(shadow.shift)};
const float WB_SHADOW_FOCUS = ${f(shadow.focus)};
const float WB_SHADOW_INTENSITY = ${f(shadow.intensity)};
vec3 wb_linear_to_srgb(vec3 c) {
  return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c));
}
// fake point light f (xyz world position, w = 1 / radius): linear falloff x wrapped N.L.
// One inversesqrt gives both the distance (d2 * r) and the normalisation (d * r).
float wb_fire(vec4 f, vec3 p, vec3 n) {
  vec3 d = f.xyz - p;
  float d2 = max(dot(d, d), 1e-4);
  float r = inversesqrt(d2);
  return clamp(1.0 - d2 * r * f.w, 0.0, 1.0)
       * clamp((dot(n, d) * r + WB_WRAP) * WB_DIFF_RCP, 0.0, 1.0);
}
`;
  const shadowCode = shadows
    ? `
  float wbShadowMix = smoothstep(WB_SHADOW_SHIFT, WB_SHADOW_FOCUS, -dot(wbNW, wbShadowDir));
  wbShadowMix *= aggShadow * WB_SHADOW_INTENSITY;
  wbColor *= wbShadowMix + (1.0 - WB_SHADOW_INTENSITY);`
    : "";
  const beforeFog = `
{
  // Double-sided: turn the normal toward the viewer. Per pixel from the interpolated normal, so it
  // depends on neither winding (gl_FrontFacing is wrong for code-built meshes in right-handed
  // scenes) nor screen-space derivatives (those flicker in 2x2 blocks on distant / edge-on faces).
  vec3 wbNW = normalize(vNormalW);
  if (dot(wbNW, vEyePosition.xyz - vPositionW) < 0.0) wbNW = -wbNW;
  vec3 wbBase = vDiffuseColor.rgb;
#ifdef VERTEXCOLOR
  wbBase = vColor.rgb;
#endif
  vec3 wbOrig = wbBase;
  wbBase = mix(wbBase, wbTint.rgb, wbTint.a);   // 0 = mesh colour, 1 = tint colour (linear)
  vec3 wbColor = clamp((dot(wbLight, wbNW) + WB_WRAP) * WB_DIFF_RCP, 0.0, 1.0) * WB_D * wbBase;${shadowCode}
  // fake point lights, added like real ones: mesh colour x fire colour x sum of the lights, each
  // x its strength (wbFireStrength: mask, volcano, wheel). After the shadow: the sun's shadow
  // doesn't darken firelight. Uniform branches (same for every pixel): all skipped by day / when
  // every light is off; the wheel light is skipped while it is off.
  if (wbFireColor.a > 0.0) {
    float wbFireSum = wb_fire(wbFire0, vPositionW, wbNW) * wbFireStrength.x
                    + wb_fire(wbFire1, vPositionW, wbNW) * wbFireStrength.y;
    if (wbFireStrength.z > 0.0) wbFireSum += wb_fire(wbFire2, vPositionW, wbNW) * wbFireStrength.z;
    wbColor += wbOrig * wbFireColor.rgb * (wbFireSum * wbFireColor.a);
  }
  color = vec4(wb_linear_to_srgb(max(wbColor, vec3(0.0))), 1.0);
}
`;
  return {
    CUSTOM_FRAGMENT_DEFINITIONS: definitions,
    CUSTOM_FRAGMENT_BEFORE_FOG: beforeFog,
  };
}

/** World-space travel direction of a directional light (parented lights included). */
const lightDirection = (l: DirectionalLight) =>
  l.parent ? l.transformedDirection : l.direction;

/** Colours the mesh colour is lerped toward (linear RGB). amount: 0 = mesh colour, 1 = colour.
 *  The fire is added as FIRE_SLOTS fake point lights at firePos (radius 1 / fireInvRadius[i]),
 *  each x fireStrength (x, y, z = slot 0, 1, 2), all x fireAmount (night lerp). */
interface Tint {
  color: Color3;
  amount: number;
  fireColor: Color3;
  fireAmount: number;
  firePos: Vector3[]; // FIRE_SLOTS
  fireInvRadius: number[]; // FIRE_SLOTS
  fireStrength: Vector3;
}

const FIRE_SLOTS = 3;
const fireNames = Array.from({ length: FIRE_SLOTS }, (_, i) => `wbFire${i}`);

// Babylon reads getUniforms() / getCustomCode() while the plugin's constructor is still running,
// before any field is assigned, so per-material code and light come in through a closure.
function addSolidLookPlugin(
  material: Material,
  code: Record<string, string>,
  light: typeof DEFAULT_LOOK.light,
  shadowDirection: number[],
  driver: DirectionalLight | null,
  tint: Tint,
  onBind: () => void,
) {
  const shadowFixed = Vector3.FromArray(shadowDirection).normalize();
  const shadowW = new Vector3();
  const dir = Vector3.FromArray(light.direction).normalize();
  const cameraSpace = light.space === "camera";
  const lightW = new Vector3();
  const invView = new Matrix();

  class SolidLookPlugin extends MaterialPluginBase {
    constructor() {
      super(material, "SolidLook", 300);
      this._enable(true);
    }

    getClassName() {
      return "SolidLookPlugin";
    }

    getUniforms() {
      return {
        ubo: [
          { name: "wbLight", size: 3, type: "vec3" },
          { name: "wbShadowDir", size: 3, type: "vec3" },
          { name: "wbTint", size: 4, type: "vec4" },
          ...fireNames.map((name) => ({ name, size: 4, type: "vec4" })),
          { name: "wbFireColor", size: 4, type: "vec4" },
          { name: "wbFireStrength", size: 3, type: "vec3" },
        ],
        fragment: [
          "uniform vec3 wbLight;",
          "uniform vec3 wbShadowDir;",
          "uniform vec4 wbTint;",
          ...fireNames.map((n) => `uniform vec4 ${n};`),
          "uniform vec4 wbFireColor;",
          "uniform vec3 wbFireStrength;",
        ].join("\n"),
      };
    }

    bindForSubMesh(uniformBuffer: UniformBuffer, scene: Scene) {
      onBind();
      // shading stays the look's light (camera space = studio light, so whatever faces the viewer
      // is lit, never black); the driving light only sets the shadows
      if (cameraSpace) {
        // camera space (z toward the viewer) -> Babylon view space (z forward when left-handed) -> world
        scene.getViewMatrix().invertToRef(invView);
        Vector3.TransformNormalFromFloatsToRef(
          dir.x,
          dir.y,
          scene.useRightHandedSystem ? dir.z : -dir.z,
          invView,
          lightW,
        );
        lightW.normalize();
      } else {
        lightW.copyFrom(dir);
      }
      uniformBuffer.updateVector3("wbLight", lightW);
      shadowW
        .copyFrom(driver ? lightDirection(driver) : shadowFixed)
        .normalize();
      uniformBuffer.updateVector3("wbShadowDir", shadowW);
      uniformBuffer.updateColor4("wbTint", tint.color, tint.amount);
      for (let i = 0; i < FIRE_SLOTS; i++) {
        const p = tint.firePos[i];
        uniformBuffer.updateFloat4(
          fireNames[i],
          p.x,
          p.y,
          p.z,
          tint.fireInvRadius[i],
        );
      }
      uniformBuffer.updateColor4(
        "wbFireColor",
        tint.fireColor,
        tint.fireAmount,
      );
      uniformBuffer.updateVector3("wbFireStrength", tint.fireStrength);
    }

    getCustomCode(shaderType: string) {
      return shaderType === "fragment" ? code : null;
    }
  }
  return new SolidLookPlugin();
}

// ---------- clip: keep only what is inside a set of boxes ----------

// Boxes are unit cubes (size 1) placed by their world matrix; a fragment is kept when it is inside
// any of them. Fixed slot count so one shader serves any number up to CLIP_SLOTS; unused slots map
// every point far outside.
const CLIP_SLOTS = 4;
const CLIP_UNUSED = Matrix.Translation(1e9, 1e9, 1e9);
const clipNames = Array.from({ length: CLIP_SLOTS }, (_, i) => `wbClip${i}`);
const CLIP_FUNCTION = `
bool wbInBox(mat4 invBox, vec3 p) {
  vec3 l = (invBox * vec4(p, 1.0)).xyz;
  return all(lessThanEqual(abs(l), vec3(0.5)));
}`;
const clipTest = (p: string) =>
  `if (!(${clipNames.map((n) => `wbInBox(${n}, ${p})`).join(" || ")})) discard;`;

function addClipPlugin(material: Material, clipMats: Matrix[]) {
  class SolidLookClipPlugin extends MaterialPluginBase {
    constructor() {
      super(material, "SolidLookClip", 310);
      this._enable(true);
    }

    getClassName() {
      return "SolidLookClipPlugin";
    }

    getUniforms() {
      return {
        ubo: clipNames.map((name) => ({ name, size: 16, type: "mat4" })),
        fragment: clipNames.map((n) => `uniform mat4 ${n};`).join("\n"),
      };
    }

    bindForSubMesh(uniformBuffer: UniformBuffer) {
      clipNames.forEach((n, i) => uniformBuffer.updateMatrix(n, clipMats[i]));
    }

    getCustomCode(shaderType: string) {
      return shaderType === "fragment"
        ? {
            CUSTOM_FRAGMENT_DEFINITIONS: CLIP_FUNCTION,
            CUSTOM_FRAGMENT_MAIN_BEGIN: clipTest("vPositionW"),
          }
        : null;
    }
  }
  return new SolidLookClipPlugin();
}

// ---------- G-buffer: view normal (octahedral) + object id ----------

Effect.ShadersStore.wbGBufferVertexShader = `
precision highp float;
attribute vec3 position;
attribute vec3 normal;
attribute float objectId;
#include<morphTargetsVertexGlobalDeclaration>
#include<morphTargetsVertexDeclaration>[0..maxSimultaneousMorphTargets]
#include<bonesDeclaration>
#include<instancesDeclaration>
uniform mat4 view;
uniform mat4 viewProjection;
varying vec3 vNormalV;
varying vec3 vPosV;
varying vec3 vPosW;
varying float vId;
void main(void) {
  vec3 positionUpdated = position;
  vec3 normalUpdated = normal;
#include<morphTargetsVertexGlobal>
#include<morphTargetsVertex>[0..maxSimultaneousMorphTargets]
#include<instancesVertex>
#include<bonesVertex>
  vec3 c0 = finalWorld[0].xyz, c1 = finalWorld[1].xyz, c2 = finalWorld[2].xyz;
  vec3 nW = cross(c1, c2) * normalUpdated.x + cross(c2, c0) * normalUpdated.y + cross(c0, c1) * normalUpdated.z;
  vNormalV = (view * vec4(nW, 0.0)).xyz;
  vec4 pW = finalWorld * vec4(positionUpdated, 1.0);
  vPosV = (view * pW).xyz;
  vPosW = pW.xyz;
  vId = objectId;
  gl_Position = viewProjection * pW;
}`;

Effect.ShadersStore.wbGBufferFragmentShader = `
precision highp float;
varying vec3 vNormalV;
varying vec3 vPosV;
varying vec3 vPosW;
varying float vId;
#ifdef WB_CLIP
${clipNames.map((n) => `uniform mat4 ${n};`).join("\n")}
${CLIP_FUNCTION}
#endif
vec2 wbSignNZ(vec2 v) { return vec2(v.x >= 0.0 ? 1.0 : -1.0, v.y >= 0.0 ? 1.0 : -1.0); }
vec2 wbOctEncode(vec3 n) {
  n /= (abs(n.x) + abs(n.y) + abs(n.z));
  return n.z >= 0.0 ? n.xy : (1.0 - abs(n.yx)) * wbSignNZ(n.xy);
}
void main(void) {
#ifdef WB_CLIP
  ${clipTest("vPosW")}
#endif
  vec3 n = normalize(vNormalV);
  if (dot(n, -vPosV) < 0.0) n = -n;   // toward the camera (at the view-space origin), as in the main pass
#ifdef WB_NO_CAVITY
  gl_FragColor = vec4(wbOctEncode(n), 0.5, floor(vId + 0.5));   // b = 0.5: no cavity, no outline
#else
  gl_FragColor = vec4(wbOctEncode(n), 1.0, floor(vId + 0.5));
#endif
}`;

// ---------- glow pass for clipped meshes ----------

// The GlowLayer draws every mesh with its own glow shader, which skips material plugins, so the
// clip has to be repeated there: clipped meshes get this material in each glow layer. It writes the
// colour the layer would have used (emissive or customEmissiveColorSelector, x intensity) inside the
// boxes and nothing outside, so the hidden parts neither glow nor hide glow behind them.
Effect.ShadersStore.wbGlowClipVertexShader = `
precision highp float;
attribute vec3 position;
#include<morphTargetsVertexGlobalDeclaration>
#include<morphTargetsVertexDeclaration>[0..maxSimultaneousMorphTargets]
#include<bonesDeclaration>
#include<instancesDeclaration>
uniform mat4 viewProjection;
varying vec3 vPosW;
void main(void) {
  vec3 positionUpdated = position;
#include<morphTargetsVertexGlobal>
#include<morphTargetsVertex>[0..maxSimultaneousMorphTargets]
#include<instancesVertex>
#include<bonesVertex>
  vec4 pW = finalWorld * vec4(positionUpdated, 1.0);
  vPosW = pW.xyz;
  gl_Position = viewProjection * pW;
}`;

Effect.ShadersStore.wbGlowClipFragmentShader = `
precision highp float;
varying vec3 vPosW;
uniform vec4 glowColor;
${clipNames.map((n) => `uniform mat4 ${n};`).join("\n")}
${CLIP_FUNCTION}
void main(void) {
  ${clipTest("vPosW")}
  gl_FragColor = glowColor;
}`;

// ---------- composite: curvature + outline (uniforms, so one shader serves any look) ----------

Effect.ShadersStore.wbCompositeFragmentShader = `
precision highp float;
varying vec2 vUV;
uniform sampler2D textureSampler;
uniform sampler2D gbufferSampler;
uniform vec2 texel;
uniform vec2 cavity;        // ridge, valley control (0 = off)
uniform vec4 outline;       // rgb, a = on
vec2 wbSignNZ(vec2 v) { return vec2(v.x >= 0.0 ? 1.0 : -1.0, v.y >= 0.0 ? 1.0 : -1.0); }
vec3 wbOctDecode(vec2 e) {
  vec3 n = vec3(e.xy, 1.0 - abs(e.x) - abs(e.y));
  if (n.z < 0.0) n.xy = (1.0 - abs(n.yx)) * wbSignNZ(n.xy);
  return normalize(n);
}
vec3 toLinear(vec3 c) { return mix(c / 12.92, pow((c + 0.055) / 1.055, vec3(2.4)), step(vec3(0.04045), c)); }
vec3 toSRGB(vec3 c) { return mix(c * 12.92, 1.055 * pow(c, vec3(1.0 / 2.4)) - 0.055, step(vec3(0.0031308), c)); }
float softClamp(float c, float control) {
  if (c < 0.5 / control) return c * (1.0 - c * control);
  return 0.25 / control;
}
void main(void) {
#ifdef WB_DEBUG_GBUFFER
  // debug (?wbGBuffer in the URL): what the outline pass sees. Normal as colour, x a stripe per
  // object id; black = nothing drawn
  vec4 gd = texture2D(gbufferSampler, vUV);
  float idTint = 0.6 + 0.4 * fract(gd.a * 0.618034);
  gl_FragColor = vec4(gd.b > 0.0 ? (wbOctDecode(gd.rg) * 0.5 + 0.5) * idTint : vec3(0.0), 1.0);
  return;
#endif
  vec3 col = toLinear(texture2D(textureSampler, vUV).rgb);
  vec4 g = texture2D(gbufferSampler, vUV);
  vec4 gU = texture2D(gbufferSampler, vUV + vec2(0.0, texel.y));
  vec4 gD = texture2D(gbufferSampler, vUV - vec2(0.0, texel.y));
  vec4 gR = texture2D(gbufferSampler, vUV + vec2(texel.x, 0.0));
  vec4 gL = texture2D(gbufferSampler, vUV - vec2(texel.x, 0.0));
  // b: 0 = empty, 0.5 = flat (no lines, drawn as its own shader made it), 1 = normal
  if (abs(g.b - 0.5) < 0.25) { gl_FragColor = vec4(toSRGB(max(col, vec3(0.0))), 1.0); return; }
  if ((cavity.x > 0.0 || cavity.y > 0.0) && g.b > 0.75 && gU.a == gD.a && gR.a == gL.a && !(gU.a == gR.a && gR.a == 0.0)) {
    float diff = (wbOctDecode(gU.rg).y - wbOctDecode(gD.rg).y) + (wbOctDecode(gR.rg).x - wbOctDecode(gL.rg).x);
    float curvature = diff < 0.0 ? (cavity.y > 0.0 ? -2.0 * softClamp(-diff, cavity.y) : 0.0)
                                 : (cavity.x > 0.0 ? 2.0 * softClamp(diff, cavity.x) : 0.0);
    col *= clamp(1.0 + curvature, 0.0, 4.0);
  }
  // a flat neighbour counts as the same object: flat meshes get no outline on either side
  float same = float(gU.a == g.a || abs(gU.b - 0.5) < 0.25) + float(gD.a == g.a || abs(gD.b - 0.5) < 0.25)
             + float(gR.a == g.a || abs(gR.b - 0.5) < 0.25) + float(gL.a == g.a || abs(gL.b - 0.5) < 0.25);
  float opacity = outline.a * (1.0 - same * 0.25);
  col = outline.rgb * opacity + col * (1.0 - opacity);
  gl_FragColor = vec4(toSRGB(max(col, vec3(0.0))), 1.0);
}`;

// ---------------------------------------------------------------------------------------------

function mergeLook(look: LookSetup = {}): typeof DEFAULT_LOOK {
  const d = DEFAULT_LOOK;
  return {
    light: { ...d.light, ...look.light },
    shadow: { ...d.shadow, ...look.shadow },
    cavity: { ...d.cavity, ...look.cavity },
    outline: { ...d.outline, ...look.outline },
  };
}

function setupCamera(scene: Scene, cam: CameraSetup) {
  let camera =
    scene.activeCamera instanceof ArcRotateCamera ? scene.activeCamera : null;
  if (!camera) {
    camera = new ArcRotateCamera(
      "SolidLookCamera",
      0,
      Math.PI / 2,
      10,
      Vector3.Zero(),
      scene,
    );
    scene.activeCamera = camera;
  }
  if (cam.fov !== undefined) camera.fov = Tools.ToRadians(cam.fov);
  if (cam.minZ !== undefined) camera.minZ = cam.minZ;
  if (cam.maxZ !== undefined) camera.maxZ = cam.maxZ;
  if (cam.attachControl !== false) camera.attachControl(true);
  return camera;
}

export function applyQuality(
  scene: Scene,
  meshes: AbstractMesh[],
  options: {
    casters?: AbstractMesh[]; // cast shadows. default: every mesh added (now or later)
    receivers?: AbstractMesh[]; // receive shadows. default: every mesh added (now or later)
    setup?: Setup;
    /** Meshes created later that match are added automatically (checked one frame after creation,
     *  so parenting is done), e.g. `(m) => m.isDescendantOf(reelsRoot)`. */
    include?: (mesh: AbstractMesh) => boolean;
    /** Draw and light both sides of every face (for single planes such as leaves). Default:
     *  one-sided, back faces are culled. */
    doubleSided?: boolean;
    /** Sets where shadows fall (and the shadow-side darkening), read every frame; the shading
     *  keeps look.light, like the Blender studio light (look.shadow.direction is then unused). */
    light?: DirectionalLight;
    /** Cut matching meshes (and their instances) to the inside of these unit boxes (up to 4),
     *  e.g. reel symbols to the reel window. They don't cast shadows. */
    clip?: {
      boxes: AbstractMesh[] | (() => AbstractMesh[]); // a function is read every frame
      meshes: (mesh: AbstractMesh) => boolean;
    };
    /** Meshes whose current material is one of these get no cavity and no outline (they still
     *  hide the lines behind them, once added via `meshes`/`include`). Re-checked every frame, so swapping materials at runtime works. */
    noLines?: Material[];
    /** Anti-aliasing mode, e.g. from DeviceService; default ANTI_ALIAS.mode. */
    antiAlias?: AntiAliasMode;
  } = {},
) {
  for (const [key, list] of [
    ["casters", options.casters],
    ["receivers", options.receivers],
  ] as const) {
    if (list?.some((m) => !m))
      console.error(
        `applyQuality: options.${key} has a missing mesh (undefined/null); it is skipped.`,
      );
  }
  const renderPolicy = registry.getService(DeviceService).getRenderPolicy();
  const q = {
    preset: "custom",
    shadows: true,
    shadowMapSize: renderPolicy.shadowMapSize,
    outline: true,
    curvature: true,
    specular: false,
    motionAA: "off",
    motionResolution: 1,
    shadowBlur: 11,
    shadowBlurScale: 2,
    shadowSharpness: 200,
    animShadows: false,
  };
  const look = mergeLook(options.setup?.look);
  const engine = scene.getEngine();
  const camSetup = options.setup?.camera;
  const camera = camSetup ? setupCamera(scene, camSetup) : scene.activeCamera!;

  /** Jump to a named view from setup.camera.views (ArcRotateCamera only). */
  const setView = (name: string) => {
    const v = camSetup?.views?.[name];
    if (!v || !(camera instanceof ArcRotateCamera)) return false;
    if (v.target) camera.setTarget(Vector3.FromArray(v.target));
    if (v.alpha !== undefined) camera.alpha = Tools.ToRadians(v.alpha);
    if (v.beta !== undefined) camera.beta = Tools.ToRadians(v.beta);
    if (v.radius !== undefined) camera.radius = v.radius;
    return true;
  };
  if (camSetup?.view) setView(camSetup.view);

  engine.setHardwareScalingLevel(
    Math.max(renderPolicy.hardwareScalingLevel, 0.5),
  );

  // tint: lerp of the mesh colour toward ShaderCreator.workbenchLerpColor by workbenchLerpValue.
  // Read once per frame from the material bind (the colour may be mutated or replaced), converted
  // sRGB -> linear only when it changes; the plugin then copies 4 floats into the UBO. No recompiles.
  // The fire is 3 fake point lights (ShaderCreator.workbenchFireLights: mask, volcano, wheel):
  // workbenchLerpFireColor over a linear sphere falloff (own position / radius / strength), all
  // x workbenchLerpValue, so night only.
  const tint: Tint = {
    color: new Color3(),
    amount: 0,
    fireColor: new Color3(),
    fireAmount: 0,
    firePos: fireNames.map(() => new Vector3()),
    fireInvRadius: fireNames.map(() => 0),
    fireStrength: new Vector3(),
  };
  const tintSrgb = new Color3(-1, -1, -1);
  const fireSrgb = new Color3(-1, -1, -1);
  const clamp01 = (v: number) => Math.min(Math.max(v, 0), 1);
  const updateTint = () => {
    const c = ShaderCreator.workbenchLerpColor;
    if (!c.equals(tintSrgb)) {
      tintSrgb.copyFrom(c);
      c.toLinearSpaceToRef(tint.color, true);
    }
    const fc = ShaderCreator.workbenchLerpFireColor;
    if (!fc.equals(fireSrgb)) {
      fireSrgb.copyFrom(fc);
      fc.toLinearSpaceToRef(tint.fireColor, true);
    }
    const lerp = clamp01(ShaderCreator.workbenchLerpValue);
    tint.amount = lerp;
    const lights = ShaderCreator.workbenchFireLights;
    for (let i = 0; i < FIRE_SLOTS; i++) {
      const l = lights[i];
      tint.firePos[i].copyFrom(l.position);
      tint.fireInvRadius[i] = 1 / Math.max(l.radius, 1e-4);
    }
    // > 1 = brighter, 0 = off
    tint.fireStrength.set(
      Math.max(lights[0].strength, 0),
      Math.max(lights[1].strength, 0),
      Math.max(lights[2].strength, 0),
    );
    const anyFire =
      tint.fireStrength.x + tint.fireStrength.y + tint.fireStrength.z > 0;
    tint.fireAmount = anyFire ? lerp : 0; // 0 = the shader skips all fire
  };
  updateTint();

  // Per-frame work, no observer: run from the SolidLook bind Babylon does anyway, once per frame
  // however many SolidLook materials are drawn.
  let syncShadowLight: (() => void) | null = null;
  let boundFrame = -1;
  const onBind = () => {
    if (engine.frameId === boundFrame) return;
    boundFrame = engine.frameId;
    updateTint();
    syncShadowLight?.();
  };

  // material (forceGLSL: the plugin injects GLSL; on WebGPU Babylon converts it to WGSL)
  const makeMaterial = (name: string) => {
    const m = new StandardMaterial(name, scene, true);
    m.backFaceCulling = !options.doubleSided;
    m.diffuseColor = new Color3(0.8, 0.8, 0.8);
    m.specularColor = Color3.Black();
    m.maxSimultaneousLights = 1;
    addSolidLookPlugin(
      m,
      mainPassCode(look, !!q.shadows),
      look.light,
      look.shadow.direction,
      options.light ?? null,
      tint,
      onBind,
    );
    return m;
  };
  const material = makeMaterial("SolidLook");

  // clip: a second material (and G-buffer material below) for the meshes cut to the boxes
  const clip = options.clip;
  const clipMats = clipNames.map(() => CLIP_UNUSED.clone());
  let clipWarned = false;
  const clipBoxes = (): AbstractMesh[] => {
    const boxes =
      typeof clip?.boxes === "function" ? clip.boxes() : clip?.boxes;
    if (Array.isArray(boxes)) return boxes;
    if (clip && !clipWarned) {
      clipWarned = true;
      console.error(
        "applyQuality: clip.boxes is not an array of meshes (got " +
          boxes +
          "); nothing is clipped-in until it is.",
      );
    }
    return [];
  };
  // Box inverses follow the boxes' own world-matrix updates (only when a box actually moves), so
  // nothing runs per frame. The box list is re-read whenever meshes are added (start + include).
  let clipSubs: { box: AbstractMesh; obs: Observer<TransformNode> }[] = [];
  const syncClipBoxes = () => {
    const boxes = clipBoxes().slice(0, CLIP_SLOTS);
    if (
      boxes.length === clipSubs.length &&
      boxes.every((b, i) => b === clipSubs[i].box)
    )
      return;
    for (const { box, obs } of clipSubs)
      box.onAfterWorldMatrixUpdateObservable.remove(obs);
    clipMats.forEach((m) => m.copyFrom(CLIP_UNUSED));
    clipSubs = boxes.map((box, i) => {
      box.computeWorldMatrix(true).invertToRef(clipMats[i]);
      return {
        box,
        obs: box.onAfterWorldMatrixUpdateObservable.add((n) =>
          n.getWorldMatrix().invertToRef(clipMats[i]),
        ),
      };
    });
  };
  let clipMaterial: StandardMaterial | null = null;
  if (clip) {
    clipMaterial = makeMaterial("SolidLookClipped");
    addClipPlugin(clipMaterial, clipMats);
  }

  // shadows, shadowMapSize, shadowBlur, shadowBlurScale, shadowSharpness; drawn once
  let shadowLight: DirectionalLight | null = null;
  let shadowGen: ShadowGenerator | null = null;
  if (q.shadows) {
    scene.shadowsEnabled = true;
    const light = (shadowLight = new DirectionalLight(
      "SolidLookShadowLight",
      Vector3.FromArray(look.shadow.direction),
      scene,
    ));
    light.diffuse = Color3.Black();
    light.specular = Color3.Black();
    light.autoUpdateExtends = true;
    light.autoCalcShadowZBounds = true;
    shadowGen = new ShadowGenerator(q.shadowMapSize, light);
    shadowGen.darkness = 0;
    if (q.shadowBlur > 0) {
      // blurred close-exponential map: soft edges, the blur is baked into the render-once map
      shadowGen.useBlurCloseExponentialShadowMap = true;
      shadowGen.useKernelBlur = true;
      shadowGen.blurKernel = q.shadowBlur;
      shadowGen.blurScale = q.shadowBlurScale;
      shadowGen.depthScale = q.shadowSharpness;
      shadowGen.bias = 0.002;
      shadowGen.normalBias = 0.02;
    } else {
      // shadowBlur 0: sharp PCF edges, about one shadow-map texel wide
      shadowGen.usePercentageCloserFiltering = true;
      shadowGen.filteringQuality = ShadowGenerator.QUALITY_LOW;
      shadowGen.bias = 0.0008;
      shadowGen.normalBias = 0.02;
    }
    for (const m of (options.casters ?? []).filter(Boolean))
      shadowGen.addShadowCaster(m, false);
    shadowGen.getShadowMap()!.refreshRate =
      RenderTargetTexture.REFRESHRATE_RENDER_ONCE;
    if (options.light) {
      const driver = options.light;
      const map = shadowGen.getShadowMap()!;
      light.direction.copyFrom(lightDirection(driver));
      // a moved driver redraws the (render-once) map on the next frame
      syncShadowLight = () => {
        const d = lightDirection(driver);
        if (!light.direction.equalsWithEpsilon(d, 1e-5)) {
          light.direction.copyFrom(d);
          map.resetRefreshCounter();
        }
      };
    }
  }

  // outline, curvature: G-buffer of the same meshes
  let gbuffer: RenderTargetTexture | null = null;
  // G-buffer materials by [clipped + 2 * noCavity]
  const gbMats: (ShaderMaterial | null)[] = [null, null, null, null];
  let makeGbMaterial:
    ((name: string, clipped: boolean, flat: boolean) => ShaderMaterial) | null =
    null;
  const noCavity = options.noLines?.length ? new Set(options.noLines) : null;
  if (q.outline || q.curvature) {
    const halfType = engine.getCaps().textureHalfFloatRender
      ? Constants.TEXTURETYPE_HALF_FLOAT
      : Constants.TEXTURETYPE_FLOAT;
    const size = () => ({
      width: engine.getRenderWidth(),
      height: engine.getRenderHeight(),
    });
    makeGbMaterial = (name: string, clipped: boolean, flat: boolean) => {
      const m = new ShaderMaterial(name, scene, "wbGBuffer", {
        attributes: ["position", "normal", "objectId"],
        uniforms: [
          "world",
          "view",
          "viewProjection",
          ...(clipped ? clipNames : []),
        ],
        defines: [
          "#define NORMAL",
          ...(clipped ? ["#define WB_CLIP"] : []),
          ...(flat ? ["#define WB_NO_CAVITY"] : []),
        ],
      });
      m.backFaceCulling = !options.doubleSided;
      if (clipped) clipNames.forEach((n, k) => m.setMatrix(n, clipMats[k])); // same objects, updated per frame
      return m;
    };
    gbMats[0] = makeGbMaterial("wbGBufferMat", false, false);
    if (clip) gbMats[1] = makeGbMaterial("wbGBufferClipMat", true, false);
    if (noCavity) {
      gbMats[2] = makeGbMaterial("wbGBufferFlatMat", false, true);
      if (clip) gbMats[3] = makeGbMaterial("wbGBufferClipFlatMat", true, true);
    }
    const gb = (gbuffer = new RenderTargetTexture("wbGBuffer", size(), scene, {
      generateMipMaps: false,
      type: halfType,
      samplingMode: Texture.NEAREST_SAMPLINGMODE,
      generateDepthBuffer: true,
      format: Constants.TEXTUREFORMAT_RGBA,
    }));
    gb.wrapU = gb.wrapV = Texture.CLAMP_ADDRESSMODE;
    gb.clearColor = new Color4(0, 0, 0, 0);
    gb.activeCamera = camera;
    gb.renderList = [];
    scene.customRenderTargets.push(gb);
    engine.onResizeObservable.add(() => gb.resize(size()));

    // strength -> softClamp control, as the curvature formula expects (0 = off)
    const control = (s: number, k: number) =>
      q.curvature && s > 0 ? k / (s * s) : 0;
    const ridge = control(look.cavity.ridge, 0.5);
    const valley = control(look.cavity.valley, 0.7);
    const oc = look.outline.color;
    const composite = new PostProcess(
      "wbComposite",
      "wbComposite",
      ["texel", "cavity", "outline"],
      ["gbufferSampler"],
      1.0,
      camera,
      Texture.NEAREST_SAMPLINGMODE,
      engine,
      false,
      // debug: ?wbGBuffer in the URL shows the outline pass's G-buffer (compiled out otherwise)
      typeof location !== "undefined" &&
        new URLSearchParams(location.search).has("wbGBuffer")
        ? "#define WB_DEBUG_GBUFFER"
        : undefined,
    );
    composite.onApply = (effect) => {
      effect.setTexture("gbufferSampler", gb);
      effect.setFloat2(
        "texel",
        1 / engine.getRenderWidth(),
        1 / engine.getRenderHeight(),
      );
      effect.setFloat2("cavity", ridge, valley);
      effect.setFloat4("outline", oc[0], oc[1], oc[2], q.outline ? 1 : 0);
    };
  }

  // glow: clipped meshes are cut in every GlowLayer too (layers made before or after this call)
  const glowLayers = new Map<
    GlowLayer,
    { mat: ShaderMaterial; done: WeakSet<AbstractMesh> }
  >();
  const glowColor = new Color4();
  const makeGlowMaterial = (layer: GlowLayer) => {
    const m = new ShaderMaterial(
      `wbGlowClip_${layer.name}`,
      scene,
      "wbGlowClip",
      {
        attributes: ["position"],
        uniforms: ["world", "viewProjection", "glowColor", ...clipNames],
      },
    );
    clipNames.forEach((n, k) => m.setMatrix(n, clipMats[k]));
    m.setColor4("glowColor", glowColor); // by reference: filled per draw below
    const bind = m.bindForSubMesh.bind(m);
    m.bindForSubMesh = (world: Matrix, mesh: Mesh, subMesh: SubMesh) => {
      // the colour the layer itself would use for this mesh
      const src = sourceOf(mesh) as Mesh;
      const mat = subMesh.getMaterial() ?? src.material;
      const emissive = (mat as StandardMaterial | null)?.emissiveColor;
      if (layer.customEmissiveColorSelector && mat)
        layer.customEmissiveColorSelector(src, subMesh, mat, glowColor);
      else if (emissive && mat)
        glowColor.set(emissive.r, emissive.g, emissive.b, mat.alpha);
      else glowColor.copyFrom(layer.neutralColor);
      glowColor.scaleInPlace(layer.getEffectIntensity(src));
      // ShaderMaterial uploads uniforms (and bones) only when the material changes between draws;
      // the colour differs per mesh, so always rebind
      scene.resetCachedMaterial();
      bind(world, mesh, subMesh);
    };
    return m;
  };
  const syncGlow = () => {
    if (!clip) return;
    for (const layer of scene.effectLayers) {
      if (layer.getClassName() !== "GlowLayer") continue;
      const glow = layer as GlowLayer;
      let entry = glowLayers.get(glow);
      if (!entry) {
        entry = { mat: makeGlowMaterial(glow), done: new WeakSet() };
        glowLayers.set(glow, entry);
        const e = entry;
        glow.onDisposeObservable.addOnce(() => {
          glowLayers.delete(glow);
          e.mat.dispose();
        });
      }
      for (const d of known) {
        if (entry.done.has(d) || !clipped.has(sourceOf(d))) continue;
        entry.done.add(d);
        glow.setMaterialForRendering(d, entry.mat);
      }
    }
  };
  if (clip)
    // next frame: the layer is announced from its constructor, before it is fully set up
    scene.onNewEffectLayerAddedObservable.add(() =>
      scene.onBeforeRenderObservable.addOnce(syncGlow),
    );

  // ---- anti-aliasing: one mode, set once (ANTI_ALIAS at the top, or options.antiAlias) ----
  // The canvas has no MSAA (engine-creator): the scene draws through post-processes, never
  // straight to the canvas, so canvas MSAA only ever smoothed FXAA's full-screen quad.
  const aa = options.antiAlias ?? ANTI_ALIAS.mode;
  if (aa === "msaa") {
    // multisample the first post-process's target (the scene draw); outline/cavity lines are
    // drawn after the resolve and stay sharp. Without the composite pass, a pass gives a target.
    const target =
      camera._postProcesses.find((pp) => pp?.name === "wbComposite") ??
      new PassPostProcess(
        "wbMSAA",
        1.0,
        camera,
        Texture.BILINEAR_SAMPLINGMODE,
        engine,
      );
    target.samples = Math.min(
      ANTI_ALIAS.msaaSamples,
      engine.getCaps().maxMSAASamples || 1,
    );
  } else if (aa === "fxaa") {
    // one screen-space pass at the end: smooths everything, lines included, slightly softer
    new FxaaPostProcess(
      "wbFXAA",
      1.0,
      camera,
      Texture.BILINEAR_SAMPLINGMODE,
      engine,
    );
  }

  // ---- meshes: now and later ----
  // Instances draw with their source mesh's material and vertex buffers, so those are set up on
  // the source; every drawn mesh (instances too) gets its own object id for the outline, and has
  // to be in the G-buffer's render list or the lines behind it show through.
  const known = new Set<AbstractMesh>();
  const instanced = new WeakSet<Mesh>(); // sources using the per-instance objectId buffer
  let nextId = 1;
  const sourceOf = (m: AbstractMesh) =>
    m instanceof InstancedMesh ? m.sourceMesh : m;
  const receivers = options.receivers
    ? new Set(options.receivers.filter(Boolean).map(sourceOf))
    : null;

  const clipped = new WeakSet<AbstractMesh>(); // sources drawn with the clip materials
  const drawnOf = (src: AbstractMesh) =>
    src instanceof Mesh ? [src, ...src.instances] : [src];
  // only workbench meshes take the look (clones of set-up meshes arrive with it already); every
  // other mesh keeps its own material
  // G-buffer material for a drawn mesh, and the one last given to it
  const gbAssigned = new Map<AbstractMesh, ShaderMaterial>();
  const gbSkinned = new Map<AbstractMesh, ShaderMaterial[]>(); // per skinned source, by slot
  const assignGb = (d: AbstractMesh) => {
    if (!gbuffer) return;
    const src = sourceOf(d);
    const flat = !!noCavity && !!src.material && noCavity.has(src.material);
    const i = (clipped.has(src) && gbMats[1] ? 1 : 0) + (flat ? 2 : 0);
    let m = gbMats[i]!;
    if (src.skeleton && makeGbMaterial) {
      // ShaderMaterial binds bones only when the material or effect changes between draws, so
      // skinned meshes sharing one (same bone defines = same effect) drew with the previous
      // skinned mesh's bones: the volcano rock took the mask's and vanished from the G-buffer
      // (clouds' outlines through it). One material per skinned mesh: always its own bones.
      let own = gbSkinned.get(src);
      if (!own) gbSkinned.set(src, (own = []));
      m = own[i] ??= makeGbMaterial(
        `${m.name}_${src.name}`,
        (i & 1) === 1,
        (i & 2) === 2,
      );
    }
    if (gbAssigned.get(d) === m) return;
    gbAssigned.set(d, m);
    gbuffer.setMaterialForRendering(d, m);
  };
  const usesLook = (src: AbstractMesh) =>
    !!(src.material as WorkbenchMaterial | null)?.workbench ||
    src.material === material ||
    src.material === clipMaterial;

  // noLines: follow material swaps (e.g. win highlights) per source mesh instead of scanning
  const watched = new WeakSet<AbstractMesh>();
  const watchMaterial = (src: AbstractMesh) => {
    if (!gbuffer || !noCavity || watched.has(src)) return;
    watched.add(src);
    src.onMaterialChangedObservable.add(() => {
      for (const d of drawnOf(src)) if (known.has(d)) assignGb(d);
    });
  };

  const add = (list: AbstractMesh[]) => {
    syncClipBoxes();
    const boxes = clipBoxes();
    list = list.filter((m) => !boxes.includes(m));
    if (clip) {
      for (const m of list) {
        const src = sourceOf(m);
        if (clipped.has(src) || !clip.meshes(m)) continue;
        clipped.add(src);
        if (known.has(src)) {
          // already set up unclipped (e.g. an earlier, non-matching instance): switch it over
          if (usesLook(src)) src.material = clipMaterial;
          drawnOf(src).forEach(assignGb);
          if (shadowGen)
            for (const d of drawnOf(src))
              shadowGen.removeShadowCaster(d, false);
        }
      }
    }
    const fresh: AbstractMesh[] = [];
    for (const m of list) {
      const src = sourceOf(m);
      for (const d of src instanceof Mesh ? [src, ...src.instances] : [src]) {
        if (!known.has(d)) {
          known.add(d);
          fresh.push(d);
        }
      }
    }
    if (!fresh.length) {
      syncGlow(); // meshes switched over to clipped above
      return;
    }
    for (const d of fresh) {
      const src = sourceOf(d);
      watchMaterial(src);
      if (d === src && usesLook(src)) {
        src.material = clipped.has(src) ? clipMaterial : material;
        src.hasVertexAlpha = false;
        src.useVertexColors = src.isVerticesDataPresent(VertexBuffer.ColorKind);
        src.receiveShadows = !!q.shadows && (!receivers || receivers.has(src));
        // the material takes one light; keep the scene's other lights off so it is the shadow one
        for (const other of scene.lights)
          if (other !== shadowLight) other.excludedMeshes.push(src);
      }
      if (src instanceof Mesh && src.instances.length) {
        if (!instanced.has(src)) {
          // first instance seen: give the source a per-instance id. The per-vertex one is left in
          // place (the instanced buffer takes precedence): removing it disposed the shared geometry's
          // VAOs mid-game ("glDrawElements: Must have element array buffer bound")
          src.registerInstancedBuffer("objectId", 1);
          src.instancedBuffers.objectId = nextId++;
          instanced.add(src);
        }
        if (d !== src) d.instancedBuffers.objectId = nextId++;
      } else {
        d.setVerticesData(
          "objectId",
          new Float32Array(d.getTotalVertices()).fill(nextId++),
          false,
          1,
        );
      }
    }
    if (shadowGen && !options.casters) {
      // clipped meshes would cast from their hidden parts, and the map is drawn once anyway
      for (const d of fresh)
        if (!clipped.has(sourceOf(d))) shadowGen.addShadowCaster(d, false);
      shadowGen.getShadowMap()!.resetRefreshCounter();
    }
    if (gbuffer) {
      gbuffer.renderList!.push(...fresh);
      fresh.forEach(assignGb);
    }
    syncGlow();
    // Babylon's dispose() only leaves shadow-map render lists, not custom render targets: drop
    // disposed meshes ourselves so the G-buffer never draws them and the lists don't grow forever
    for (const d of fresh) {
      d.onDisposeObservable.addOnce(() => {
        known.delete(d);
        gbAssigned.delete(d);
        gbSkinned.get(d)?.forEach((m) => m?.dispose());
        gbSkinned.delete(d);
        const rl = gbuffer?.renderList;
        const i = rl ? rl.indexOf(d) : -1;
        if (i >= 0) rl!.splice(i, 1);
        for (const layer of glowLayers.keys()) layer.setMaterialForRendering(d);
      });
    }
  };
  add(meshes);

  if (options.include) {
    const include = options.include;
    const pending: AbstractMesh[] = [];
    const flush = () =>
      add(pending.splice(0).filter((m) => !m.isDisposed() && include(m)));
    // one-shot on the next frame, only when meshes were created (parenting is done by then)
    scene.onNewMeshAddedObservable.add((m) => {
      if (!pending.length) scene.onBeforeRenderObservable.addOnce(flush);
      pending.push(m);
    });
  }

  return { material, camera, setView, add };
}
