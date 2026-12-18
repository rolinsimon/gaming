/// <reference types="bun" />

import { existsSync } from 'node:fs';
import {
  copyFile,
  mkdir,
  readFile,
  readdir,
  rm,
  writeFile,
} from 'node:fs/promises';
import {
  basename,
  dirname,
  extname,
  isAbsolute,
  join,
  resolve,
  sep,
} from 'node:path';
import { fileURLToPath } from 'node:url';
import opentype from 'opentype.js';

const FONT_LAYOUT_TABLE_TAGS = ['GDEF', 'GPOS', 'GSUB'] as const;
const FONT_EXTENSIONS = /\.(ttf|otf|woff|woff2)$/i;
const VARIABLE_PATTERN = /:([A-Za-z_][A-Za-z0-9_]*)/g;

type FontReference =
  | string
  | {
      default: string;
      byLanguage?: Record<string, string>;
    };

type FontManifest = {
  translationSrc?: string;
  configs: FontConfig[];
};

type FontConfig = {
  name: string;
  outputName: string;
  font: FontReference;
  include?: string[];
  targetLanguages: string[];
  targetTranslationKeys: string[];
  reverseWinding?: boolean;
  description?: string;
};

type ResolvedFontConfig = FontConfig & {
  configPath: string;
  lang?: string;
  outputName: string;
  font: string;
  fontPath: string;
  translations: Record<string, string>;
  characters: string[];
};

type FontPathCommand = {
  type: string;
  x?: number;
  y?: number;
  x1?: number;
  y1?: number;
  x2?: number;
  y2?: number;
};

type BabylonGlyph = {
  ha: number;
  x_min: number;
  x_max: number;
  o: string;
};

type BabylonFontData = {
  glyphs: Record<string, BabylonGlyph>;
  translations?: Record<string, string>;
  familyName: string;
  ascender: number;
  descender: number;
  underlinePosition: number;
  underlineThickness: number;
  boundingBox: {
    yMin: number;
    xMin: number;
    yMax: number;
    xMax: number;
  };
  resolution: 1000;
  cssFontWeight: 'bold' | 'normal';
  cssFontStyle: 'italic' | 'normal';
};

type BuildFontOptions = {
  configFile: string;
  fontSrc: string;
  fontOutDir: string;
  jsonFonts: boolean;
};

const scriptDir = dirname(fileURLToPath(import.meta.url));
const projectRoot = resolve(scriptDir, '..', '..');

function printHelp(): void {
  console.log(`Usage: bun aloha/kumu/scripts/build-fonts.ts [options]

Copy source fonts for 2D games, or build BabylonJS JSON fonts when a 3D font manifest exists.

2D games have no cgi font manifest. The script copies .ttf, .otf, .woff, and .woff2
files from --fontSrc into aloha/assets/dist/font.

3D games keep aloha/assets/src/cgi/font/json-font-config.json. The script generates
JSON fonts into --fontOutDir.

Options:
  --configFile <file>       JSON font manifest. When omitted, the default manifest
                            is used if it exists; otherwise fonts are copied.
                            (default: aloha/assets/src/cgi/font/json-font-config.json)
  --fontSrc <directory>     Directory containing source font files
                            (default: aloha/assets/src/font)
  --fontOutDir <directory>  Output directory. Defaults to aloha/assets/dist/cgi/font
                            for JSON fonts and aloha/assets/dist/font for the 2D copy.
  --help, -h                Show this help message
`);
}

function parseArgValue(args: string[], name: string): string | undefined {
  const flag = `--${name}`;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

    if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }

    if (arg === flag) {
      const value = args[index + 1];
      if (!value || value.startsWith('--')) {
        throw new Error(`Missing value for ${flag}`);
      }

      return value;
    }

    if (arg.startsWith(`${flag}=`)) {
      const value = arg.slice(`${flag}=`.length);
      if (!value) {
        throw new Error(`Missing value for ${flag}`);
      }

      return value;
    }
  }

  return undefined;
}

function resolveFromCwd(value: string): string {
  return isAbsolute(value) ? value : resolve(process.cwd(), value);
}

