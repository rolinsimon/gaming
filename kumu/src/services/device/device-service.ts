import { BaseService } from '@kumu/services/base-service';
import { CanvasService } from '@kumu/services/canvas/canvas-service';
import {
  DeviceInformation,
  Platform,
} from '@kumu/services/device/device-information';
import { Log } from '@kumu/utils';
import gsap from 'gsap';

export type WebGLSupport = 'none' | 'webgl1' | 'webgl2';
export type DeviceTier = 'low' | 'mid' | 'high';

export interface GraphicsCaps {
  webgl: WebGLSupport;
  maxTextureSize: number;
  maxRenderbufferSize: number;
  maxTextureUnits: number;
  maxVertexTextureUnits: number;
  shaderHighpFragment: boolean;
  shaderHighpVertex: boolean;
  anisotropy: number;
  /** True only when a 2×2 half-float framebuffer actually completed. */
  halfFloatRenderTarget: boolean;
}

export interface DeviceHints {
  deviceMemoryGB?: number;
  hardwareConcurrency?: number;
  prefersReducedMotion: boolean;
  isTouch: boolean;
  isMobileLikely: boolean;
}

export interface BenchmarkResult {
  score: number;
  cpuMs: number;
  gpuMs: number;
  tier: DeviceTier;
  reasons: string[];
}

export interface DeviceProfile {
  hints: DeviceHints;
  graphics: GraphicsCaps;
  benchmark: BenchmarkResult;
}

export interface AnimationProfile {
  tier: DeviceTier;
  targetFps: number;
  textureAtlasScale: 'sd' | 'md' | 'hd';
}

export interface RenderPolicy {
  platform: Platform;
  /** Babylon hardware-scaling level: render size = CSS size / level. */
  hardwareScalingLevel: number;
  shadowMapSize: number;
  /** Pixi canvas backing pixels per CSS pixel. */
  canvasResolution: number;
  /** MSAA on the Pixi canvas; only worth its cost below 2× density. */
  canvasAntialias: boolean;
}

type Cached = { t: number; v: DeviceProfile };

export class DeviceService extends BaseService {
  protected deviceInfo: DeviceInformation;

  protected static readonly CACHE_KEY = 'kumu_device_profile_v5';
  protected static readonly CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;

  protected static readonly IOS_RENDER_BUDGET: Record<
    DeviceTier,
    { hardwareScalingLevel: number; shadowMapSize: number }
  > = {
    high: { hardwareScalingLevel: 0.75, shadowMapSize: 4096 },
    mid: { hardwareScalingLevel: 1.0, shadowMapSize: 2048 },
    low: { hardwareScalingLevel: 1.25, shadowMapSize: 1024 },
  };

  /** Highest Pixi canvas resolution per platform and tier, before the device pixel ratio. */
  protected static readonly CANVAS_RESOLUTION_CAP: Record<
    Platform,
    Record<DeviceTier, number>
  > = {
    ios: { high: 3, mid: 2, low: 1.5 },
    android: { high: 2.5, mid: 2, low: 1.5 },
    desktop: { high: 2, mid: 2, low: 1.5 },
  };

  protected profile: DeviceProfile | null = null;

  constructor() {
    super();
    this.deviceInfo = new DeviceInformation();
  }

  public async init(): Promise<void> {
    await this.warmup();
  }

  public getDeviceInfo(): DeviceInformation {
    return this.deviceInfo;
  }

  // ---------------------------
  // Public API
  // ---------------------------

  public async getProfile(): Promise<DeviceProfile> {
    if (this.profile) return this.profile;

    const cached = this.loadCache();
    if (cached) {
      this.profile = cached;
      return cached;
    }

    const hints = this.getHints();
    const { caps, gl } = this.computeGraphicsCaps();
    try {
      const benchmark = await this.runBenchmark(hints, caps, gl);
      const profile: DeviceProfile = { hints, graphics: caps, benchmark };
      this.saveCache({ t: Date.now(), v: profile });
      this.profile = profile;
      return profile;
    } finally {
      this.releaseProbeContext(gl);
    }
  }

