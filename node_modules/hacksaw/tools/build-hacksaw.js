const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

// Recursive copy function for directories
function copyRecursive(src, dest) {
  try {
    const stat = fs.statSync(src);
    if (stat.isDirectory()) {
      if (!fs.existsSync(dest)) {
        fs.mkdirSync(dest, { recursive: true });
      }
      const files = fs.readdirSync(src);
      for (const file of files) {
        const srcPath = path.join(src, file);
        const destPath = path.join(dest, file);
        copyRecursive(srcPath, destPath);
      }
    } else {
      // Ensure parent directory exists
      const destDir = path.dirname(dest);
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      fs.copyFileSync(src, dest);
    }
  } catch (error) {
    console.error(`Error copying ${src} to ${dest}:`, error.message);
    throw error;
  }
}

// Parse command line arguments in switch format
function parseArgs() {
  const args = process.argv.slice(2);
  const parsed = {};

  for (const arg of args) {
    if (arg.startsWith('--')) {
      const [key, value] = arg.slice(2).split('=');
      if (key) {
        // Handle boolean flags (no value) or key-value pairs
        if (value !== undefined) {
          parsed[key] = value;
        } else {
          parsed[key] = true;
        }
      }
    }
  }

  return parsed;
}

// Parse arguments
const args = parseArgs();

console.log('args');
console.log(args);

// Check for code-only flag
const codeOnly = args['code-only'] || false;

// Extract required arguments
const gameName = args.gameName;
if (!gameName) {
  throw new Error('--gameName is required (e.g., --gameName=tikitopia)');
}

// get the hacksaw project root (from arg or env fallback) and optional game directory
const hacksawGameDir =
  args.hacksawGameDir || process.env.HACKSAW_GAME_DIR || gameName;
if (!hacksawGameDir) {
  throw new Error('Missing Hacksaw game directory. Provide --hacksawGameDir');
}

let hacksawProjRoot = args.hacksawProjRoot;
if (!hacksawProjRoot) {
  const envRoot = process.env.HACKSAW_PROJECT_ROOT;
  if (envRoot) {
    hacksawProjRoot = path.resolve(envRoot, hacksawGameDir);
  }
}
if (!hacksawProjRoot) {
  throw new Error(
    'Missing Hacksaw project root. Provide --hacksawProjRoot or set HACKSAW_PROJECT_ROOT'
  );
}
// Ensure hacksawProjRoot is an absolute path
hacksawProjRoot = path.resolve(hacksawProjRoot);

const env = args.env || 'prod';
// Validate environment
if (!['dev', 'staging', 'prod'].includes(env)) {
  throw new Error('--env must be one of: dev, staging, prod');
}

const jsDestPath = path.resolve(hacksawProjRoot, 'extrafiles/js');
const cssDestPath = path.resolve(hacksawProjRoot, 'extrafiles/stylesheets');
const assetDestPath = path.resolve(hacksawProjRoot, 'assetsrc');

console.log(`Building ${gameName} for environment: ${env}`);
console.log(`Hacksaw project root: ${hacksawProjRoot}`);
console.log(`Hacksaw game directory: ${hacksawGameDir}`);
console.log(`Code-only mode: ${codeOnly ? 'enabled' : 'disabled'}`);
console.log(`JS destination: ${jsDestPath}`);
if (!codeOnly) {
  console.log(`CSS destination: ${cssDestPath}`);
  console.log(`Assets destination: ${assetDestPath}`);
}

// execute build task `bun run build-code-${env}`
const projectRoot = path.resolve(__dirname, '../../..');
const buildScript = `build-code-${env}`;
console.log(`Executing: bun run ${buildScript}`);
execSync(`bun run ${buildScript}`, {
  cwd: projectRoot,
  stdio: 'inherit',
  env: { ...process.env, PROVIDER: 'hacksaw' },
});
console.log('Build completed successfully');

// get a list of all .js files from ./build/${gameName}
// project root already resolved above
const buildPath = path.resolve(projectRoot, `build/${gameName}`);
const jsFiles = fs
  .readdirSync(buildPath)
  .filter((file) => file.endsWith('.js'));

// Ensure destination directories exist
if (fs.existsSync(jsDestPath)) {
  console.log(`Clean JS Folder`);
  fs.rmSync(jsDestPath, { recursive: true });
}
fs.mkdirSync(jsDestPath, { recursive: true });

// copy js files to jsPath
console.log(`Copying ${jsFiles.length} JS files...`);
for (const file of jsFiles) {
  const src = path.resolve(buildPath, file);
  const dest = path.resolve(jsDestPath, file);
  fs.copyFileSync(src, dest);
  console.log(`  Copied: ${file}`);
}