function parseOptions(args: string[]): BuildFontOptions {
  const configFileArg = parseArgValue(args, 'configFile');
  const fontOutDirArg = parseArgValue(args, 'fontOutDir');
  const defaultConfigFile = resolve(
    projectRoot,
    'assets',
    'src',
    'cgi',
    'font',
    'json-font-config.json'
  );
  const configFile = resolveFromCwd(configFileArg ?? defaultConfigFile);
  const jsonFonts = configFileArg !== undefined || existsSync(configFile);

  return {
    configFile,
    fontSrc: resolveFromCwd(
      parseArgValue(args, 'fontSrc') ??
        resolve(projectRoot, 'assets', 'src', 'font')
    ),
    fontOutDir: resolveFromCwd(
      fontOutDirArg ??
        (jsonFonts
          ? resolve(projectRoot, 'assets', 'dist', 'cgi', 'font')
          : resolve(projectRoot, 'assets', 'dist', 'font'))
    ),
    jsonFonts,
  };
}

function assertDirectory(path: string, label: string): void {
  if (!existsSync(path)) {
    throw new Error(`${label} not found: ${path}`);
  }
}

function assertFile(path: string, label: string): void {
  if (!existsSync(path)) {
    throw new Error(`${label} not found: ${path}`);
  }
}

function assertPlainOutputName(outputName: string, configPath: string): void {
  if (
    outputName.includes('/') ||
    outputName.includes('\\') ||
    outputName.includes(sep)
  ) {
    throw new Error(
      `${configPath}: outputName must be a filename, not a path: ${outputName}`
    );
  }
}

function assertStringArray(
  value: unknown,
  configPath: string,
  key: string
): asserts value is string[] {
  if (!Array.isArray(value) || value.some((item) => typeof item !== 'string')) {
    throw new Error(`${configPath}: '${key}' must be an array of strings.`);
  }
}

function assertFontReference(
  value: unknown,
  configPath: string
): asserts value is FontReference {
  if (typeof value === 'string' && value !== '') {
    return;
  }

  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    throw new Error(
      `${configPath}: 'font' must be a non-empty string or an object.`
    );
  }

  const font = value as Record<string, unknown>;

  if (typeof font.default !== 'string' || font.default === '') {
    throw new Error(`${configPath}: 'font.default' must be a non-empty string.`);
  }

  if (
    font.byLanguage !== undefined &&
    (!font.byLanguage ||
      typeof font.byLanguage !== 'object' ||
      Array.isArray(font.byLanguage) ||
      Object.values(font.byLanguage).some((item) => typeof item !== 'string'))
  ) {
    throw new Error(
      `${configPath}: 'font.byLanguage' must be an object of language to font filename.`
    );
  }
}

function assertFontManifest(
  value: unknown,
  configPath: string
): asserts value is FontManifest {
  if (!value || typeof value !== 'object') {
    throw new Error(`${configPath}: manifest must be a JSON object.`);
  }

  const manifest = value as Record<string, unknown>;

  if (
    manifest.translationSrc !== undefined &&
    typeof manifest.translationSrc !== 'string'
  ) {
    throw new Error(`${configPath}: 'translationSrc' must be a string.`);
  }

  if (!Array.isArray(manifest.configs) || manifest.configs.length === 0) {
    throw new Error(`${configPath}: 'configs' must be a non-empty array.`);
  }

  manifest.configs.forEach((config, index) =>
    assertFontConfig(config, `${configPath}#configs[${index}]`)
  );
}

function assertFontConfig(value: unknown, configPath: string): asserts value is FontConfig {
  if (!value || typeof value !== 'object') {
    throw new Error(`${configPath}: config must be a JSON object.`);
  }

  const config = value as Record<string, unknown>;
  const requiredStrings = ['name', 'outputName'] as const;

  for (const key of requiredStrings) {
    if (typeof config[key] !== 'string' || config[key] === '') {
      throw new Error(`${configPath}: '${key}' must be a non-empty string.`);
    }
  }

  assertFontReference(config.font, configPath);
  assertStringArray(config.targetLanguages, configPath, 'targetLanguages');
  assertStringArray(
    config.targetTranslationKeys,
    configPath,
    'targetTranslationKeys'
  );

  if (config.include !== undefined) {
    assertStringArray(config.include, configPath, 'include');
  }

  if (
    config.reverseWinding !== undefined &&
    typeof config.reverseWinding !== 'boolean'
  ) {
    throw new Error(
      `${configPath}: 'reverseWinding' must be a boolean when present.`
    );
  }
}

