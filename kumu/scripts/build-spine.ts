/// <reference types="bun" />

import { execFile } from 'node:child_process';
import { existsSync } from 'node:fs';
import { copyFile, mkdir, readFile, readdir, rm, writeFile } from 'node:fs/promises';
import { dirname, extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

const OXIPNG_VERSION = '4.0.3';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const kumuRoot = resolve(scriptDir, '..');
const alohaRoot = resolve(scriptDir, '..', '..');
const projectRoot = resolve(scriptDir, '..', '..', '..');

function printHelp(): void {
  console.log(`Usage: bun aloha/kumu/scripts/build-spine.ts [--spineSrc <directory>] [--spineOutDir <directory>]

Copy Spine exports into the dist tree, minify JSON, and optimize PNGs with oxipng.

Options:
  --spineSrc <directory>     Directory containing Spine source files
                             (default: assets/src/spine)
  --spineOutDir <directory>  Output directory for built Spine files
                             (default: assets/dist/spine)
  --help, -h                 Show this help message
`);
}

function parseArgValue(args: string[], name: string): string | undefined {
  const flag = `--${name}`;

  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];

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

function resolveSpinePaths(): { spineSrc: string; spineOut: string } {
  const args = process.argv.slice(2);

  if (args.includes('--help') || args.includes('-h')) {
    printHelp();
    process.exit(0);
  }

  const spineSrcArg = parseArgValue(args, 'spineSrc');
  const spineOutArg = parseArgValue(args, 'spineOutDir');

  return {
    spineSrc: spineSrcArg
      ? resolve(process.cwd(), spineSrcArg)
      : resolve(projectRoot, 'assets', 'src', 'spine'),
    spineOut: spineOutArg
      ? resolve(process.cwd(), spineOutArg)
      : resolve(projectRoot, 'assets', 'dist', 'spine'),
  };
}

async function listFiles(directory: string): Promise<string[]> {
  const entries = await readdir(directory, { withFileTypes: true });
  const files: string[] = [];

  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      files.push(...(await listFiles(path)));
    } else if (entry.isFile()) {
      files.push(path);
    }
  }

  return files;
}

async function oxipngVersion(binary: string): Promise<string | undefined> {
  try {
    const { stdout, stderr } = await execFileAsync(binary, ['--version'], {
      encoding: 'utf8',
    });
    return `${stdout ?? ''}${stderr ?? ''}`;
  } catch {
    return undefined;
  }
}

async function resolveOxipng(): Promise<string> {
  const candidates = [
    resolve(kumuRoot, 'node_modules', '.bin', 'oxipng'),
    resolve(alohaRoot, 'node_modules', '.bin', 'oxipng'),
    resolve(projectRoot, 'node_modules', '.bin', 'oxipng'),
    'oxipng',
  ];

  for (const candidate of candidates) {
    const version = await oxipngVersion(candidate);
    if (version?.includes(OXIPNG_VERSION)) {
      return candidate;
    }
  }

  throw new Error(
    `oxipng ${OXIPNG_VERSION} was not found. Add the oxipng package, which supplies that binary.`,
  );
}

async function optimizePngs(oxipng: string, files: string[]): Promise<void> {
  if (files.length === 0) {
    return;
  }

  await execFileAsync(oxipng, ['-o', '4', '--strip', 'safe', ...files], {
    encoding: 'utf8',
  });
}

async function buildSpine(spineSrc: string, spineOut: string): Promise<void> {
  if (!existsSync(spineSrc)) {
    throw new Error(`Spine source directory not found: ${spineSrc}`);
  }

  const oxipng = await resolveOxipng();
  const sources = await listFiles(spineSrc);
  const pngs: string[] = [];

  await rm(spineOut, { recursive: true, force: true });
  await mkdir(spineOut, { recursive: true });

  for (const source of sources) {
    const destination = join(spineOut, relative(spineSrc, source));
    await mkdir(dirname(destination), { recursive: true });
    const extension = extname(source).toLowerCase();

    if (extension === '.json') {
      const parsed = JSON.parse(await readFile(source, 'utf8')) as unknown;
      await writeFile(destination, JSON.stringify(parsed));
    } else {
      await copyFile(source, destination);
    }

    if (extension === '.png') {
      pngs.push(destination);
    }

    console.log(`[build-spine] Wrote ${relative(projectRoot, destination)}`);
  }

  await optimizePngs(oxipng, pngs);
  console.log(
    `[build-spine] Optimized ${pngs.length} PNG${pngs.length === 1 ? '' : 's'} with oxipng ${OXIPNG_VERSION}.`,
  );
}

const { spineSrc, spineOut } = resolveSpinePaths();

buildSpine(spineSrc, spineOut).catch((error: unknown) => {
  console.error('[build-spine] Error:', error);
  process.exitCode = 1;
});
