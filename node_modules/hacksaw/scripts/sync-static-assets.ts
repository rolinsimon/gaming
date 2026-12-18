/// <reference types="bun" />

import {
  copyFileSync,
  cpSync,
  existsSync,
  mkdirSync,
  readdirSync,
  rmSync,
} from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const hacksawRoot = resolve(scriptDir, '..');
const alohaRoot = resolve(hacksawRoot, '..');
const projectRoot = resolve(alohaRoot, '..');
const assetsDistRoot = resolve(alohaRoot, 'assets', 'dist');
const assetsSrcRoot = resolve(alohaRoot, 'assets', 'src');
const assetsrcRoot = resolve(projectRoot, 'assetsrc');
const translationSrcDir = resolve(assetsSrcRoot, 'i18n');
const translationLocaleDir = resolve(projectRoot, 'locale');
const assetDirs = [
  'atlas',
  'css',
  'font',
  'static',
  'audio',
  'cgi',
  'i18n',
  'spine',
  'video',
];
const optionalAssetDirs = new Set(['cgi', 'spine', 'video']);

/**
 * Copy src onto dest file-by-file. Creates missing folders (e.g.
 * branding/social) without deleting dest first, so extra locale files stay.
 */
function overlayCopyDirectory(src: string, dest: string): void {
  if (!existsSync(src)) {
    console.warn(
      `[sync-static-assets] Warning: translation source not found, skipping: ${src}`,
    );
    return;
  }

  mkdirSync(dest, { recursive: true });

  for (const entry of readdirSync(src, { withFileTypes: true })) {
    const from = resolve(src, entry.name);
    const to = resolve(dest, entry.name);

    if (entry.isDirectory()) {
      overlayCopyDirectory(from, to);
      continue;
    }

    if (entry.isFile()) {
      copyFileSync(from, to);
    }
  }
}

function copyDirectory(src: string, dest: string, optional = false): void {
  if (!existsSync(src)) {
    if (optional) {
      console.warn(
        `[sync-static-assets] Warning: built asset directory not found, skipping: ${src}`,
      );
      return;
    }

    throw new Error(
      `[sync-static-assets] Built asset directory not found: ${src}`,
    );
  }

  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest, { recursive: true, force: true });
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

function assertAtlasFiles(root: string): void {
  if (!hasMatchingFile(root, /\.json$/i) || !hasMatchingFile(root, /\.png$/i)) {
    throw new Error(
      `[sync-static-assets] Atlas directory must contain generated JSON and PNG files: ${root}`,
    );
  }
}

mkdirSync(assetsrcRoot, { recursive: true });

for (const dir of assetDirs) {
  const src = resolve(assetsDistRoot, dir);
  const dest = resolve(assetsrcRoot, dir);

  if (dir === 'atlas') {
    assertAtlasFiles(src);
  }

  if (dir === 'font') {
    if (!hasMatchingFile(src, /\.(ttf|otf|woff|woff2)$/i)) {
      throw new Error(
        `[sync-static-assets] Font directory must contain font files: ${src}`,
      );
    }
  }

  copyDirectory(src, dest, optionalAssetDirs.has(dir));

  if (dir === 'atlas') {
    assertAtlasFiles(dest);
  }
}

overlayCopyDirectory(translationSrcDir, translationLocaleDir);
overlayCopyDirectory(translationSrcDir, resolve(assetsrcRoot, 'i18n'));

// const gamePackage = JSON.parse(
//   readFileSync(resolve(alohaRoot, 'game', 'package.json'), 'utf8'),
// ) as { name: string };
// const mainJsSrc = resolve(
//   alohaRoot,
//   'game',
//   'build',
//   gamePackage.name,
//   'main.js',
// );
// const mainJsDest = resolve(projectRoot, 'src', 'main.js');

// if (!existsSync(mainJsSrc)) {
//   throw new Error(`[sync-static-assets] Built main.js not found: ${mainJsSrc}`);
// }

// mkdirSync(dirname(mainJsDest), { recursive: true });
// cpSync(mainJsSrc, mainJsDest);
// console.log(`[sync-static-assets] Synced ${mainJsSrc} to ${mainJsDest}`);

console.log(
  `[sync-static-assets] Synced built assets to ${assetsrcRoot} and translations to ${translationLocaleDir}`,
);