function stripFontMarkup(value: string): string {
  return value
    .replace(/\[\[|\]\]/g, '')
    .replace(VARIABLE_PATTERN, '')
    .replace(/[®]/g, '');
}

function uniqueCharacters(values: string[]): string[] {
  const seen = new Set<string>();
  const characters: string[] = [];

  for (const value of values) {
    for (const character of Array.from(value)) {
      if (seen.has(character)) {
        continue;
      }

      seen.add(character);
      characters.push(character);
    }
  }

  return characters;
}

function getConfigCharacters(config: ResolvedFontConfig): string[] {
  return uniqueCharacters([
    ...(config.include ?? []),
    ...Object.values(config.translations).map(stripFontMarkup),
  ]);
}

async function resolveFontPath(
  fontName: string,
  configPath: string,
  fontSrc: string
): Promise<string> {
  const candidates = isAbsolute(fontName)
    ? [fontName]
    : [
        resolve(fontSrc, fontName),
        resolve(dirname(configPath), fontName),
      ];

  for (const candidate of candidates) {
    if (existsSync(candidate)) {
      return candidate;
    }
  }

  throw new Error(
    `${configPath}: font '${fontName}' not found. Tried: ${candidates.join(', ')}`
  );
}

function resolveConfiguredFont(font: FontReference, lang?: string): string {
  if (typeof font === 'string') {
    return font;
  }

  if (lang && font.byLanguage?.[lang]) {
    return font.byLanguage[lang];
  }

  return font.default;
}

function expandOutputName(outputName: string, lang: string | undefined): string {
  if (!outputName.includes('{lang}')) {
    return outputName;
  }

  if (!lang) {
    throw new Error(
      `outputName '${outputName}' uses {lang} but this config has no target language.`
    );
  }

  return outputName.replaceAll('{lang}', lang);
}

type I18nData = Record<string, unknown>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}

function readTranslationValue(
  i18nData: I18nData,
  key: string,
  lang: string,
  configPath: string
): string {
  const matches: Array<{ section: string; value: string }> = [];

  for (const section of ['game', 'external']) {
    const data = i18nData[section];

    if (isRecord(data) && typeof data[key] === 'string') {
      matches.push({ section, value: data[key] });
    }
  }

  for (const [section, data] of Object.entries(i18nData)) {
    if (section === 'game' || section === 'external' || section === '3d') {
      continue;
    }

    if (isRecord(data) && typeof data[key] === 'string') {
      matches.push({ section, value: data[key] });
    }
  }

  if (matches.length === 0) {
    throw new Error(
      `${configPath}: translation key '${key}' was not found for '${lang}'.`
    );
  }

  if (matches.length > 1) {
    throw new Error(
      `${configPath}: translation key '${key}' for '${lang}' exists in multiple sections: ${matches.map((match) => match.section).join(', ')}.`
    );
  }

  return matches[0].value;
}

async function loadTranslations(
  translationPath: string,
  lang: string,
  keys: string[],
  configPath: string
): Promise<Record<string, string>> {
  const data = JSON.parse(await readFile(translationPath, 'utf8')) as unknown;

  if (!isRecord(data)) {
    throw new Error(`${translationPath}: translation file must contain an object.`);
  }

  return Object.fromEntries(
    keys.map((key) => [key, readTranslationValue(data, key, lang, configPath)])
  );
}

