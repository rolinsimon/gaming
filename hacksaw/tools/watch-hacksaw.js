const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');
const chokidar = require('chokidar');

// Parse command line arguments in switch format
function parseArgs() {
  const args = process.argv.slice(2);
  const parsed = {};

  for (const arg of args) {
    if (arg.startsWith('--')) {
      const [key, value] = arg.slice(2).split('=');
      if (key && value) {
        parsed[key] = value;
      }
    }
  }

  return parsed;
}

// Recursive copy function for directories
function copyRecursive(src, dest) {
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
    fs.copyFileSync(src, dest);
  }
}

// Build and copy files to Hacksaw project
async function buildAndCopyToHacksaw(hacksawProjRoot, gameName, env) {
  const projectRoot = path.resolve(__dirname, '../../..');
  const buildPath = path.resolve(projectRoot, `build/${gameName}`);

  try {
    console.log(`🔨 Building for ${env} environment...`);

    // Execute the build command
    const buildCommand = env === 'dev' ? 'build-code' : `build-code-${env}`;
    console.log(`Running: bun run ${buildCommand}`);

    execSync(`bun run ${buildCommand}`, {
      cwd: projectRoot,
      stdio: 'inherit',
    });

    console.log('✅ Build completed successfully');

    // Wait a moment for all files to be written
    console.log('⏳ Waiting for files to be written...');
    await new Promise((resolve) => setTimeout(resolve, 2000));

    // Copy all files from build directory
    if (fs.existsSync(buildPath)) {
      console.log('📋 Copying files to Hacksaw project...');

      // Copy JS files
      const jsFiles = fs
        .readdirSync(buildPath)
        .filter((file) => file.endsWith('.js'));
      console.log(`Found ${jsFiles.length} JS files to copy`);

      if (jsFiles.length > 0) {
        const jsDestPath = path.resolve(hacksawProjRoot, 'extrafiles/js');
        if (!fs.existsSync(jsDestPath)) {
          fs.mkdirSync(jsDestPath, { recursive: true });
          console.log(`Created directory: ${jsDestPath}`);
        }

        for (const file of jsFiles) {
          const src = path.resolve(buildPath, file);
          const dest = path.resolve(jsDestPath, file);
          fs.copyFileSync(src, dest);
          console.log(`📄 Copied JS: ${file}`);
        }
      }

      // Copy assets directory
      const assetsPath = path.resolve(buildPath, 'assets');
      if (fs.existsSync(assetsPath)) {
        const assetDestPath = path.resolve(hacksawProjRoot, 'assetsrc');
        if (!fs.existsSync(assetDestPath)) {
          fs.mkdirSync(assetDestPath, { recursive: true });
          console.log(`Created directory: ${assetDestPath}`);
        }

        // Copy all assets recursively
        copyRecursive(assetsPath, assetDestPath);
        console.log('📦 Copied all assets');
      } else {
        console.log('⚠️  Assets directory not found in build');
      }

      console.log('✅ All files copied to Hacksaw project');
    } else {
      console.log('⚠️  Build directory not found after build');
      console.log(`Expected path: ${buildPath}`);
    }
  } catch (error) {
    console.error('❌ Build or copy failed:', error.message);
    if (error.stdout) {
      console.error('Build output:', error.stdout.toString());
    }
    if (error.stderr) {
      console.error('Build errors:', error.stderr.toString());
    }
  }
}

// Parse arguments
const args = parseArgs();

console.log('🔍 Hacksaw Watcher Starting...');
console.log('args:', args);

// Extract required arguments
const gameName = args.gameName;
if (!gameName) {
  throw new Error('--gameName is required (e.g., --gameName=tikitopia)');
}

const hacksawGameDir =
  args.hacksawGameDir || process.env.HACKSAW_GAME_DIR || gameName;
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

const env = args.env || 'dev';
if (!['dev', 'staging', 'prod'].includes(env)) {
  throw new Error('--env must be one of: dev, staging, prod');
}

const projectRoot = path.resolve(__dirname, '../../..');
const srcPath = path.resolve(projectRoot, 'src');

console.log(`🎮 Watching ${gameName} source files for environment: ${env}`);
console.log(`📁 Source path: ${srcPath}`);
console.log(`🎯 Hacksaw project root: ${hacksawProjRoot}`);
console.log(`🎯 Hacksaw game directory: ${hacksawGameDir}`);

// Ensure source directory exists
if (!fs.existsSync(srcPath)) {
  console.log(`❌ Source directory doesn't exist: ${srcPath}`);
  process.exit(1);
}

// Debounce function to prevent multiple builds
let buildTimeout = null;
function debouncedBuild() {
  if (buildTimeout) {
    clearTimeout(buildTimeout);
  }
  buildTimeout = setTimeout(async () => {
    await buildAndCopyToHacksaw(hacksawProjRoot, gameName, env);
  }, 1000); // Wait 1 second after last change
}

// Set up file watcher
const watcher = chokidar.watch(srcPath, {
  persistent: true,
  ignoreInitial: false,
  ignored: [
    '**/node_modules/**',
    '**/.git/**',
    '**/dist/**',
    '**/build/**',
    '**/*.map',
    '**/*.log',
  ],
  awaitWriteFinish: {
    stabilityThreshold: 500,
    pollInterval: 100,
  },
});

console.log('👀 Source file watcher initialized. Press Ctrl+C to stop.');

// Handle file events
watcher
  .on('add', (filePath) => {
    console.log(`➕ Source file added: ${path.relative(srcPath, filePath)}`);
    debouncedBuild();
  })
  .on('change', (filePath) => {
    console.log(`🔄 Source file changed: ${path.relative(srcPath, filePath)}`);
    debouncedBuild();
  })
  .on('unlink', (filePath) => {
    console.log(`🗑️  Source file removed: ${path.relative(srcPath, filePath)}`);
    debouncedBuild();
  })
  .on('addDir', (dirPath) => {
    console.log(
      `📁 Source directory added: ${path.relative(srcPath, dirPath)}`
    );
    debouncedBuild();
  })
  .on('unlinkDir', (dirPath) => {
    console.log(
      `🗑️  Source directory removed: ${path.relative(srcPath, dirPath)}`
    );
    debouncedBuild();
  })
  .on('error', (error) => {
    console.error('❌ Watcher error:', error);
  })
  .on('ready', () => {
    console.log('✅ Initial scan complete. Watching for source changes...');
    // Do initial build
    buildAndCopyToHacksaw(hacksawProjRoot, gameName, env);
  });

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down watcher...');
  watcher.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n🛑 Shutting down watcher...');
  watcher.close();
  process.exit(0);
});
