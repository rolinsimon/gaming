export const BABYLON_BUNDLE_ID = "babylon";

export enum FCU_TN {
  env = "Env_TN",
  highlight = "Highlight_TN",
  models = "Models_TN",
  symbols = "Symbols_TN",
  clones = "Symbols_Clones_TN",
  reels = "Reels_TN",
  multiplier = "Multiplier_TN",
  counter = "Counter_TN",
}

export const VORTEX = "Vortex";

export const BOOSTER_BELT_SCALE = 0.7;

// Font

// Define the type for glyph data
interface GlyphData {
  ha: number; // Horizontal advance
  x_min: number; // Minimum x-coordinate
  x_max: number; // Maximum x-coordinate
  o: string; // Outline data
}

// Define the type for the font bounding box
interface BoundingBox {
  yMin: number;
  xMin: number;
  yMax: number;
  xMax: number;
}

// Define the type for original font information
interface OriginalFontInformation {
  format: number;
  copyright: string;
  fontFamily: string;
  fontSubfamily: string;
  uniqueID: string;
  fullName: string;
  version: string;
  postScriptName: string;
  trademark: string;
}

// Define the type for the entire font data structure
export interface FontData {
  glyphs: { [key: string]: GlyphData }; // Map of glyph keys to GlyphData objects
  familyName: string;
  ascender: number;
  descender: number;
  underlinePosition: number;
  underlineThickness: number;
  boundingBox: BoundingBox;
  resolution: number;
  original_font_information: OriginalFontInformation;
  cssFontWeight: string;
  cssFontStyle: string;
}

export type PromiseFuncsType = (() => Promise<void | unknown>)[];
