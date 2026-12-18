import earcut from "earcut";

import { AssetService } from "@kumu/services/assets/asset-service";
import { CreateText } from "@babylonjs/core/Meshes/Builders/textBuilder";
import { Mesh } from "@babylonjs/core/Meshes/mesh";

import { registry } from "@kumu/registry/registry";
import { i18nService } from "@kumu/services/i18n/i18n-service";

import { FontData } from "@3d/babylon-types";

// 0123456789,. xX-

// const crachFontMultiplier = 1.4;

export class FontCreator {
  static fontData: FontData;
  static fontNumbersData: FontData;

  protected static i18nService: i18nService;

  static fontAltSizeMultiplier = 1;

  static async create(): Promise<void> {
    // this.i18nService = registry.getService(i18nService);

    const assetService = registry.getService(AssetService);

    // const locationService = registry.getService(LocalisationService);

    // const { language, region } = locationService;

    // const fontFile = `font-${language.toLowerCase()}-${region.toLowerCase()}.json`;
    // const response = await fetch(assetService.cgiSrc(`font/${fontFile}`));

    // if (!response.ok) {
    //   throw new Error(`Failed to fetch font.json: ${response.statusText}`);
    // }

    // FontCreator.fontData = await response.json();

    // const isCrashFont = FontCreator.fontData.familyName === "Crash-a-Like";

    // if (isCrashFont) {
    //   FontCreator.fontAltSizeMultiplier = crachFontMultiplier;
    // }

    const responseNumbers = await fetch(
      assetService.cgiSrc(`font/font_numbers.json`),
    );

    FontCreator.fontNumbersData = await responseNumbers.json();
  }

  static createText(
    name: string = "",
    text: string = "text",
    size = 1,
    depth = 0.15,
    resolution = 4,
    fontIsANumber = false,
  ): Mesh {
    if (!text) {
      text = "Text";
    }

    const textModel = CreateText(
      name,
      text,
      fontIsANumber ? FontCreator.fontNumbersData : FontCreator.fontData,
      {
        size:
          size * 1.6 * (fontIsANumber ? 1 : FontCreator.fontAltSizeMultiplier),
        resolution,
        depth,
      },
      undefined,
      earcut,
    );

    return textModel;
  }

  static getTranslatedText(key: string): string {
    return this.i18nService.get(key);
  }
}
