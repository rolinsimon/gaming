import type { Camera } from "@babylonjs/core/Cameras/camera";
import { Constants } from "@babylonjs/core/Engines/constants";
import { Effect } from "@babylonjs/core/Materials/effect";
import { PostProcess } from "@babylonjs/core/PostProcesses/postProcess";

import { Log } from "@kumu/utils";

import { emitAnimationEvent } from "@3d/utils/emitAudioEvent";
import { EngineCreator } from "./engine-creator";

export interface VortexOptions {
  /** Point of origin, 0-1 proportion of canvas width (0 = left). */
  x?: number;
  /** Point of origin, 0-1 proportion of canvas height (0 = top). */
  y?: number;
  /** Rotation at the origin at full strength, in radians. */
  twist?: number;
  /** Pull towards origin, 0 = none, 1 = strong. */
  pull?: number;
  /**
   * Affected area, proportion of canvas width/height centred on the origin.
   * 0.6 = central 60%; outside it the image is untouched.
   */
  area?: number;
  /** Motion-blur streak amount, 0 = none. */
  blur?: number;
  /** Tween duration in seconds. */
  duration?: number;
  /** gsap ease. */
  ease?: string;
}

export interface VortexStopOptions {
  duration?: number;
  ease?: string;
}

const VORTEX_DEFAULTS: Required<VortexOptions> = {
  x: 0.5,
  y: 0.5,
  twist: Math.PI * 0.8,
  pull: 0.3,
  area: 0.6,
  blur: 0.12,
  duration: 1.4,
  ease: "elastic.out(1, 0.6)",
};

export interface LightningOptions {
  /** Colour at the first strike. */
  colorFrom?: string;
  /** Colour the flash fades into. */
  colorTo?: string;
  /** Peak flash opacity, 0-1 (like the layer opacity in GIMP). */
  intensity?: number;
  /** Number of flickers. */
  flashes?: number;
  /** Fade-out time after the last flicker, seconds. */
  decay?: number;
  /** Light fade from top to bottom, 0 = even, 1 = bottom unlit. */
  falloff?: number;
  /** Blend mode of the flash colour over the scene (GIMP-style). */
  blend?: LightningBlend;
}

export type LightningBlend =
  | "linear-light"
  | "normal"
  | "screen"
  | "overlay"
  | "soft-light"
  | "add"
  | "multiply";

const BLEND_MODES: Record<LightningBlend, number> = {
  "linear-light": 0,
  normal: 1,
  screen: 2,
  overlay: 3,
  "soft-light": 4,
  add: 5,
  multiply: 6,
};

const LIGHTNING_DEFAULTS: Required<LightningOptions> = {
  intensity: 3,
  colorFrom: "#f2feff",
  colorTo: "#85f5ff",
  blend: "overlay",
  falloff: 0.6,
  flashes: 7,
  decay: 0.7,
};

