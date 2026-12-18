/// <reference types="bun" />

import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { extname, isAbsolute, join, parse, relative, resolve } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const VIDEO_EXTENSIONS = new Set(['.mp4', '.mov', '.webm', '.mkv']);
const DEFAULT_HD = 720;
const DEFAULT_MD = 480;
const DEFAULT_SD = 320;
const DEFAULT_QUALITY = 0.8;
const DEFAULT_FPS = 24;
const DEFAULT_PRESET = 'slow';
const DEFAULT_AUDIO_BITRATE_KBPS = 96;
const DEFAULT_FORMATS: VideoFormat[] = ['mp4'];
const COMMAND_MAX_BUFFER = 16 * 1024 * 1024;

type VideoFormat = 'mp4' | 'webm';
type VideoTier = 'hd' | 'md' | 'sd';

interface BuildVideoOptions {
  videoSrc: string;
  videoDist: string;
  tiers: Record<VideoTier, number>;
  quality: number;
  formats: VideoFormat[];
  fps: number | undefined;
  preset: string;
  audioBitrateKbps: number;
  maxRate: string | undefined;
  bufSize: string | undefined;
  crf: number | undefined;
}

function printHelp(): void {
  console.log(`Usage: bun aloha/kumu/scripts/build-video.ts --videoSrc <directory> --videoDist <directory> [options]

Compress source videos into hd, md, and sd MP4 outputs.

Options:
  --videoSrc <directory>    Directory of source .mp4, .mov, .webm, and .mkv files
  --videoDist <directory>   Output directory for compressed videos
  --hd <pixels>             Landscape height / portrait width for hd (default: ${DEFAULT_HD})
  --md <pixels>             Landscape height / portrait width for md (default: ${DEFAULT_MD})
  --sd <pixels>             Landscape height / portrait width for sd (default: ${DEFAULT_SD})
  --quality <0-1|percent>   Visual quality target (default: ${DEFAULT_QUALITY})
  --formats <list>          Output formats, comma-separated (default: mp4)
  --fps <number|source>     Output frame rate (default: ${DEFAULT_FPS}; 0 or source keeps source)
  --preset <name>           H.264 preset (default: ${DEFAULT_PRESET})
  --audioBitrate <kbps>     Audio bitrate (default: ${DEFAULT_AUDIO_BITRATE_KBPS}; 0 drops audio)
  --maxRate <rate>          Optional video maxrate (e.g. 1500k)
  --bufSize <size>          Optional video bufsize (e.g. 3000k)
  --crf <number>            Override CRF for H.264 and VP9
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

function assertKnownArgs(args: string[]): void {
  const known = new Set([
    '--videoSrc',
    '--videoDist',
    '--hd',
    '--md',
    '--sd',
    '--quality',
    '--formats',
    '--fps',
    '--preset',
    '--audioBitrate',
    '--maxRate',
    '--bufSize',
    '--crf',
    '--help',
    '-h',
  ]);

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (!arg.startsWith('-')) {
      throw new Error(`Unexpected argument '${arg}'.`);
    }

    const flag = arg.includes('=') ? arg.slice(0, arg.indexOf('=')) : arg;
    if (!known.has(flag)) {
      throw new Error(`Unknown option '${flag}'.`);
    }

    if (!arg.includes('=') && flag !== '--help' && flag !== '-h') {
      index += 1;
    }
  }
}

function parseRequiredNumber(
  value: string | undefined,
  fallback: number,
  flag: string,
  minimum: number
): number {
  if (value === undefined) {
    return fallback;
  }

  const parsed = Number(value);
  if (!Number.isFinite(parsed) || parsed < minimum) {
    throw new Error(
      `--${flag} must be a number greater than or equal to ${minimum}.`
    );
  }

  return parsed;
}

function parseQuality(value: string | undefined): number {
  if (value === undefined) {
    return DEFAULT_QUALITY;
  }

  const trimmed = value.trim();
  const isPercent = trimmed.endsWith('%');
  const numeric = Number(isPercent ? trimmed.slice(0, -1) : trimmed);

  if (!Number.isFinite(numeric)) {
    throw new Error('--quality must be a number between 0 and 1, or a percentage such as 80%.');
  }

  const quality = isPercent ? numeric / 100 : numeric;
  if (quality < 0 || quality > 1) {
    throw new Error('--quality must be between 0 and 1, or a percentage such as 80%.');
  }

  return quality;
}

function parseFormats(value: string | undefined): VideoFormat[] {
  const raw = (value ?? DEFAULT_FORMATS.join(','))
    .split(',')
    .map((format) => format.trim().toLowerCase())
    .filter(Boolean);

  if (raw.length === 0) {
    throw new Error('--formats must include at least one of: mp4, webm.');
  }

  const formats: VideoFormat[] = [];
  for (const format of raw) {
    if (format !== 'mp4' && format !== 'webm') {
      throw new Error(`Unknown format '${format}'. Expected mp4 or webm.`);
    }

    if (!formats.includes(format)) {
      formats.push(format);
    }
  }

  return formats;
}

function parseFps(value: string | undefined): number | undefined {
  if (value === undefined) {
    return DEFAULT_FPS;
  }

  const trimmed = value.trim().toLowerCase();
  if (trimmed === 'source' || trimmed === '0') {
    return undefined;
  }

  const fps = Number(trimmed);
  if (!Number.isFinite(fps) || fps <= 0) {
    throw new Error('--fps must be a positive number, or 0 / source to keep the source frame rate.');
  }

  return fps;
}

function parseOptionalCrf(value: string | undefined): number | undefined {
  if (value === undefined) {
    return undefined;
  }

  return parseRequiredNumber(value, 0, 'crf', 0);
}

function resolveFromCwd(value: string): string {
  return isAbsolute(value) ? value : resolve(process.cwd(), value);
}

function parseOptions(args: string[]): BuildVideoOptions {
  assertKnownArgs(args);

  const videoSrc = parseArgValue(args, 'videoSrc');
  const videoDist = parseArgValue(args, 'videoDist');

  if (!videoSrc || !videoDist) {
    printHelp();
    throw new Error('--videoSrc and --videoDist are required.');
  }

  return {
    videoSrc: resolveFromCwd(videoSrc),
    videoDist: resolveFromCwd(videoDist),
    tiers: {
      hd: parseRequiredNumber(parseArgValue(args, 'hd'), DEFAULT_HD, 'hd', 1),
      md: parseRequiredNumber(parseArgValue(args, 'md'), DEFAULT_MD, 'md', 1),
      sd: parseRequiredNumber(parseArgValue(args, 'sd'), DEFAULT_SD, 'sd', 1),
    },
    quality: parseQuality(parseArgValue(args, 'quality')),
    formats: parseFormats(parseArgValue(args, 'formats')),
    fps: parseFps(parseArgValue(args, 'fps')),
    preset: parseArgValue(args, 'preset') ?? DEFAULT_PRESET,
    audioBitrateKbps: parseRequiredNumber(
      parseArgValue(args, 'audioBitrate'),
      DEFAULT_AUDIO_BITRATE_KBPS,
      'audioBitrate',
      0
    ),
    maxRate: parseArgValue(args, 'maxRate'),
    bufSize: parseArgValue(args, 'bufSize'),
    crf: parseOptionalCrf(parseArgValue(args, 'crf')),
  };
}

function isInside(parent: string, child: string): boolean {
  const fromParent = relative(parent, child);
  return (
    fromParent === '' ||
    (!fromParent.startsWith('..') && !isAbsolute(fromParent))
  );
}

function assertSeparateDirectories(src: string, dist: string): void {
  if (isInside(src, dist) || isInside(dist, src)) {
    throw new Error('--videoSrc and --videoDist must be separate directories.');
  }
}

function assertBinary(name: string): void {
  if (!Bun.which(name)) {
    throw new Error(
      `${name} was not found on PATH. Install it before building videos.`
    );
  }
}

function formatCommandError(command: string, error: unknown): string {
  const stderr =
    error &&
    typeof error === 'object' &&
    'stderr' in error &&
    error.stderr != null
      ? String(error.stderr).trim()
      : '';
  const message = error instanceof Error ? error.message : String(error);
  const detail = stderr || message;
  const tail = detail.length > 4000 ? detail.slice(-4000) : detail;
  return `${command} failed: ${tail}`;
}

async function runCommand(command: string, args: string[]): Promise<string> {
  try {
    const { stdout } = await execFileAsync(command, args, {
      encoding: 'utf8',
      maxBuffer: COMMAND_MAX_BUFFER,
    });

    return String(stdout);
  } catch (error) {
    throw new Error(formatCommandError(command, error));
  }
}

/** Source videos, or none when the directory is missing: not every game has video. */
function listSourceVideos(sourceDir: string): string[] {
  if (!existsSync(sourceDir) || !statSync(sourceDir).isDirectory()) {
    return [];
  }

  return readdirSync(sourceDir)
    .filter((file) => VIDEO_EXTENSIONS.has(extname(file).toLowerCase()))
    .sort((a, b) => a.localeCompare(b));
}

function scaleFilter(size: number): string {
  return `scale='if(gt(ih,iw),min(${size},iw),-2)':'if(gt(ih,iw),-2,min(${size},ih))'`;
}

function h264Crf(quality: number): number {
  return Math.round(18 + (1 - quality) * 22);
}

function vp9Crf(quality: number): number {
  return Math.round(20 + (1 - quality) * 25);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) {
    return `${bytes}B`;
  }

  const units = ['KB', 'MB', 'GB'];
  let value = bytes / 1024;
  let unitIndex = 0;

  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024;
    unitIndex += 1;
  }

  return `${value.toFixed(value >= 10 ? 0 : 1)}${units[unitIndex]}`;
}

function shouldEncode(sourcePath: string, destPath: string): boolean {
  if (!existsSync(destPath)) {
    return true;
  }

  return statSync(sourcePath).mtimeMs > statSync(destPath).mtimeMs;
}

async function sourceHasAudio(sourcePath: string): Promise<boolean> {
  const stdout = await runCommand('ffprobe', [
    '-v',
    'error',
    '-select_streams',
    'a',
    '-show_entries',
    'stream=index',
    '-of',
    'csv=p=0',
    sourcePath,
  ]);

  return stdout.trim().length > 0;
}

function appendRateCap(args: string[], options: BuildVideoOptions): void {
  if (options.maxRate) {
    args.push('-maxrate', options.maxRate);
  }

  if (options.bufSize) {
    args.push('-bufsize', options.bufSize);
  }
}

function buildFfmpegArgs(
  sourcePath: string,
  destPath: string,
  format: VideoFormat,
  size: number,
  hasAudio: boolean,
  options: BuildVideoOptions
): string[] {
  const args = ['-y', '-i', sourcePath, '-vf', scaleFilter(size)];

  if (options.fps !== undefined) {
    args.push('-r', String(options.fps));
  }

  if (format === 'mp4') {
    args.push(
      '-c:v',
      'libx264',
      '-preset',
      options.preset,
      '-crf',
      String(options.crf ?? h264Crf(options.quality)),
      '-pix_fmt',
      'yuv420p',
      '-movflags',
      '+faststart'
    );
  } else {
    args.push(
      '-c:v',
      'libvpx-vp9',
      '-b:v',
      '0',
      '-crf',
      String(options.crf ?? vp9Crf(options.quality)),
      '-deadline',
      'good',
      '-cpu-used',
      '2',
      '-pix_fmt',
      'yuv420p'
    );
  }

  appendRateCap(args, options);

  if (!hasAudio || options.audioBitrateKbps === 0) {
    args.push('-an');
  } else if (format === 'mp4') {
    args.push('-c:a', 'aac', '-b:a', `${options.audioBitrateKbps}k`);
  } else {
    args.push('-c:a', 'libopus', '-b:a', `${options.audioBitrateKbps}k`);
  }

  args.push(destPath);
  return args;
}

async function encodeVideos(options: BuildVideoOptions): Promise<void> {
  assertSeparateDirectories(options.videoSrc, options.videoDist);

  const sourceFiles = listSourceVideos(options.videoSrc);
  if (sourceFiles.length === 0) {
    console.log(`[build-video] No source videos in ${options.videoSrc}, skipping.`);
    return;
  }

  assertBinary('ffmpeg');
  assertBinary('ffprobe');

  console.log('[build-video] options', options);

  mkdirSync(options.videoDist, { recursive: true });

  const tiers = Object.entries(options.tiers) as [VideoTier, number][];

  for (const file of sourceFiles) {
    const sourcePath = join(options.videoSrc, file);
    const sourceName = parse(file).name;
    const sourceSize = statSync(sourcePath).size;
    const hasAudio = await sourceHasAudio(sourcePath);

    for (const [tier, size] of tiers) {
      for (const format of options.formats) {
        const destName = `${sourceName}-${tier}.${format}`;
        const destPath = join(options.videoDist, destName);

        if (!shouldEncode(sourcePath, destPath)) {
          console.log(`[build-video] '${file}' -> ${destName} (up to date)`);
          continue;
        }

        await runCommand(
          'ffmpeg',
          buildFfmpegArgs(sourcePath, destPath, format, size, hasAudio, options)
        );

        const destSize = statSync(destPath).size;
        console.log(
          `[build-video] '${file}' -> ${destName} (${formatBytes(sourceSize)} -> ${formatBytes(destSize)})`
        );
      }
    }
  }
}

async function main(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  await encodeVideos(options);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[build-video] ${message}`);
  process.exit(1);
});