async function loadConfigs(options: BuildFontOptions): Promise<ResolvedFontConfig[]> {
  assertFile(options.configFile, 'Font config file');

  const parsed = JSON.parse(await readFile(options.configFile, 'utf8')) as unknown;
  assertFontManifest(parsed, options.configFile);

  const translationRoot = resolve(
    dirname(options.configFile),
    parsed.translationSrc ?? '../../i18n'
  );
  const outputNames = new Map<string, string>();
  const configs: ResolvedFontConfig[] = [];

  assertDirectory(translationRoot, 'Translation source directory');

  for (const config of parsed.configs) {
    const targetLanguages =
      config.targetLanguages.length > 0 ? config.targetLanguages : [undefined];

    for (const lang of targetLanguages) {
      if (lang) {
        const translationPath = join(translationRoot, lang, `${lang}.json`);

        if (!existsSync(translationPath)) {
          console.warn(
            `[build-json-fonts] Warning: ${options.configFile}:${config.name}:${lang} references a missing locale file, skipping: ${translationPath}`
          );
          continue;
        }
      }

      const outputName = expandOutputName(config.outputName, lang);
      const configLabel = lang ? `${config.name}:${lang}` : config.name;
      assertPlainOutputName(outputName, `${options.configFile}:${configLabel}`);

      const outputOwner = outputNames.get(outputName);
      if (outputOwner) {
        throw new Error(
          `Output name collision: '${outputName}' is used by ${outputOwner} and ${configLabel}.`
        );
      }
      outputNames.set(outputName, configLabel);

      const translations = lang
        ? await loadTranslations(
            join(translationRoot, lang, `${lang}.json`),
            lang,
            config.targetTranslationKeys,
            `${options.configFile}:${configLabel}`
          )
        : {};
      const font = resolveConfiguredFont(config.font, lang);
      const resolvedConfig: ResolvedFontConfig = {
        ...config,
        lang,
        outputName,
        font,
        translations,
        configPath: options.configFile,
        fontPath: await resolveFontPath(font, options.configFile, options.fontSrc),
        characters: [],
      };

      resolvedConfig.characters = getConfigCharacters(resolvedConfig);
      configs.push(resolvedConfig);
    }
  }

  return configs;
}

function ignoreFontLayoutTables(arrayBuffer: ArrayBuffer): ArrayBuffer {
  const data = new DataView(arrayBuffer);
  const numTables = data.getUint16(4);
  const sanitized = new Uint8Array(arrayBuffer.slice(0));

  for (let index = 0; index < numTables; index += 1) {
    const tableRecordOffset = 12 + index * 16;
    const tag = String.fromCharCode(
      data.getUint8(tableRecordOffset),
      data.getUint8(tableRecordOffset + 1),
      data.getUint8(tableRecordOffset + 2),
      data.getUint8(tableRecordOffset + 3)
    );

    if (FONT_LAYOUT_TABLE_TAGS.includes(tag as (typeof FONT_LAYOUT_TABLE_TAGS)[number])) {
      sanitized[tableRecordOffset] = 'i'.charCodeAt(0);
      sanitized[tableRecordOffset + 1] = tag.charCodeAt(1);
      sanitized[tableRecordOffset + 2] = tag.charCodeAt(2);
      sanitized[tableRecordOffset + 3] = tag.charCodeAt(3);
    }
  }

  return sanitized.buffer;
}

async function parseFont(fontPath: string): Promise<opentype.Font> {
  const buffer = await readFile(fontPath);
  const arrayBuffer = buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength
  );

  return opentype.parse(ignoreFontLayoutTables(arrayBuffer));
}

function reverseCommands(commands: FontPathCommand[]): FontPathCommand[] {
  const paths: FontPathCommand[][] = [];
  let currentPath: FontPathCommand[] | undefined;

  for (const command of commands) {
    if (command.type.toLowerCase() === 'm') {
      currentPath = [command];
      paths.push(currentPath);
    } else if (command.type.toLowerCase() !== 'z') {
      currentPath?.push(command);
    }
  }

  const reversed: FontPathCommand[] = [];

  for (const pathCommands of paths) {
    const lastCommand = pathCommands[pathCommands.length - 1];
    reversed.push({ type: 'M', x: lastCommand.x, y: lastCommand.y });

    for (let index = pathCommands.length - 1; index > 0; index -= 1) {
      const command = pathCommands[index];
      const result: FontPathCommand = { type: command.type };

      if (command.x2 !== undefined && command.y2 !== undefined) {
        result.x1 = command.x2;
        result.y1 = command.y2;
        result.x2 = command.x1;
        result.y2 = command.y1;
      } else if (command.x1 !== undefined && command.y1 !== undefined) {
        result.x1 = command.x1;
        result.y1 = command.y1;
      }

      result.x = pathCommands[index - 1].x;
      result.y = pathCommands[index - 1].y;
      reversed.push(result);
    }
  }

  return reversed;
}

