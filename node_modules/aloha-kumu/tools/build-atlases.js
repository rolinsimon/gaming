const file = require('file');
const path = require('path');
const fs = require('fs');
const childProcess = require('child_process');

const atlasSrcPath = path.join(process.cwd(), 'lib/assets/src/texture-packer');
const atlasDistPath = path.join(process.cwd(), 'lib/assets/src/atlas');
//const atlasDistPath = path.join(process.cwd(), 'lib/assets/src/atlas/');

if (!fs.existsSync(atlasSrcPath)) {
  console.error('[build-atlases] No atlas src path detected.');
  process.exit(1);
}
const isWin = process.platform === 'win32';
if (isWin) {
  childProcess.execSync(`rm -Rf ${atlasDistPath}\*`);
} else {
  childProcess.execSync(`rm -Rf ${atlasDistPath}/*`);
}
// childProcess.execSync(`rm -Rf ${atlasDistPath}`);

/**
 * Build texture atlases into the atlas distribution path
 * from texture-packer files in the atlas source path
 *
 * @param dir - Atlas source directory
 * @param dirs - Sub-directories in source directory
 * @param files - Files in source directory
 */
file.walkSync(atlasSrcPath, (dir, dirs, files) => {
  files = files.filter((f) => path.extname(f).toLowerCase() === '.tps');
  if (!files || !files.length) {
    console.error(`[build-atlases] No .tps files found at '${atlasSrcPath}'`);
  } else {
    console.log(`[build-atlases] Found .tps files`, files);
    for (tpsFile of files) {
      if (!fs.existsSync(atlasDistPath)) {
        fs.mkdirSync(atlasDistPath, { recursive: true });
      }
      const outFileName = tpsFile.replace(/\..+/, '');
      const outFilePath = path.join(atlasDistPath, outFileName);
      const cmd = `TexturePacker ${path.join(dir, tpsFile)} --prepend-folder-name --trim-sprite-names --data ${outFilePath}{v}-{n1}.json`;

      console.log(
        '\n[build-atlases] Exporting atlas',
        `${outFileName}.json/png`
      );

      childProcess.execSync(cmd, { stdio: 'inherit' });
    }

    let atlasPngs = fs
      .readdirSync(atlasDistPath)
      .filter((fn) => fn.endsWith('.png'));

    let totalFileSizesInBytes = 0;
    atlasPngs.forEach((png) => {
      let fileStats = fs.statSync(path.join(atlasDistPath, png));
      let fileSizeInBytes = fileStats.size;
      totalFileSizesInBytes += fileSizeInBytes;
    });
    const totalMb = totalFileSizesInBytes / 1000000;
    console.log(`[build-atlases] Total atlases size: ${totalMb} MB`);
  }
});
