/// <reference types="bun" />

import { execFile } from 'node:child_process';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { extname, isAbsolute, join, parse, relative, resolve } from 'node:path';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const AUDIO_EXTENSIONS = new Set(['.mp3', '.wav', '.ogg']);
const DEFAULT_FILENAME = 'audio-sprite.mp3';
const DEFAULT_GAP_SECONDS = 0.2;
const DEFAULT_BITRATE_KBPS = 64;
const DEFAULT_SAMPLE_RATE = 32000;
const DEFAULT_CHANNELS = 1;
const COMMAND_MAX_BUFFER = 16 * 1024 * 1024;

type SpriteTiming = [number, number] | [number, number, true];

interface BuildAudioOptions {
  audioSrc: string;
  audioDist: string;
  filename: string;
  gapSeconds: number;
  bitrateKbps: number;
  sampleRate: number;
  channels: number;
}

interface AudioDuration {
  file: string;
  duration: number;
}

function printHelp(): void {
  console.log(`Usage: bun lib/kumu/scripts/build-audio.ts --audioSrc <directory> --audioDist <directory> [options]

Build a Howler audio sprite from source sound files.

Options:
  --audioSrc <directory>    Directory of source .mp3, .wav, and .ogg files
  --audioDist <directory>   Output directory for the sprite .mp3 and .ts
  --filename <name>         Output sprite filename (default: ${DEFAULT_FILENAME})
  --gap <seconds>           Silence inserted between clips (default: ${DEFAULT_GAP_SECONDS})
  --bitrate <kbps>          MP3 bitrate (default: ${DEFAULT_BITRATE_KBPS})
  --sampleRate <hz>         Sample rate (default: ${DEFAULT_SAMPLE_RATE})
  --channels <1|2>          Channel count (default: ${DEFAULT_CHANNELS})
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
    '--audioSrc',
    '--audioDist',
    '--filename',
    '--gap',
    '--bitrate',
    '--sampleRate',
    '--channels',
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
    throw new Error(`--${flag} must be a number greater than or equal to ${minimum}.`);
  }

  return parsed;
}

function parseChannels(value: string | undefined): number {
  const channels = parseRequiredNumber(value, DEFAULT_CHANNELS, 'channels', 1);
  if (channels !== 1 && channels !== 2) {
    throw new Error('--channels must be 1 or 2.');
  }

  return channels;
}

function parseFilename(value: string | undefined): string {
  const filename = value ?? DEFAULT_FILENAME;
  if (filename !== parse(filename).base) {
    throw new Error('--filename must be a file name, not a path.');
  }

  return filename;
}

function resolveFromCwd(value: string): string {
  return isAbsolute(value) ? value : resolve(process.cwd(), value);
}

function parseOptions(args: string[]): BuildAudioOptions {
  assertKnownArgs(args);

  const audioSrc = parseArgValue(args, 'audioSrc');
  const audioDist = parseArgValue(args, 'audioDist');

  if (!audioSrc || !audioDist) {
    printHelp();
    throw new Error('--audioSrc and --audioDist are required.');
  }

  return {
    audioSrc: resolveFromCwd(audioSrc),
    audioDist: resolveFromCwd(audioDist),
    filename: parseFilename(parseArgValue(args, 'filename')),
    gapSeconds: parseRequiredNumber(
      parseArgValue(args, 'gap'),
      DEFAULT_GAP_SECONDS,
      'gap',
      0
    ),
    bitrateKbps: parseRequiredNumber(
      parseArgValue(args, 'bitrate'),
      DEFAULT_BITRATE_KBPS,
      'bitrate',
      1
    ),
    sampleRate: parseRequiredNumber(
      parseArgValue(args, 'sampleRate'),
      DEFAULT_SAMPLE_RATE,
      'sampleRate',
      1
    ),
    channels: parseChannels(parseArgValue(args, 'channels')),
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
    throw new Error('--audioSrc and --audioDist must be separate directories.');
  }
}

function assertDirectory(path: string, label: string): void {
  if (!existsSync(path) || !statSync(path).isDirectory()) {
    throw new Error(`${label} directory not found: ${path}`);
  }
}

function assertBinary(name: string): void {
  if (!Bun.which(name)) {
    throw new Error(
      `${name} was not found on PATH. Install it before building audio sprites.`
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

function listSourceAudio(sourceDir: string): string[] {
  const audioFiles = readdirSync(sourceDir)
    .filter((file) => AUDIO_EXTENSIONS.has(extname(file).toLowerCase()))
    .sort((a, b) => a.localeCompare(b));

  if (audioFiles.length === 0) {
    throw new Error(`No audio files found in ${sourceDir}`);
  }

  return audioFiles;
}

async function normalizeAudioFiles(
  sourceDir: string,
  targetDir: string,
  audioFiles: string[],
  options: BuildAudioOptions
): Promise<string[]> {
  console.log(
    `[build-audio] Normalizing audio to ${options.bitrateKbps}k, ${options.sampleRate}Hz, ${options.channels} channels`
  );

  const normalizedFiles: string[] = [];

  for (const file of audioFiles) {
    const parsedFile = parse(file);
    const normalizedFile = `normalized_${parsedFile.name}.wav`;
    normalizedFiles.push(normalizedFile);

    await runCommand('ffmpeg', [
      '-i',
      join(sourceDir, file),
      '-ar',
      String(options.sampleRate),
      '-b:a',
      `${options.bitrateKbps}k`,
      '-ac',
      String(options.channels),
      '-y',
      join(targetDir, normalizedFile),
    ]);

    console.log(`[build-audio] '${file}' normalized successfully.`);
  }

  return normalizedFiles;
}

async function getAudioDurations(
  sourceDir: string,
  audioFiles: string[]
): Promise<AudioDuration[]> {
  const durations: AudioDuration[] = [];

  for (const file of audioFiles) {
    const stdout = await runCommand('ffprobe', [
      '-i',
      join(sourceDir, file),
      '-show_entries',
      'format=duration',
      '-v',
      'quiet',
      '-of',
      'csv=p=0',
    ]);
    const duration = Number.parseFloat(stdout);

    if (!Number.isFinite(duration) || duration < 0) {
      throw new Error(`Could not read a valid duration for '${file}'.`);
    }

    durations.push({ file, duration });
  }

  return durations;
}

function createConcatFile(dir: string, audioFiles: string[]): string {
  const concatFilePath = join(dir, 'concat.txt');
  const fileContents = audioFiles
    .map(
      (file) =>
        `file '${join(dir, file)}'\r\nfile '${join(dir, 'gap.wav')}'`
    )
    .join('\n');

  writeFileSync(concatFilePath, fileContents);
  return concatFilePath;
}

function spriteName(normalizedFile: string): { name: string; loop: boolean } {
  const withoutPrefix = parse(normalizedFile).name.replace(/^normalized_/, '');
  const loop = withoutPrefix.includes('(loop)');
  const name = withoutPrefix.replaceAll('(loop)', '');

  if (!name) {
    throw new Error(`Sprite name for '${normalizedFile}' is empty.`);
  }

  return { name, loop };
}

function validateSpriteRanges(spriteData: Record<string, SpriteTiming>): void {
  let previousEndMs = Number.NEGATIVE_INFINITY;

  for (const [name, [startMs, durationMs]] of Object.entries(spriteData)) {
    if (durationMs < 0) {
      throw new Error(`Invalid sprite duration for '${name}': ${durationMs}`);
    }

    if (startMs < previousEndMs) {
      throw new Error(
        `Sprite range for '${name}' overlaps the previous range: ${startMs} < ${previousEndMs}`
      );
    }

    previousEndMs = startMs + durationMs;
  }
}

function generateSpriteTs(
  audioDurations: AudioDuration[],
  gapSeconds: number,
  outputFilePath: string
): string {
  let currentTimeMs = 0;
  const gapMs = gapSeconds * 1000;
  const spriteData: Record<string, SpriteTiming> = {};

  for (const { file, duration } of audioDurations) {
    const durationMs = duration * 1000;
    const { name, loop } = spriteName(file);
    const roundedStartMs = Math.round(currentTimeMs * 1000) / 1000;
    const roundedDurationMs = Math.round(durationMs * 1000) / 1000;

    if (spriteData[name]) {
      throw new Error(`Duplicate sprite name '${name}'.`);
    }

    spriteData[name] = loop
      ? [roundedStartMs, roundedDurationMs, true]
      : [roundedStartMs, roundedDurationMs];

    currentTimeMs += durationMs + gapMs;
  }

  validateSpriteRanges(spriteData);

  const tsFilePath = join(
    parse(outputFilePath).dir,
    `${parse(outputFilePath).name}.ts`
  );
  const tsContent = `const audioSpritesConfig = ${JSON.stringify(spriteData, null, 2)};

export default audioSpritesConfig;
`;

  writeFileSync(tsFilePath, tsContent);
  console.log(`[build-audio] TypeScript sprite file created: ${tsFilePath}`);
  return tsFilePath;
}

function cleanupFiles(
  targetDir: string,
  normalizedFiles: string[],
  concatFilePath: string
): void {
  for (const file of normalizedFiles) {
    rmSync(join(targetDir, file), { force: true });
  }

  rmSync(join(targetDir, 'gap.wav'), { force: true });
  rmSync(concatFilePath, { force: true });
}

async function createAudioSprite(options: BuildAudioOptions): Promise<void> {
  assertDirectory(options.audioSrc, '--audioSrc');
  assertSeparateDirectories(options.audioSrc, options.audioDist);
  assertBinary('ffmpeg');
  assertBinary('ffprobe');

  console.log('[build-audio] options', options);

  rmSync(options.audioDist, { recursive: true, force: true });
  mkdirSync(options.audioDist, { recursive: true });

  const sourceFiles = listSourceAudio(options.audioSrc);
  const normalizedFiles = await normalizeAudioFiles(
    options.audioSrc,
    options.audioDist,
    sourceFiles,
    options
  );
  const audioDurations = await getAudioDurations(
    options.audioDist,
    normalizedFiles
  );

  console.log('[build-audio] audioDurations', audioDurations);

  const channelLayout = options.channels === 1 ? 'mono' : 'stereo';
  await runCommand('ffmpeg', [
    '-f',
    'lavfi',
    '-t',
    String(options.gapSeconds),
    '-i',
    `anullsrc=r=${options.sampleRate}:cl=${channelLayout}`,
    '-c:a',
    'pcm_s16le',
    '-y',
    join(options.audioDist, 'gap.wav'),
  ]);
  console.log(
    `[build-audio] ${options.gapSeconds}s 'gap.wav' created successfully.`
  );

  const concatFilePath = createConcatFile(options.audioDist, normalizedFiles);
  const outputFilePath = join(options.audioDist, options.filename);

  await runCommand('ffmpeg', [
    '-f',
    'concat',
    '-safe',
    '0',
    '-i',
    concatFilePath,
    '-c:a',
    'libmp3lame',
    '-ac',
    String(options.channels),
    '-b:a',
    `${options.bitrateKbps}k`,
    '-ar',
    String(options.sampleRate),
    '-y',
    outputFilePath,
  ]);
  console.log('[build-audio] Audio sprite created successfully.');

  generateSpriteTs(audioDurations, options.gapSeconds, outputFilePath);
  cleanupFiles(options.audioDist, normalizedFiles, concatFilePath);
}

async function main(): Promise<void> {
  const options = parseOptions(process.argv.slice(2));
  await createAudioSprite(options);
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  console.error(`[build-audio] ${message}`);
  process.exit(1);
});