const hexToRgb = (hex: string): [number, number, number] => {
  const h = hex.replace("#", "");
  const full = h.length === 3 ? [...h].map((c) => c + c).join("") : h;
  const n = parseInt(full, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
};

// Babylon post-process fragment: vUV / textureSampler come from the built-in
// "postprocess" vertex shader (uv bottom-up, as before).
const SHADER_NAME = "chompVortex";

const FRAG = `
precision highp float;
varying vec2 vUV;
uniform sampler2D textureSampler;
uniform vec2 uCenter;
uniform float uAspect;
uniform float uProgress;
uniform float uTwist;
uniform float uPull;
uniform vec2 uArea;
uniform float uBlur;
uniform vec3 uFlashColor;
uniform float uFlashAlpha;
uniform float uFlashFalloff;
uniform float uFlashBlend;

const int SAMPLES = 8;

vec2 warp(vec2 uv, float p) {
  vec2 d = uv - uCenter;
  // 1 at origin, 0 at the edge of the area ellipse => edges untouched
  float e = length(d / uArea);
  float f = 1.0 - smoothstep(0.0, 1.0, e);
  d.x *= uAspect;
  float ang = uTwist * p * f * f;
  float s = sin(ang);
  float c = cos(ang);
  d = vec2(c * d.x - s * d.y, s * d.x + c * d.y);
  // sample further out => content pulled towards origin
  d *= 1.0 + uPull * p * f;
  d.x /= uAspect;
  return uCenter + d;
}

vec3 blendMode(vec3 b, vec3 c) {
  if (uFlashBlend < 0.5) return b + 2.0 * c - 1.0;                 // linear light
  if (uFlashBlend < 1.5) return c;                                 // normal
  if (uFlashBlend < 2.5) return 1.0 - (1.0 - b) * (1.0 - c);       // screen
  if (uFlashBlend < 3.5) return mix(2.0 * b * c,                   // overlay
    1.0 - 2.0 * (1.0 - b) * (1.0 - c), step(0.5, b));
  if (uFlashBlend < 4.5) return mix(                               // soft light
    b - (1.0 - 2.0 * c) * b * (1.0 - b),
    b + (2.0 * c - 1.0) * (sqrt(b) - b), step(0.5, c));
  if (uFlashBlend < 5.5) return b + c;                             // add
  return b * c;                                                    // multiply
}

vec3 vortex() {
  // Vortex idle => single plain sample
  if (abs(uProgress) < 0.0001) return texture2D(textureSampler, vUV).rgb;

  vec3 col = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < SAMPLES; i++) {
    float t = float(i) / float(SAMPLES - 1);
    float p = uProgress * (1.0 - uBlur * t);
    float w = 1.0 - t * 0.6;
    vec2 uv = warp(vUV, p);
    float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
    col += texture2D(textureSampler, clamp(uv, 0.0, 1.0)).rgb * inside * w;
    total += w;
  }
  return col / total;
}

void main() {
  vec3 base = vortex();

  // Lightning: blended flash colour, layer opacity = uFlashAlpha
  if (uFlashAlpha > 0.0) {
    vec3 lit = clamp(blendMode(base, uFlashColor), 0.0, 1.0);
    float a = uFlashAlpha * (1.0 - uFlashFalloff * (1.0 - vUV.y));
    base = mix(base, lit, a);
  }

  gl_FragColor = vec4(base, 1.0);
}`;

const UNIFORMS = [
  "uCenter",
  "uAspect",
  "uProgress",
  "uTwist",
  "uPull",
  "uArea",
  "uBlur",
  "uFlashColor",
  "uFlashAlpha",
  "uFlashFalloff",
  "uFlashBlend",
];

/**
 * Screen effects drawn by the Babylon engine itself (no second WebGL context):
 * vortex + lightning share one post-process, appended to the end of the
 * active camera's chain only while an effect runs, so idle frames cost nothing.
 */
export class CanvasCreator {
  static engineCanvas: HTMLCanvasElement;
  static container: HTMLElement;

  // Vortex
  static vortexActive = false;
  static vortexState = { progress: 0 };
  static vortexOptions: Required<VortexOptions> = { ...VORTEX_DEFAULTS };

  private static tween?: gsap.core.Tween;

  // Lightning
  static lightningActive = false;
  static lightningState = { alpha: 0, color: [1, 1, 1], falloff: 0, blend: 0 };
  private static lightningTl?: gsap.core.Timeline;

  // Post-process (created on first use: the camera does not exist at create())
  private static postProcess: PostProcess | null = null;
  private static postProcessCamera: Camera | null = null;
  /** Slot left null by detachPostProcess, reused so the camera list never grows. */
  private static postProcessSlot = -1;
  private static attachPending = false;

  static create = async (
    engineCanvas: HTMLCanvasElement = EngineCreator.canvas,
  ): Promise<void> => {
    if (!engineCanvas?.parentElement) {
      Log.throw("[CanvasCreator] Engine canvas missing or not attached");
    }

    CanvasCreator.engineCanvas = engineCanvas;
    CanvasCreator.container = engineCanvas.parentElement!;

    Effect.ShadersStore[`${SHADER_NAME}FragmentShader`] = FRAG;

    // Compile the shader now: attaching a not-yet-ready post-process makes
    // Babylon skip the final pass, so the canvas shows a stale frame (blink).
    CanvasCreator.postProcess ??= CanvasCreator.createPostProcess();
  };

  // ------------------------------------------------------------- Lightning

  /**
   * Flickering flash over the whole scene, white -> blue.
   * Blended "Linear light" in the shader, so shapes stay readable.
   */
  static lightning = (options: LightningOptions = {}): Promise<void> => {
    const o = { ...LIGHTNING_DEFAULTS, ...options };
    const rnd = gsap.utils.random;
    const from = hexToRgb(o.colorFrom);
    const to = hexToRgb(o.colorTo);
    const st = CanvasCreator.lightningState;
    const anim = { alpha: 0, tint: 0 };

    CanvasCreator.lightningTl?.kill();
    CanvasCreator.lightningActive = true;
    CanvasCreator.attachRender();

    const update = (): void => {
      st.alpha = anim.alpha;
      st.falloff = o.falloff;
      st.blend = BLEND_MODES[o.blend] ?? 0;
      for (let c = 0; c < 3; c++) {
        st.color[c] = from[c] + (to[c] - from[c]) * anim.tint;
      }
    };

    return new Promise((resolve) => {
      emitAnimationEvent("lightning");

      const done = (): void => {
        st.alpha = 0;
        CanvasCreator.lightningActive = false;
        CanvasCreator.detachRenderIfIdle();
        resolve();
      };

      const tl = gsap.timeline({
        onUpdate: update,
        onComplete: done,
        onInterrupt: done,
      });

      for (let i = 0; i < o.flashes; i++) {
        const peak = o.intensity * (i === 0 ? 1 : rnd(0.55, 0.95));
        tl.to(anim, { alpha: peak, duration: 0.015, ease: "none" }).to(anim, {
          alpha: peak * rnd(0.05, 0.25),
          duration: rnd(0.03, 0.07),
          ease: "power2.out",
        });
        if (i < o.flashes - 1) tl.to({}, { duration: rnd(0.01, 0.045) });
      }
      tl.to(anim, { alpha: 0, duration: o.decay, ease: "power2.out" });
      // Colour drifts white -> blue across the whole strike
      tl.to(anim, { tint: 1, duration: tl.duration(), ease: "power1.in" }, 0);

      CanvasCreator.lightningTl = tl;
    });
  };

  // ------------------------------------------------------------ Render hook

  /** Puts the effect pass at the end of the active camera's post-process chain
   * (after composite / FXAA, i.e. on the final image, as the old overlay did). */
  private static attachRender = (): void => {
    if (CanvasCreator.postProcessCamera) return;
    const camera = EngineCreator.engine.scenes[0]?.activeCamera;
    if (!camera) return;

    const pp = (CanvasCreator.postProcess ??=
      CanvasCreator.createPostProcess());

    // Not compiled yet => attach when ready (until then the scene renders
    // as normal, the vortex starts at progress ~0 so nothing is lost).
    if (!pp.isReady()) {
      if (CanvasCreator.attachPending) return;
      CanvasCreator.attachPending = true;
      pp.getEffect().executeWhenCompiled(() => {
        CanvasCreator.attachPending = false;
        if (CanvasCreator.vortexActive || CanvasCreator.lightningActive) {
          CanvasCreator.attachRender();
        }
      });
      return;
    }

    const list = camera._postProcesses;
    const slot = CanvasCreator.postProcessSlot;
    const reuse = slot >= 0 && slot === list.length - 1 && list[slot] === null;
    CanvasCreator.postProcessSlot = camera.attachPostProcess(
      pp,
      reuse ? slot : null,
    );
    CanvasCreator.postProcessCamera = camera;
  };

  private static detachRenderIfIdle = (): void => {
    if (CanvasCreator.vortexActive || CanvasCreator.lightningActive) return;
    const camera = CanvasCreator.postProcessCamera;
    if (!camera || !CanvasCreator.postProcess) return;
    camera.detachPostProcess(CanvasCreator.postProcess);
    CanvasCreator.postProcessCamera = null;
  };

  private static createPostProcess = (): PostProcess => {
    const engine = EngineCreator.engine;
    const pp = new PostProcess(
      "chompVortex",
      SHADER_NAME,
      UNIFORMS,
      null,
      1.0,
      null, // not attached yet: attachRender adds it to the camera
      Constants.TEXTURE_BILINEAR_SAMPLINGMODE,
      engine,
      // NOT reusable: reusable ping-pongs 2 textures and apply() reads the one
      // the previous pass did NOT just write => black / stale frame on start.
      false,
    );

    pp.onApply = (effect) => {
      const o = CanvasCreator.vortexOptions;
      const l = CanvasCreator.lightningState;
      // y given top-down, uv is bottom-up
      effect.setFloat2("uCenter", o.x, 1 - o.y);
      effect.setFloat(
        "uAspect",
        engine.getRenderWidth() / Math.max(1, engine.getRenderHeight()),
      );
      effect.setFloat("uProgress", CanvasCreator.vortexState.progress);
      effect.setFloat("uTwist", o.twist);
      effect.setFloat("uPull", o.pull);
      effect.setFloat2("uArea", o.area * 0.5, o.area * 0.5);
      effect.setFloat("uBlur", o.blur);
      effect.setFloat3("uFlashColor", l.color[0], l.color[1], l.color[2]);
      effect.setFloat("uFlashAlpha", l.alpha);
      effect.setFloat("uFlashFalloff", l.falloff);
      effect.setFloat("uFlashBlend", l.blend);
    };

    return pp;
  };

  // ---------------------------------------------------------------- Vortex

  static startVortex = (options: VortexOptions = {}): Promise<void> => {
    const opts = { ...VORTEX_DEFAULTS, ...options };
    CanvasCreator.vortexOptions = opts;

    CanvasCreator.vortexActive = true;
    CanvasCreator.attachRender();

    return CanvasCreator.tweenProgress(1, opts.duration, opts.ease);
  };

  static stopVortex = async (
    options: VortexStopOptions = {},
  ): Promise<void> => {
    if (!CanvasCreator.vortexActive) return;

    await CanvasCreator.tweenProgress(
      0,
      options.duration ?? CanvasCreator.vortexOptions.duration,
      options.ease ?? "elastic.in(1, 0.45)",
    );

    // A new start may have been issued while stopping.
    if (CanvasCreator.vortexState.progress !== 0) return;

    CanvasCreator.vortexActive = false;
    CanvasCreator.detachRenderIfIdle();
  };

  private static tweenProgress = (
    to: number,
    duration: number,
    ease: string,
  ): Promise<void> =>
    new Promise((resolve) => {
      CanvasCreator.tween?.kill();
      CanvasCreator.tween = gsap.to(CanvasCreator.vortexState, {
        progress: to,
        duration,
        ease,
        onComplete: () => resolve(),
        onInterrupt: () => resolve(),
      });
    });
}
