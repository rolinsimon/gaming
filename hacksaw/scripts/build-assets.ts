/// <reference types="bun" />

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

type AssetTask = 'base' | 'fonts' | 'audio' | 'atlas' | 'spine' | 'video';

type StageResult = {
  task: AssetTask;
  success: boolean;
  error?: string;
};

const colors = {
  bold: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  reset: '\x1b[0m',
  yellow: '\x1b[33m',
};

function colorize(color: keyof typeof colors, value: string): string {
  return `${colors[color]}${value}${colors.reset}`;
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const hacksawRoot = resolve(scriptDir, '..');
const alohaRoot = resolve(hacksawRoot, '..');
const projectRoot = resolve(alohaRoot, '..');
const assetsSrcRoot = resolve(alohaRoot, 'assets', 'src');
const assetsDistRoot = resolve(alohaRoot, 'assets', 'dist');

function parseOnlyArg(): Set<AssetTask> {
  const onlyArg = process.argv
    .slice(2)
    .find((arg) => arg.startsWith('--only='));

  if (!onlyArg) {
    return new Set(['base', 'fonts', 'audio', 'atlas', 'spine', 'video']);
  }

  const tasks = onlyArg
    .slice('--only='.length)
    .split(',')
    .map((task) => task.trim())
    .filter(Boolean) as AssetTask[];

  return new Set(tasks);
}

function copyDirectory(src: string, dest: string): void {
  if (!existsSync(src)) {
    return;
  }

  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest, { recursive: true, force: true });
}

function copyFontFiles(src: string, dest: string): void {
  mkdirSync(dest, { recursive: true });

  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = resolve(src, entry.name);

    if (entry.isDirectory()) {
      copyFontFiles(from, resolve(dest, entry.name));
      continue;
    }

    if (entry.isFile() && /\.(ttf|otf|woff|woff2)$/i.test(entry.name)) {
      cpSync(from, resolve(dest, entry.name));
    }
  }
}

function hasMatchingFile(root: string, pattern: RegExp): boolean {
  if (!existsSync(root)) {
    return false;
  }

  const entries = readdirSync(root, { withFileTypes: true });

  for (const entry of entries) {
    const entryPath = resolve(root, entry.name);

    if (entry.isDirectory() && hasMatchingFile(entryPath, pattern)) {
      return true;
    }

    if (entry.isFile() && pattern.test(entry.name)) {
      return true;
    }
  }

  return false;
}

function commandExists(command: string): boolean {
  const result = Bun.spawnSync(['which', command], {
    stdout: 'ignore',
    stderr: 'ignore',
  });

  return result.exitCode === 0;
}

function runCommand(command: string[], env: NodeJS.ProcessEnv = {}): boolean {
  console.log(`[build-assets] ${command.join(' ')}`);
  const result = Bun.spawnSync(command, {
    cwd: projectRoot,
    env: {
      ...process.env,
      ...env,
    },
    stdout: 'inherit',
    stderr: 'inherit',
  });

  if (result.exitCode !== 0) {
    console.warn(
      `[build-assets] Command failed with exit code ${result.exitCode}: ${command.join(' ')}`
    );
    return false;
  }

  return true;
}

function formatError(error: unknown): string {
  if (error instanceof Error) {
    return error.message;
  }

  return String(error);
}

function runStage(task: AssetTask, stage: () => void): StageResult {
  console.log(`[build-assets] Starting ${task}.`);

  try {
    stage();
    console.log(`[build-assets] Completed ${task}.`);

    return {
      task,
      success: true,
    };
  } catch (error) {
    const message = formatError(error);

    console.warn(`[build-assets] Failed ${task}: ${message}`);

    return {
      task,
      success: false,
      error: message,
    };
  }
}

function printStageSummary(results: StageResult[]): void {
  console.log(colorize('bold', '[build-assets] Stage summary:'));

  for (const result of results) {
    if (result.success) {
      console.log(
        `[build-assets] - ${result.task}: ${colorize('green', 'OK')}`
      );
      continue;
    }

    console.log(
      `[build-assets] - ${result.task}: ${colorize('red', 'FAILED')} - ${colorize('yellow', result.error ?? 'Unknown error')}`
    );
  }
}

function stageBaseAssets(): void {
  for (const dir of ['css', 'static', 'cgi', 'i18n']) {
    const src = resolve(assetsSrcRoot, dir);

    if (!existsSync(src)) {
      if (dir === 'cgi') {
        console.warn(
          `[build-assets] CGI source directory not found, skipping: ${src}`
        );
        continue;
      }

      throw new Error(
        `[build-assets] ${dir} source directory not found: ${src}`
      );
    }

    copyDirectory(src, resolve(assetsDistRoot, dir));
  }
}

