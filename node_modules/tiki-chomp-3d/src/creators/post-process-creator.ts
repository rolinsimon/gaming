import { GlowLayer } from "@babylonjs/core/Layers/glowLayer";
import { ImageProcessingPostProcess } from "@babylonjs/core/PostProcesses/imageProcessingPostProcess";

export class PostProcessCreator {
  static glow: GlowLayer | undefined = undefined;
  static colorCorrection: ImageProcessingPostProcess | undefined = undefined;
  static onOffValue: boolean = true;
  static guiPanel: HTMLDivElement | undefined = undefined;

  static async create(): Promise<void> {
    if (!PostProcessCreator.glow) {
      PostProcessCreator.glow = new GlowLayer("glow");
      PostProcessCreator.glow.intensity = 3;
      PostProcessCreator.glow.blurKernelSize = 32;
    }
  }

  static dispose = (): void => {
    if (PostProcessCreator.glow) {
      PostProcessCreator.glow.dispose();
      PostProcessCreator.glow = undefined;
    }

    if (PostProcessCreator.colorCorrection) {
      PostProcessCreator.colorCorrection.dispose();
      PostProcessCreator.colorCorrection = undefined;
    }
  };

  static async onOff(on = false): Promise<void> {
    PostProcessCreator.onOffValue = on;

    if (on) {
      PostProcessCreator.create();
    } else {
      PostProcessCreator.dispose();
    }
  }
}