  /**
   * 3D framebuffer and shadow-map budget. Needs the profile from warmup.
   *
   * iOS jetsams the page instead of failing a large allocation, so it gets a
   * tiered render scale and a shadow map no bigger than half of
   * MAX_TEXTURE_SIZE (the blur needs a second target). Android and desktop
   * render at up to 2× device pixels with a shadow map up to 8192.
   *
   * The 2D canvas follows the device pixel ratio up to a per-platform, per-tier
   * cap (3× on high-tier iOS), never beyond MAX_RENDERBUFFER_SIZE.
   */
  public getRenderPolicy(): RenderPolicy {
    const platform = this.deviceInfo.getPlatform();
    const tier = this.profile?.benchmark.tier ?? 'low';
    const maxTextureSize = this.profile?.graphics.maxTextureSize ?? 0;
    const canvasResolution = this.getCanvasResolution(platform, tier);
    const canvas = {
      canvasResolution,
      canvasAntialias: canvasResolution < 2,
    };

    if (platform === 'ios') {
      const budget = DeviceService.IOS_RENDER_BUDGET[tier];
      const halfMax =
        maxTextureSize >= 512
          ? largestPowerOfTwoAtMost(Math.floor(maxTextureSize / 2))
          : budget.shadowMapSize;
      return {
        platform,
        hardwareScalingLevel: budget.hardwareScalingLevel,
        shadowMapSize: Math.min(budget.shadowMapSize, halfMax),
        ...canvas,
      };
    }

    const dpr =
      typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
    return {
      platform,
      hardwareScalingLevel: 1 / Math.min(dpr, 2),
      shadowMapSize: largestPowerOfTwoAtMost(
        Math.min(maxTextureSize || 2048, 2048),
      ),
      ...canvas,
    };
  }

  protected getCanvasResolution(platform: Platform, tier: DeviceTier): number {
    if (typeof window === 'undefined') {
      return 1;
    }
    const dpr = window.devicePixelRatio || 1;
    const cap = DeviceService.CANVAS_RESOLUTION_CAP[platform][tier];
    const maxRenderbufferSize = this.profile?.graphics.maxRenderbufferSize ?? 0;
    const longestEdge = Math.max(
      window.innerWidth,
      window.innerHeight,
      window.screen?.width ?? 0,
      window.screen?.height ?? 0,
    );
    const bufferCap =
      maxRenderbufferSize > 0 && longestEdge > 0
        ? maxRenderbufferSize / longestEdge
        : Infinity;
    return Math.max(1, Math.min(dpr, cap, bufferCap));
  }

  /** Half-float render targets are usable only when the probe framebuffer completed. */
  public canRenderHalfFloat(): boolean {
    return this.profile?.graphics.halfFloatRenderTarget === true;
  }

  public async getTier(): Promise<DeviceTier> {
    return (await this.getProfile()).benchmark.tier;
  }

  public async getWebGLSupport(): Promise<WebGLSupport> {
    return (await this.getProfile()).graphics.webgl;
  }

  public async getGraphicsCaps(): Promise<GraphicsCaps> {
    return (await this.getProfile()).graphics;
  }

  public async getBenchmark(): Promise<BenchmarkResult> {
    return (await this.getProfile()).benchmark;
  }

  /**
   * Returns a simplified animation profile based on device platform and tier.
   * Logic: mobile ? (ios ? iosProfile : androidProfile) : desktopProfile
   */
  public async getAnimationProfile(): Promise<AnimationProfile> {
    const { benchmark } = await this.getProfile();
    const { tier } = benchmark;

    const isMobile = this.deviceInfo.isMobile();
    const isIOS = this.deviceInfo.isIOS();

    if (isMobile) {
      if (isIOS) {
        return this.getIOSProfile(tier);
      }
      return this.getAndroidProfile(tier);
    }

    return this.getDesktopProfile(tier);
  }