function stageFonts(): void {
  const fontSrc = resolve(assetsSrcRoot, 'font');
  const fontConfigFile = resolve(
    assetsSrcRoot,
    'cgi',
    'font',
    'json-font-config.json'
  );
  const generatedFontSrc = resolve(assetsSrcRoot, 'cgi', 'font');
  const cgiFontOutDir = resolve(assetsDistRoot, 'cgi', 'font');
  const hasSourceFonts = hasMatchingFile(
    fontSrc,
    /\.(ttf|otf|woff|woff2)$/i
  );

  if (hasSourceFonts && existsSync(fontConfigFile)) {
    const built = runCommand([
      'bun',
      'aloha/kumu/scripts/build-fonts.ts',
      '--configFile=aloha/assets/src/cgi/font/json-font-config.json',
      '--fontSrc=aloha/assets/src/font',
      '--fontOutDir=aloha/assets/dist/cgi/font',
    ]);

    if (!built) {
      throw new Error('[build-assets] Font build failed.');
    }

    const fontOutDir = resolve(assetsDistRoot, 'font');
    copyFontFiles(fontSrc, fontOutDir);

    if (!hasMatchingFile(fontOutDir, /\.(ttf|otf|woff|woff2)$/i)) {
      throw new Error('[build-assets] Font build failed.');
    }

    return;
  }

  if (!hasSourceFonts) {
    throw new Error(`[build-assets] Font source files not found: ${fontSrc}`);
  }

  const fontOutDir = resolve(assetsDistRoot, 'font');
  const built = runCommand([
    'bun',
    'aloha/kumu/scripts/build-fonts.ts',
    '--fontSrc=aloha/assets/src/font',
    '--fontOutDir=aloha/assets/dist/font',
  ]);

  if (!built || !hasMatchingFile(fontOutDir, /\.(ttf|otf|woff|woff2)$/i)) {
    throw new Error('[build-assets] Font build failed.');
  }

  if (!existsSync(generatedFontSrc)) {
    console.warn(
      `[build-assets] CGI font directory not found, skipping: ${generatedFontSrc}`
    );
    return;
  }

  copyDirectory(generatedFontSrc, cgiFontOutDir);
  console.log('[build-assets] Staged existing generated font JSON.');
}

function stageAudio(): void {
  const sndSrc = resolve(assetsSrcRoot, 'snd');
  const audioOutDir = resolve(assetsDistRoot, 'audio');

  if (!existsSync(sndSrc)) {
    throw new Error(
      `[build-assets] Audio source directory not found: ${sndSrc}`
    );
  }

  if (!commandExists('ffmpeg') || !commandExists('ffprobe')) {
    throw new Error('[build-assets] Audio build requires ffmpeg and ffprobe.');
  }

  const built = runCommand(['bun', 'aloha/kumu/scripts/build-audio.js'], {
    SRC: sndSrc,
    DIST: audioOutDir,
  });

  if (built && existsSync(resolve(audioOutDir, 'audio-sprite.mp3'))) {
    return;
  }

  throw new Error('[build-assets] Audio build failed.');
}

function stageAtlas(): void {
  const texturePackerSrc = resolve(assetsSrcRoot, 'texture-packer');
  const texturePackerCommand = process.env.TEXTUREPACKER || 'TexturePacker';

  if (!existsSync(texturePackerSrc)) {
    console.warn(
      `[build-assets] TexturePacker source directory not found, skipping atlas build without changing existing atlas files: ${texturePackerSrc}`
    );
    return;
  }

  if (!commandExists(texturePackerCommand)) {
    console.warn(
      `[build-assets] TexturePacker command not found (${texturePackerCommand}), skipping atlas build without changing existing atlas files.`
    );
    return;
  }

  const built = runCommand([
    'bun',
    'aloha/kumu/scripts/build-atlas.ts',
    '--atlasSrc=aloha/assets/src/atlas',
    '--atlasOutDir=aloha/assets/dist/atlas',
  ]);

  if (built) {
    return;
  }

  throw new Error('[build-assets] Atlas build failed.');
}

function stageSpine(): void {
  const spineSrc = resolve(assetsSrcRoot, 'spine');

  if (!existsSync(spineSrc)) {
    console.warn(
      `[build-assets] Spine source directory not found, skipping spine build: ${spineSrc}`,
    );
    return;
  }

  const built = runCommand([
    'bun',
    'aloha/kumu/scripts/build-spine.ts',
    '--spineSrc=aloha/assets/src/spine',
    '--spineOutDir=aloha/assets/dist/spine',
  ]);

  if (built) {
    return;
  }

  throw new Error('[build-assets] Spine build failed.');
}

function stageVideo(): void {
  const videoSrc = resolve(assetsSrcRoot, 'video');

  if (!hasMatchingFile(videoSrc, /\.(mp4|mov|webm|mkv)$/i)) {
    console.log(
      `[build-assets] No source videos in ${videoSrc}, skipping video build.`,
    );
    return;
  }

  if (!commandExists('ffmpeg') || !commandExists('ffprobe')) {
    throw new Error('[build-assets] Video build requires ffmpeg and ffprobe.');
  }

  const built = runCommand([
    'bun',
    'aloha/kumu/scripts/build-video.ts',
    '--videoSrc=aloha/assets/src/video',
    '--videoDist=aloha/assets/dist/video',
  ]);

  if (built) {
    return;
  }

  throw new Error('[build-assets] Video build failed.');
}

mkdirSync(assetsDistRoot, { recursive: true });

const tasks = parseOnlyArg();
const validTasks: AssetTask[] = ['base', 'fonts', 'audio', 'atlas', 'spine', 'video'];

for (const task of tasks) {
  if (!validTasks.includes(task)) {
    throw new Error(
      `[build-assets] Unknown task '${task}'. Expected one of: ${validTasks.join(', ')}`
    );
  }
}

const stageRunners: Record<AssetTask, () => void> = {
  base: stageBaseAssets,
  fonts: stageFonts,
  audio: stageAudio,
  atlas: stageAtlas,
  spine: stageSpine,
  video: stageVideo,
};

const results = validTasks
  .filter((task) => tasks.has(task))
  .map((task) => runStage(task, stageRunners[task]));

const stagedDirs = existsSync(assetsDistRoot)
  ? readdirSync(assetsDistRoot, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name)
  : [];

console.log(`[build-assets] Asset dist directories: ${stagedDirs.join(', ')}`);
printStageSummary(results);

if (results.some((result) => !result.success)) {
  process.exitCode = 1;
}
