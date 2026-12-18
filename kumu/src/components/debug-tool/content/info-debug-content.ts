import { AbstractDebugContent } from '@kumu/components/debug-tool/content/abstract-debug-content';
import {
ATT_HTML_TITLE,
KumuDebugContentIds,
KumuInfoIds,
} from '@kumu/components/debug-tool/debug-tool-enums';
import { CommsService } from '@kumu/services/comms/comms-service';
import { DeviceService } from '@kumu/services/device/device-service';

import infoDebugTemplate from '@kumu/components/debug-tool/content/info-debug-content.html.ejs';
import { registry } from '@kumu/registry/registry';
import { KumuInitResponseDataSchema } from '@kumu/services/comms/schema/response/kumu-init-response-data-schema';
import { CommsEvent } from '@kumu/services/services-enums';
import { renderTemplate } from '@kumu/utils';

/**
 * Tool to display current version and other data
 */
export class InfoDebugContent extends AbstractDebugContent {
  constructor(
    id: string,
    contentContainer: HTMLDivElement,
    tabContainer: HTMLDivElement,
    tabAsset: string
  ) {
    super(id, contentContainer, tabContainer, tabAsset);

    const comms = registry.getService(CommsService);
    const response = comms.gameSession().initRecord()
      ?.response as KumuInitResponseDataSchema;

    if (response === undefined || response.initData === undefined) {
      this.eventsService.router.on(CommsEvent.onDataIn, this.initInfo, this);
      return;
    } else {
      this.initInfo(response);
    }
  }

  public init(): void {}

  protected initComponentAndServices(): void {}

  protected createContent(): string {
    // Conditionally generate the 3D version section
    const threedVersionSection = __THREED_VERSION__
      ? `<div class="flex justify-between px-4">
          <span class="text-gray-300">3D Version</span>
          <span class="font-mono">v${__THREED_VERSION__}</span>
        </div>`
      : '';

    return renderTemplate(infoDebugTemplate, {
      content_id: KumuDebugContentIds.INFO,
      content_title: ATT_HTML_TITLE,
      kumu_version: __KUMU_VERSION__,
      threed_version_section: threedVersionSection,
      game_version: __GAME_VERSION__,
      backend_game_id: KumuInfoIds.GAME_ID_CONTAINER,
      backend_game_name: KumuInfoIds.GAME_NAME_CONTAINER,
      // Device profile IDs
      device_tier: KumuInfoIds.DEVICE_TIER,
      device_render_scale: KumuInfoIds.DEVICE_RENDER_SCALE,
      device_shadow_map: KumuInfoIds.DEVICE_SHADOW_MAP,
      device_target_fps: KumuInfoIds.DEVICE_TARGET_FPS,
      device_texture_scale: KumuInfoIds.DEVICE_TEXTURE_SCALE,
      // Graphics caps IDs
      graphics_webgl: KumuInfoIds.GRAPHICS_WEBGL,
      graphics_max_texture_size: KumuInfoIds.GRAPHICS_MAX_TEXTURE_SIZE,
      graphics_max_texture_units: KumuInfoIds.GRAPHICS_MAX_TEXTURE_UNITS,
      graphics_highp_fragment: KumuInfoIds.GRAPHICS_HIGHP_FRAGMENT,
      graphics_highp_vertex: KumuInfoIds.GRAPHICS_HIGHP_VERTEX,
      graphics_anisotropy: KumuInfoIds.GRAPHICS_ANISOTROPY,
      // Device hints IDs
      hints_device_memory: KumuInfoIds.HINTS_DEVICE_MEMORY,
      hints_hardware_concurrency: KumuInfoIds.HINTS_HARDWARE_CONCURRENCY,
      hints_device_pixel_ratio: KumuInfoIds.HINTS_DEVICE_PIXEL_RATIO,
      hints_reduced_motion: KumuInfoIds.HINTS_REDUCED_MOTION,
      hints_is_touch: KumuInfoIds.HINTS_IS_TOUCH,
      hints_is_mobile: KumuInfoIds.HINTS_IS_MOBILE,
      // Benchmark results IDs
      benchmark_score: KumuInfoIds.BENCHMARK_SCORE,
      benchmark_cpu_ms: KumuInfoIds.BENCHMARK_CPU_MS,
      benchmark_gpu_ms: KumuInfoIds.BENCHMARK_GPU_MS,
      benchmark_tier: KumuInfoIds.BENCHMARK_TIER,
      benchmark_reasons: KumuInfoIds.BENCHMARK_REASONS,
    });
  }
  protected initInfo(response?: KumuInitResponseDataSchema) {
    if (response.initData === undefined) {
      return;
    }
    const { gameId: serverGameId, gameName: serverGameName } =
      response.initData;

    const gameIdContainer = document.getElementById(
      KumuInfoIds.GAME_ID_CONTAINER
    ) as HTMLDivElement;
    gameIdContainer.innerHTML = serverGameId;

    const gameNameContainer = document.getElementById(
      KumuInfoIds.GAME_NAME_CONTAINER
    ) as HTMLDivElement;
    gameNameContainer.innerHTML = serverGameName;

    this.eventsService.router.off(CommsEvent.onDataIn, this.initInfo, this);
  }