  public async getDeviceProfile(): Promise<DeviceProfile> {
    const profile = await this.getProfile();

    return profile;
  }

  protected getAndroidProfile(tier: DeviceTier): AnimationProfile {
    if (tier === 'high') {
      return {
        tier,
        targetFps: 60,
        textureAtlasScale: 'hd',
      };
    }
    if (tier === 'mid') {
      return {
        tier,
        targetFps: 60,
        textureAtlasScale: 'md',
      };
    }
    return {
      tier,
      targetFps: 48,
      textureAtlasScale: 'sd',
    };
  }

  protected getIOSProfile(tier: DeviceTier): AnimationProfile {
    if (tier === 'high') {
      return {
        tier,
        targetFps: 60,
        textureAtlasScale: 'hd',
      };
    }
    if (tier === 'mid') {
      return {
        tier,
        targetFps: 60,
        textureAtlasScale: 'md',
      };
    }
    return {
      tier,
      targetFps: 48,
      textureAtlasScale: 'sd',
    };
  }

  protected getDesktopProfile(tier: DeviceTier): AnimationProfile {
    if (tier === 'high') {
      return {
        tier,
        targetFps: 60,
        textureAtlasScale: 'hd',
      };
    }
    if (tier === 'mid') {
      return {
        tier,
        targetFps: 60,
        textureAtlasScale: 'md',
      };
    }
    return {
      tier,
      targetFps: 48,
      textureAtlasScale: 'sd',
    };
  }

  /**
   * - Computes + caches device profile
   * - Applies CanvasService.TARGET_FPS from the derived animation profile
   */
  protected async warmup(): Promise<void> {
    await this.getProfile();
    const profile = await this.getAnimationProfile();
    Log.d(`[DeviceService] warmup`, profile);
    CanvasService.TARGET_FPS = profile.targetFps;
    gsap.ticker.fps(CanvasService.TARGET_FPS);
  }

  // ---------------------------
  // Hints
  // ---------------------------

  protected getHints(): DeviceHints {
    const deviceMemoryGB =
      typeof (navigator as any).deviceMemory === 'number'
        ? (navigator as any).deviceMemory
        : undefined;

    const hardwareConcurrency =
      typeof navigator.hardwareConcurrency === 'number'
        ? navigator.hardwareConcurrency
        : undefined;

    const prefersReducedMotion =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const isTouch =
      typeof navigator.maxTouchPoints === 'number'
        ? navigator.maxTouchPoints > 0
        : 'ontouchstart' in window;

    const isMobileLikely = this.deviceInfo.isMobile();

    return {
      deviceMemoryGB,
      hardwareConcurrency,
      prefersReducedMotion,
      isTouch,
      isMobileLikely,
    };
  }

  // ---------------------------
  // WebGL caps
  // ---------------------------

  protected computeGraphicsCaps(): {
    caps: GraphicsCaps;
    gl: WebGLRenderingContext | WebGL2RenderingContext | null;
  } {
    const canvas = document.createElement('canvas');
    canvas.width = 2;
    canvas.height = 2;

    const gl2 = canvas.getContext('webgl2', {
      antialias: false,
      depth: false,
      stencil: false,
      premultipliedAlpha: false,
    }) as WebGL2RenderingContext | null;

    const gl1 = !gl2
      ? ((canvas.getContext('webgl', {
          antialias: false,
          depth: false,
          stencil: false,
          premultipliedAlpha: false,
        }) ||
          canvas.getContext(
            'experimental-webgl',
          )) as WebGLRenderingContext | null)
      : null;

    const gl = (gl2 ?? gl1) as
      WebGLRenderingContext | WebGL2RenderingContext | null;

    if (!gl) {
      return {
        caps: {
          webgl: 'none',
          maxTextureSize: 0,
          maxRenderbufferSize: 0,
          maxTextureUnits: 0,
          maxVertexTextureUnits: 0,
          shaderHighpFragment: false,
          shaderHighpVertex: false,
          anisotropy: 0,
          halfFloatRenderTarget: false,
        },
        gl: null,
      };
    }

    const webgl: WebGLSupport = gl2 ? 'webgl2' : 'webgl1';

    const maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) as number;
    const maxRenderbufferSize = gl.getParameter(
      gl.MAX_RENDERBUFFER_SIZE,
    ) as number;
    const maxTextureUnits = gl.getParameter(
      gl.MAX_TEXTURE_IMAGE_UNITS,
    ) as number;
    const maxVertexTextureUnits = gl.getParameter(
      gl.MAX_VERTEX_TEXTURE_IMAGE_UNITS,
    ) as number;

