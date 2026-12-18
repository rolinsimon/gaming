/// <reference types="bun" />

import { execFileSync, execSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, statSync } from 'node:fs';
import { extname, join, resolve } from 'node:path';

interface BuildAtlasOptions {
  tpsDir: string;
  atlasOutDir: string;
}

function printHelp(): void {
  console.log(`Usage: bun scripts/build-atlas.ts --atlasOutDir <directory> [--atlasSrc <directory>] [--tpsDir <directory>]

Build Pixi texture atlases from TexturePacker .tps projects.

Options:
  --atlasOutDir <directory>  Output directory for generated .json/.png atlases
  --atlasSrc <directory>     Legacy assets atlas directory; used to locate the
                             sibling texture-packer folder when --tpsDir is omitted
  --tpsDir <directory>       Directory containing .tps files (defaults to the
                             texture-packer folder next to --atlasSrc)
  --help, -h                 Show this help message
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

function parseOptions(args: string[]): BuildAtlasOptions {
  const atlasSrc = parseArgValue(args, 'atlasSrc');
  const atlasOutDir = parseArgValue(args, 'atlasOutDir');
  const tpsDirArg = parseArgValue(args, 'tpsDir');

  if (!atlasOutDir) {
    printHelp();
    throw new Error('--atlasOutDir is required.');
  }

  let tpsDir: string | undefined = tpsDirArg
    ? resolve(process.cwd(), tpsDirArg)
    : undefined;

  if (!tpsDir && atlasSrc) {
    tpsDir = resolve(process.cwd(), atlasSrc, '..', 'texture-packer');
  }

  if (!tpsDir) {
    printHelp();
    throw new Error('Provide --tpsDir or --atlasSrc so the texture-packer directory can be resolved.');
  }

  return {
    tpsDir,
    atlasOutDir: resolve(process.cwd(), atlasOutDir),
  };
}

function walkSync(
  root: string,
  callback: (dir: string, files: string[]) => void
): void {
  function walk(currentDir: string): void {
    const entries = readdirSync(currentDir, { withFileTypes: true });
    const subDirs: string[] = [];
    const files: string[] = [];

    for (const entry of entries) {
      if (entry.isDirectory()) {
        subDirs.push(entry.name);
      } else if (entry.isFile()) {
        files.push(entry.name);
      }
    }

    callback(currentDir, files);

    for (const subDir of subDirs) {
      walk(join(currentDir, subDir));
    }
  }

  walk(root);
}

function clearAtlasOutput(atlasOutDir: string): void {
  if (!existsSync(atlasOutDir)) {
    mkdirSync(atlasOutDir, { recursive: true });
    return;
  }

  const isWin = process.platform === 'win32';

  if (isWin) {
    execSync(`rm -Rf ${atlasOutDir}\\*`);
  } else {
    execSync(`rm -Rf ${atlasOutDir}/*`);
  }
}

function hasAtlasSheets(atlasOutDir: string, outFileName: string): boolean {
  if (!existsSync(atlasOutDir)) {
    return false;
  }

  return readdirSync(atlasOutDir).some(
    (fileName) => fileName.startsWith(`${outFileName}-`) && fileName.endsWith('.png')
  );
}

function runTexturePacker(texturePacker: string, args: string[], env = process.env): void {
  execFileSync(texturePacker, args, {
    stdio: 'inherit',
    env: {
      ...env,
      LANG: env.LANG || 'C.UTF-8',
      LC_ALL: env.LC_ALL || 'C.UTF-8',
    },
  });
}

function buildAtlases(options: BuildAtlasOptions): void {
  const { tpsDir: atlasSrcPath, atlasOutDir: atlasDistPath } = options;

  if (!existsSync(atlasSrcPath)) {
    console.error('[build-atlases] No atlas src path detected.');
    process.exit(1);
  }

  clearAtlasOutput(atlasDistPath);

  const texturePacker = process.env.TEXTUREPACKER || 'TexturePacker';
  let foundTps = false;

  walkSync(atlasSrcPath, (dir, files) => {
    const tpsFiles = files.filter(
      (fileName) => extname(fileName).toLowerCase() === '.tps'
    );

    if (!tpsFiles.length) {
      return;
    }

    foundTps = true;
    console.log('[build-atlases] Found .tps files', tpsFiles);

    for (const tpsFile of tpsFiles) {
      if (!existsSync(atlasDistPath)) {
        mkdirSync(atlasDistPath, { recursive: true });
      }

      const outFileName = tpsFile.replace(/\..+/, '');
      const outFilePath = join(atlasDistPath, outFileName);
      const projectPath = join(dir, tpsFile);
      const dataPath = `${outFilePath}{v}-{n1}.json`;
      const sheetPath = `${outFilePath}{v}-{n1}.png`;

      console.log(
        '\n[build-atlases] Exporting atlas',
        `${outFileName}.json/png`
      );

      const texturePackerArgs = [
        projectPath,
        '--prepend-folder-name',
        '--trim-sprite-names',
        '--data',
        dataPath,
        '--sheet',
        sheetPath,
      ];

      runTexturePacker(texturePacker, texturePackerArgs);

      if (!hasAtlasSheets(atlasDistPath, outFileName)) {
        throw new Error(
          `[build-atlases] TexturePacker did not produce PNG sheets for '${tpsFile}'.`
        );
      }
    }
  });

  if (!foundTps) {
    console.error(`[build-atlases] No .tps files found at '${atlasSrcPath}'`);
    process.exit(1);
  }

  const atlasPngs = readdirSync(atlasDistPath).filter((fileName) =>
    fileName.endsWith('.png')
  );

  let totalFileSizesInBytes = 0;

  for (const png of atlasPngs) {
    const fileStats = statSync(join(atlasDistPath, png));
    totalFileSizesInBytes += fileStats.size;
  }

  const totalMb = totalFileSizesInBytes / 1000000;
  console.log(`[build-atlases] Total atlases size: ${totalMb} MB`);
}

const options = parseOptions(process.argv.slice(2));
buildAtlases(options);