  protected async initDeviceProfile(): Promise<void> {
    const deviceService = registry.getService(DeviceService);
    if (!deviceService) return;

    const animProfile = await deviceService.getAnimationProfile();
    const deviceProfile = await deviceService.getProfile();
    const { graphics, hints, benchmark } = deviceProfile;

    // Helper to set element text
    const setText = (id: string, value: string | number | boolean) => {
      const el = document.getElementById(id);
      if (el) el.textContent = String(value);
    };

    // Animation profile values
    setText(KumuInfoIds.DEVICE_TIER, animProfile.tier.toUpperCase());
    const renderPolicy = deviceService.getRenderPolicy();
    setText(
      KumuInfoIds.DEVICE_RENDER_SCALE,
      `${renderPolicy.hardwareScalingLevel.toFixed(2)} (${renderPolicy.platform})`,
    );
    setText(KumuInfoIds.DEVICE_SHADOW_MAP, `${renderPolicy.shadowMapSize}px`);
    setText(KumuInfoIds.DEVICE_TARGET_FPS, `${animProfile.targetFps} fps`);
    setText(KumuInfoIds.DEVICE_TEXTURE_SCALE, animProfile.textureAtlasScale.toUpperCase());

    // Graphics capabilities
    setText(KumuInfoIds.GRAPHICS_WEBGL, graphics.webgl.toUpperCase());
    setText(KumuInfoIds.GRAPHICS_MAX_TEXTURE_SIZE, `${graphics.maxTextureSize}px`);
    setText(KumuInfoIds.GRAPHICS_MAX_TEXTURE_UNITS, graphics.maxTextureUnits.toString());
    setText(KumuInfoIds.GRAPHICS_HIGHP_FRAGMENT, graphics.shaderHighpFragment ? 'Yes' : 'No');
    setText(KumuInfoIds.GRAPHICS_HIGHP_VERTEX, graphics.shaderHighpVertex ? 'Yes' : 'No');
    setText(KumuInfoIds.GRAPHICS_ANISOTROPY, graphics.anisotropy > 0 ? `${graphics.anisotropy}x` : 'N/A');

    // Device hints
    setText(KumuInfoIds.HINTS_DEVICE_MEMORY, hints.deviceMemoryGB !== undefined ? `${hints.deviceMemoryGB} GB` : 'N/A');
    setText(KumuInfoIds.HINTS_HARDWARE_CONCURRENCY, hints.hardwareConcurrency !== undefined ? `${hints.hardwareConcurrency} cores` : 'N/A');
    setText(KumuInfoIds.HINTS_DEVICE_PIXEL_RATIO, window.devicePixelRatio.toFixed(2));
    setText(KumuInfoIds.HINTS_REDUCED_MOTION, hints.prefersReducedMotion ? 'Yes' : 'No');
    setText(KumuInfoIds.HINTS_IS_TOUCH, hints.isTouch ? 'Yes' : 'No');
    setText(KumuInfoIds.HINTS_IS_MOBILE, hints.isMobileLikely ? 'Yes' : 'No');

    // Benchmark results
    setText(KumuInfoIds.BENCHMARK_SCORE, benchmark.score.toString());
    setText(KumuInfoIds.BENCHMARK_CPU_MS, `${benchmark.cpuMs.toFixed(2)} ms`);
    setText(KumuInfoIds.BENCHMARK_GPU_MS, `${benchmark.gpuMs.toFixed(2)} ms`);
    setText(KumuInfoIds.BENCHMARK_TIER, benchmark.tier.toUpperCase());
    setText(KumuInfoIds.BENCHMARK_REASONS, benchmark.reasons.length > 0 ? benchmark.reasons.join(', ') : 'None');
  }

  protected initHtmlElements(): void {
    this.initDeviceProfile();
  }

  protected createListeners(): void {}
}