    const shaderHighpFragment = this.hasHighp(gl, 'fragment');
    const shaderHighpVertex = this.hasHighp(gl, 'vertex');

    const anisoExt = (gl.getExtension('EXT_texture_filter_anisotropic') ||
      gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') ||
      gl.getExtension('MOZ_EXT_texture_filter_anisotropic')) as any;

    const anisotropy = anisoExt
      ? (gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) as number)
      : 0;

    const halfFloatRenderTarget = this.canRenderHalfFloatTarget(gl);

    return {
      caps: {
        webgl,
        maxTextureSize,
        maxRenderbufferSize,
        maxTextureUnits,
        maxVertexTextureUnits,
        shaderHighpFragment,
        shaderHighpVertex,
        anisotropy,
        halfFloatRenderTarget,
      },
      gl,
    };
  }

  /**
   * A tiny half-float framebuffer. iOS reports the extension and then kills
   * the page when a real render target of that type is created, so the probe
   * result is the only signal the scene should trust.
   */
  protected canRenderHalfFloatTarget(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
  ): boolean {
    const isWebGL2 =
      typeof WebGL2RenderingContext !== 'undefined' &&
      gl instanceof WebGL2RenderingContext;
    const halfFloat = isWebGL2
      ? (gl as WebGL2RenderingContext).HALF_FLOAT
      : (
          gl.getExtension('OES_texture_half_float') as {
            HALF_FLOAT_OES: number;
          } | null
        )?.HALF_FLOAT_OES;

    if (halfFloat === undefined || halfFloat === null) return false;
    if (!isWebGL2 && !gl.getExtension('EXT_color_buffer_half_float')) {
      return false;
    }

    const tex = gl.createTexture();
    const fb = gl.createFramebuffer();
    if (!tex || !fb) {
      if (tex) gl.deleteTexture(tex);
      if (fb) gl.deleteFramebuffer(fb);
      return false;
    }

    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);

    let allocated = true;
    try {
      if (isWebGL2) {
        const gl2 = gl as WebGL2RenderingContext;
        gl2.texImage2D(
          gl2.TEXTURE_2D,
          0,
          gl2.RGBA16F,
          2,
          2,
          0,
          gl2.RGBA,
          halfFloat,
          null,
        );
      } else {
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          2,
          2,
          0,
          gl.RGBA,
          halfFloat,
          null,
        );
      }
    } catch {
      allocated = false;
    }

    const error = gl.getError();
    if (!allocated || error !== gl.NO_ERROR) {
      gl.deleteTexture(tex);
      gl.deleteFramebuffer(fb);
      return false;
    }

    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      tex,
      0,
    );
    const complete =
      gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.bindTexture(gl.TEXTURE_2D, null);
    gl.deleteFramebuffer(fb);
    gl.deleteTexture(tex);
    gl.getError();
    return complete;
  }

  protected releaseProbeContext(
    gl: WebGLRenderingContext | WebGL2RenderingContext | null,
  ): void {
    const lose = gl?.getExtension('WEBGL_lose_context') as {
      loseContext: () => void;
    } | null;
    lose?.loseContext();
  }

  protected hasHighp(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
    stage: 'vertex' | 'fragment',
  ): boolean {
    const shaderType =
      stage === 'vertex' ? gl.VERTEX_SHADER : gl.FRAGMENT_SHADER;
    const precision = gl.getShaderPrecisionFormat(shaderType, gl.HIGH_FLOAT);
    return !!precision && (precision.precision ?? 0) > 0;
  }

  // ---------------------------
  // Benchmark + tiering
  // ---------------------------

  protected async runBenchmark(
    hints: DeviceHints,
    caps: GraphicsCaps,
    gl: WebGLRenderingContext | WebGL2RenderingContext | null,
  ): Promise<BenchmarkResult> {
    const reasons: string[] = [];

    if (caps.webgl === 'none' || !gl) {
      return {
        score: 0,
        cpuMs: Infinity,
        gpuMs: Infinity,
        tier: 'low',
        reasons: ['No WebGL'],
      };
    }

    const cpuMs = this.cpuMicroBench();
    const gpuMs = this.gpuFillBench(gl);

    const cpuScore = this.msToScore(cpuMs, 6, 60);
    const gpuScore = this.msToScore(gpuMs, 4, 45);

    const mem = hints.deviceMemoryGB;
    const cores = hints.hardwareConcurrency;

    let bonus = 0;

    if (mem !== undefined) {
      if (mem >= 8) bonus += 8;
      else if (mem >= 4) bonus += 4;
      else bonus -= 6;
    }
    if (cores !== undefined) {
      if (cores >= 8) bonus += 6;
      else if (cores >= 4) bonus += 2;
      else bonus -= 6;
    }

    if (caps.webgl === 'webgl2') bonus += 4;
    else reasons.push('WebGL2 not available');

    if (caps.maxTextureSize <= 4096) {
      bonus -= 8;
      reasons.push(`Low MAX_TEXTURE_SIZE (${caps.maxTextureSize})`);
    }

    if (!caps.shaderHighpFragment) {
      bonus -= 12;
      reasons.push('No highp fragment precision');
    }

    const score = Math.round(cpuScore * 0.45 + gpuScore * 0.55 + bonus);

    let tier: DeviceTier = 'mid';
    if (!caps.shaderHighpFragment) tier = 'low';
    else if (mem !== undefined && mem <= 2) tier = 'low';
    else if (score >= 75) tier = 'high';
    else if (score < 45) tier = 'low';

    if (cpuMs > 35) reasons.push(`Slow CPU (${cpuMs.toFixed(1)}ms)`);
    if (gpuMs > 28) reasons.push(`Slow GPU (${gpuMs.toFixed(1)}ms)`);

    return { score, cpuMs, gpuMs, tier, reasons };
  }

  protected cpuMicroBench(): number {
    const start = performance.now();
    let x = 0;
    for (let i = 0; i < 600_000; i++) {
      x = (x * 1.0000001 + i) % 1000;
    }
    if (x === 123456789) console.log('noop');
    return performance.now() - start;
  }

  protected gpuFillBench(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
  ): number {
    const canvas = gl.canvas as HTMLCanvasElement;

    const w = 512;
    const h = 512;

    canvas.width = w;
    canvas.height = h;
    gl.viewport(0, 0, w, h);

    // Create a shader program that does actual GPU work
    const vertSrc = `
      attribute vec2 a_pos;
      varying vec2 v_uv;
      void main() {
        v_uv = a_pos * 0.5 + 0.5;
        gl_Position = vec4(a_pos, 0.0, 1.0);
      }
    `;

    // Fragment shader with heavy computation to measure GPU performance
    // 64 iterations of trig ops per pixel ensures measurable time
    const fragSrc = `
      precision mediump float;
      varying vec2 v_uv;
      uniform float u_seed;
      void main() {
        vec2 uv = v_uv;
        float v = 0.0;
        for (int i = 0; i < 64; i++) {
          v += sin(uv.x * float(i) * 3.14159 + u_seed) * cos(uv.y * float(i) * 2.71828 - u_seed);
          v += sin(v + uv.y * float(i)) * 0.5;
          uv = uv.yx + 0.01;
        }
        gl_FragColor = vec4(vec3(v * 0.02 + 0.5), 1.0);
      }
    `;

    const vs = gl.createShader(gl.VERTEX_SHADER);
    const fs = gl.createShader(gl.FRAGMENT_SHADER);
    if (!vs || !fs) return this.gpuFillBenchFallback(gl);

    gl.shaderSource(vs, vertSrc);
    gl.compileShader(vs);
    if (!gl.getShaderParameter(vs, gl.COMPILE_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return this.gpuFillBenchFallback(gl);
    }

    gl.shaderSource(fs, fragSrc);
    gl.compileShader(fs);
    if (!gl.getShaderParameter(fs, gl.COMPILE_STATUS)) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return this.gpuFillBenchFallback(gl);
    }

    const prog = gl.createProgram();
    if (!prog) {
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return this.gpuFillBenchFallback(gl);
    }

    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);

    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      return this.gpuFillBenchFallback(gl);
    }

    gl.useProgram(prog);

    // Full-screen quad
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW,
    );

    const posLoc = gl.getAttribLocation(prog, 'a_pos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const seedLoc = gl.getUniformLocation(prog, 'u_seed');
    const pixel = new Uint8Array(4);

    // Warmup with forced sync
    gl.uniform1f(seedLoc, 0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);

    // Benchmark - measure each frame individually for accuracy
    const iterations = 10;
    const times: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const frameStart = performance.now();
      gl.uniform1f(seedLoc, i * 0.1);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
      // readPixels forces GPU to complete before returning
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      times.push(performance.now() - frameStart);
    }

    // Cleanup
    gl.deleteBuffer(buf);
    gl.deleteProgram(prog);
    gl.deleteShader(vs);
    gl.deleteShader(fs);

    // Return median to avoid outliers
    times.sort((a, b) => a - b);
    return times[Math.floor(times.length / 2)];
  }

  /**
   * Fallback GPU benchmark using clear operations (less accurate but always works)
   */

  protected gpuFillBenchFallback(
    gl: WebGLRenderingContext | WebGL2RenderingContext,
  ): number {
    const pixel = new Uint8Array(4);

    // Warmup
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);

    // Benchmark with per-iteration timing
    const iterations = 30;
    const times: number[] = [];

    for (let i = 0; i < iterations; i++) {
      const frameStart = performance.now();
      gl.clearColor(
        (i % 256) / 255,
        ((i * 7) % 256) / 255,
        ((i * 13) % 256) / 255,
        1,
      );
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, pixel);
      times.push(performance.now() - frameStart);
    }

    // Return median, scaled up since clear is cheaper than shader work
    times.sort((a, b) => a - b);
    return times[Math.floor(times.length / 2)] * 2;
  }

  protected msToScore(ms: number, goodMs: number, badMs: number): number {
    const clamped = Math.max(goodMs, Math.min(badMs, ms));
    const t = (clamped - goodMs) / (badMs - goodMs);
    return 100 - t * 90;
  }

  // ---------------------------
  // Cache helpers
  // ---------------------------

  protected loadCache(): DeviceProfile | null {
    try {
      const raw = localStorage.getItem(DeviceService.CACHE_KEY);
      if (!raw) return null;

      const parsed = JSON.parse(raw) as Cached;
      if (!parsed?.t || !parsed?.v) return null;
      if (Date.now() - parsed.t > DeviceService.CACHE_TTL_MS) return null;

      return parsed.v;
    } catch {
      return null;
    }
  }

  protected saveCache(value: Cached): void {
    try {
      localStorage.setItem(DeviceService.CACHE_KEY, JSON.stringify(value));
    } catch {
      // ignore
    }
  }

  public isMobile(): boolean {
    return this.deviceInfo.isMobile();
  }
}

function largestPowerOfTwoAtMost(value: number): number {
  if (value < 256) return 256;
  let size = 256;
  while (size * 2 <= value) size *= 2;
  return size;
}