function serializeFontPath(commands: FontPathCommand[], scale: number): string {
  const parts: string[] = [];

  for (const command of commands) {
    switch (command.type) {
      case 'M':
        parts.push(
          `m ${Math.round((command.x ?? 0) * scale)} ${Math.round((command.y ?? 0) * scale)}`
        );
        break;
      case 'L':
        parts.push(
          `l ${Math.round((command.x ?? 0) * scale)} ${Math.round((command.y ?? 0) * scale)}`
        );
        break;
      case 'Q':
        parts.push(
          `q ${Math.round((command.x ?? 0) * scale)} ${Math.round((command.y ?? 0) * scale)} ${Math.round((command.x1 ?? 0) * scale)} ${Math.round((command.y1 ?? 0) * scale)}`
        );
        break;
      case 'C':
        parts.push(
          `b ${Math.round((command.x ?? 0) * scale)} ${Math.round((command.y ?? 0) * scale)} ${Math.round((command.x1 ?? 0) * scale)} ${Math.round((command.y1 ?? 0) * scale)} ${Math.round((command.x2 ?? 0) * scale)} ${Math.round((command.y2 ?? 0) * scale)}`
        );
        break;
      case 'Z':
        parts.push('z');
        break;
    }
  }

  return parts.length === 0 ? '' : `${parts.join(' ')} `;
}

function fontFamilyName(font: opentype.Font): string {
  const fontFamily = font.names.fontFamily;

  if (!fontFamily) {
    return 'Unknown';
  }

  return fontFamily.en ?? Object.values(fontFamily)[0] ?? 'Unknown';
}

function glyphCodepoints(glyph: opentype.Glyph): number[] {
  if (Array.isArray(glyph.unicodes) && glyph.unicodes.length > 0) {
    return glyph.unicodes;
  }

  if (glyph.unicode !== undefined) {
    return [glyph.unicode];
  }

  return [];
}

function fontToBabylonFontData(
  font: opentype.Font,
  characters: string[],
  translations: Record<string, string>,
  reverseWinding = false
): BabylonFontData {
  const head = font.tables.head;
  const os2 = font.tables.os2 ?? {};
  const post = font.tables.post ?? {};
  const scale = (1000 * 100) / ((font.unitsPerEm || 2048) * 72);
  const requested = new Set(characters);
  const glyphs: Record<string, BabylonGlyph> = {};
  const familyName = fontFamilyName(font);

  for (let index = 0; index < (font.numGlyphs || 0); index += 1) {
    const glyph = font.glyphs.get(index);

    if (!glyph) {
      continue;
    }

    for (const codepoint of glyphCodepoints(glyph)) {
      const character = String.fromCodePoint(codepoint);

      if (!requested.has(character)) {
        continue;
      }

      let pathData = '';
      if (glyph.path?.commands && glyph.path.commands.length > 0) {
        const commands = reverseWinding
          ? reverseCommands(glyph.path.commands as FontPathCommand[])
          : (glyph.path.commands as FontPathCommand[]);
        pathData = serializeFontPath(commands, scale);
      }

      glyphs[character] = {
        ha: Math.round((glyph.advanceWidth || 0) * scale),
        x_min: Math.round((glyph.xMin || 0) * scale),
        x_max: Math.round((glyph.xMax || 0) * scale),
        o: pathData,
      };
    }
  }

  if (requested.has(' ')) {
    const spaceGlyph = font.charToGlyph(' ');
    glyphs[' '] = {
      ha:
        familyName === 'Crash-a-Like'
          ? 300
          : Math.round((spaceGlyph?.advanceWidth || 0) * scale),
      x_min: 0,
      x_max: 0,
      o: '',
    };
  }

  return {
    glyphs,
    translations,
    familyName,
    ascender: Math.round((font.ascender || 0) * scale),
    descender: Math.round((font.descender || 0) * scale),
    underlinePosition: Math.round((post.underlinePosition ?? -100) * scale),
    underlineThickness: Math.round((post.underlineThickness ?? 50) * scale),
    boundingBox: {
      yMin: Math.round(head.yMin * scale),
      xMin: Math.round(head.xMin * scale),
      yMax: Math.round(head.yMax * scale),
      xMax: Math.round(head.xMax * scale),
    },
    resolution: 1000,
    cssFontWeight:
      os2.usWeightClass && os2.usWeightClass >= 700 ? 'bold' : 'normal',
    cssFontStyle:
      post.italicAngle && post.italicAngle !== 0 ? 'italic' : 'normal',
  };
}