// Skip asset and CSS processing if code-only mode is enabled
if (!codeOnly) {
  // copy all assets to hacksawProjRoot/assetsrc
  const assetBuildPath = path.resolve(buildPath, 'assets');
  console.log(`Asset source path: ${assetBuildPath}`);
  console.log(`Asset destination path: ${assetDestPath}`);

  // Ensure destination directories exist
  if (!fs.existsSync(jsDestPath)) {
    fs.mkdirSync(jsDestPath, { recursive: true });
  }
  if (!fs.existsSync(cssDestPath)) {
    fs.mkdirSync(cssDestPath, { recursive: true });
  }
  if (!fs.existsSync(assetDestPath)) {
    fs.mkdirSync(assetDestPath, { recursive: true });
  }

  // copy assets files from assetBuildPath to assetDestPath
  if (fs.existsSync(assetBuildPath)) {
    const assetsFiles = fs.readdirSync(assetBuildPath);
    console.log(`Found ${assetsFiles.length} asset files/directories to copy...`);
    
    if (assetsFiles.length === 0) {
      console.warn('WARNING: Assets directory exists but is empty!');
    } else {
      let copiedCount = 0;
      let errorCount = 0;
      
      for (const file of assetsFiles) {
        try {
          const src = path.resolve(assetBuildPath, file);
          const dest = path.resolve(assetDestPath, file);
          
          // Verify source exists before copying
          if (!fs.existsSync(src)) {
            console.warn(`  WARNING: Source does not exist: ${src}`);
            errorCount++;
            continue;
          }
          
          copyRecursive(src, dest);
          
          // Verify destination exists after copying
          if (fs.existsSync(dest)) {
            console.log(`  ✓ Copied: ${file}`);
            copiedCount++;
          } else {
            console.error(`  ✗ Failed to copy: ${file} (destination not found after copy)`);
            errorCount++;
          }
        } catch (error) {
          console.error(`  ✗ Error copying ${file}:`, error.message);
          errorCount++;
        }
      }
      
      console.log(`Asset copy summary: ${copiedCount} succeeded, ${errorCount} failed`);
      
      if (errorCount > 0) {
        throw new Error(`Failed to copy ${errorCount} asset(s). Check errors above.`);
      }
    }
  } else {
    console.error(`ERROR: Assets directory not found at: ${assetBuildPath}`);
    console.error(`Build path: ${buildPath}`);
    console.error(`Please ensure the build completed successfully and assets were generated.`);
    throw new Error(`Assets directory not found at ${assetBuildPath}`);
  }

  // copy main css to extrafiles/stylesheets
  const mainCssPath = path.resolve(projectRoot, `build/${gameName}/style.css`);
  if (!fs.existsSync(mainCssPath)) {
    throw new Error(`Main CSS file not found at: ${mainCssPath}`);
  }
  fs.copyFileSync(mainCssPath, path.resolve(cssDestPath, 'style.css'));
  console.log(`Copied main CSS to: ${path.resolve(cssDestPath, 'style.css')}`);

  // delete the assetsrc/css directory (CSS is now in extrafiles/stylesheets)
  const cssInAssetsPath = path.resolve(assetDestPath, 'css');
  if (fs.existsSync(cssInAssetsPath)) {
    fs.rmSync(cssInAssetsPath, { recursive: true });
    console.log(`Removed CSS from assetsrc (moved to extrafiles/stylesheets)`);
  }
} else {
  console.log('Skipping asset and CSS processing (code-only mode)');
}

// copy all css files from ./build/${gameName}/assets/css to hacksawProjRoot/assetsrc/css
// const cssBuildPath = path.resolve(projectRoot, `build/${gameName}/assets/css`);

// if (fs.existsSync(cssBuildPath)) {
//   const cssFiles = fs.readdirSync(cssBuildPath);
//   console.log(`Copying ${cssFiles.length} CSS files...`);

//   // copy css files to cssPath
//   for (const file of cssFiles) {
//     const src = path.resolve(cssBuildPath, file);
//     const dest = path.resolve(cssDestPath, file);
//     fs.copyFileSync(src, dest);
//     console.log(`  Copied: ${file}`);
//   }

//   // delete the assetsrc/css directory
//   fs.rmSync(path.resolve(assetDestPath, 'css'), { recursive: true });
// } else {
//   console.log('No CSS directory found, skipping CSS copy');
// }

console.log(`Build and copy process completed successfully!${codeOnly ? ' (code-only mode)' : ''}`);