function describeCharacter(character: string): string {
  const codepoint = character.codePointAt(0) ?? 0;
  const hex = codepoint.toString(16).toUpperCase().padStart(4, '0');
  const label =
    character === ' '
      ? 'space'
      : character === '\n'
        ? 'newline'
        : character === '\t'
          ? 'tab'
          : character;

  return `${label} (U+${hex})`;
}

function availableGlyphs(font: opentype.Font): string[] {
  const characters = new Set<string>();

  for (let index = 0; index < (font.numGlyphs || 0); index += 1) {
    const glyph = font.glyphs.get(index);

    if (!glyph) {
      continue;
    }

    for (const codepoint of glyphCodepoints(glyph)) {
      characters.add(String.fromCodePoint(codepoint));
    }
  }

  return Array.from(characters).map(describeCharacter).sort();
}

function missingCharacters(font: opentype.Font, characters: string[]): string[] {
  return characters.filter((character) => {
    const glyph = font.charToGlyph(character);
    return !glyph || glyph.index === 0;
  });
}

async function listFontFiles(fontSrc: string): Promise<string[]> {
  const entries = await readdir(fontSrc, { withFileTypes: true });

  return entries
    .filter((entry) => entry.isFile() && FONT_EXTENSIONS.test(entry.name))
    .map((entry) => entry.name)
    .sort((left, right) => left.localeCompare(right));
}

async function copySourceFonts(
  fontSrc: string,
  fontOutDir: string
): Promise<void> {
  const fontFiles = await listFontFiles(fontSrc);

  await mkdir(fontOutDir, { recursive: true });

  const existing = await readdir(fontOutDir, { withFileTypes: true });
  await Promise.all(
    existing
      .filter((entry) => entry.isFile() && FONT_EXTENSIONS.test(entry.name))
      .map((entry) => rm(join(fontOutDir, entry.name), { force: true }))
  );

  if (fontFiles.length === 0) {
    console.log(`[build-fonts] No source fonts in ${fontSrc}.`);
    return;
  }

  for (const fileName of fontFiles) {
    const destination = join(fontOutDir, fileName);
    await copyFile(join(fontSrc, fileName), destination);
    console.log(`[build-fonts] Copied ${fileName} to ${destination}`);
  }
}

async function clearJsonOutputs(fontOutDir: string): Promise<void> {
  await mkdir(fontOutDir, { recursive: true });
  await rm(join(fontOutDir, 'config'), { recursive: true, force: true });

  const entries = await readdir(fontOutDir, { withFileTypes: true });
  await Promise.all(
    entries
      .filter((entry) => entry.isFile() && extname(entry.name) === '.json')
      .map((entry) => rm(join(fontOutDir, entry.name), { force: true }))
  );
}

async function buildFonts(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  assertDirectory(options.fontSrc, 'Font source directory');

  if (!options.jsonFonts) {
    console.log(
      `[build-fonts] No JSON font manifest at ${options.configFile}. Copying fonts to ${options.fontOutDir}.`
    );
    await copySourceFonts(options.fontSrc, options.fontOutDir);
    return;
  }

  const configs = await loadConfigs(options);
  const fontCache = new Map<string, opentype.Font>();

  await clearJsonOutputs(options.fontOutDir);

  for (const config of configs) {
    let font = fontCache.get(config.fontPath);

    if (!font) {
      font = await parseFont(config.fontPath);
      fontCache.set(config.fontPath, font);
    }

    const missing = missingCharacters(font, config.characters);

    if (missing.length > 0) {
      throw new Error(
        [
          `${config.configPath}: '${config.name}' is missing glyphs from ${basename(config.fontPath)}.`,
          `Missing: ${missing.map(describeCharacter).join(', ')}`,
          `Available: ${availableGlyphs(font).join(', ')}`,
        ].join('\n')
      );
    }

    const fontJson = fontToBabylonFontData(
      font,
      config.characters,
      config.translations,
      config.reverseWinding
    );
    const outPath = join(options.fontOutDir, config.outputName);

    await writeFile(outPath, JSON.stringify(fontJson));
    console.log(
      `[build-json-fonts] ${config.name}: wrote ${outPath} from ${basename(config.fontPath)} (${config.characters.length} glyphs).`
    );
  }
}

buildFonts().catch((error) => {
  console.error('[build-json-fonts] Error:', error);
  process.exitCode = 1;
});
