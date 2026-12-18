/// <reference types="bun" />

import {
  cpSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { dirname, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

type Snapshot = Map<string, string>;
type ChildProcess = ReturnType<typeof Bun.spawn>;

declare global {
  interface Window {
    __PROVIDER__?: string;
  }
}

const scriptDir = dirname(fileURLToPath(import.meta.url));
const hacksawModuleRoot = resolve(scriptDir, '..');
const alohaRoot = resolve(hacksawModuleRoot, '..');
const projectRoot = resolve(alohaRoot, '..');
const gameRoot = resolve(alohaRoot, 'game');
const assetsSrcRoot = resolve(alohaRoot, 'assets', 'src');
const assetsDistRoot = resolve(alohaRoot, 'assets', 'dist');
const defaultServeRoot = 'web/html';
const devServerOrigin = 'http://localhost:8556';
const viteDevPort = 8556;
const hacksawDevPort = 9000;
const hacksawReloadPort = 9001;
const rgsDevApiUrl = 'https://rgs-hacksaw-fun-dev.hacksawgaming.com/api';
const assetDirs = ['atlas', 'css', 'font', 'static', 'audio', 'cgi', 'i18n', 'spine', 'video'];

type ManagedDevFile = {
  path: string;
  existed: boolean;
  content?: string;
};

function parsePathArg(
  args: string[],
  name: string,
  defaultValue: string,
): string {
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    const flag = `--${name}`;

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

    if (arg === '--help' || arg === '-h') {
      printHelp();
      process.exit(0);
    }
  }

  return defaultValue;
}

function printHelp(): void {
  console.log(`Usage: bun scripts/hot-reload.ts [--serveRoot <directory>]

Runs Vite's dev server for HMR, writes loader files into web/html, syncs built assets, and starts the Hacksaw dev server.

Options:
  --serveRoot <directory>    Serve directory, resolved from the project root.
                             Defaults to ${defaultServeRoot}
  --out <directory>          Backwards-compatible alias for --serveRoot.
`);
}

function getFirstGameId(): string {
  const packageJsonPath = resolve(projectRoot, 'package.json');
  const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8')) as {
    config?: {
      gameid?: string | number;
    };
  };
  const gameId = String(packageJson.config?.gameid ?? '')
    .split(',')
    .map((value) => value.trim())
    .find(Boolean);

  if (!gameId) {
    throw new Error(`[hot-reload] Missing config.gameid in ${packageJsonPath}`);
  }

  return gameId;
}

function getGameUrl(): string {
  const gameId = encodeURIComponent(getFirstGameId());

  return `http://localhost:${hacksawDevPort}/?gameid=${gameId}&token=demo&env=${rgsDevApiUrl}`;
}

function isInsidePath(path: string, parent: string): boolean {
  const relativePath = relative(parent, path);

  return (
    relativePath === '' ||
    (!relativePath.startsWith('..') && relativePath !== '..')
  );
}

function scanDirectory(
  root: string,
  shouldSkipPath: (path: string) => boolean = () => false,
): Snapshot {
  const snapshot: Snapshot = new Map();

  if (!existsSync(root)) {
    return snapshot;
  }

  function walk(currentPath: string): void {
    if (shouldSkipPath(currentPath)) {
      return;
    }

    const entries = readdirSync(currentPath, { withFileTypes: true });

    for (const entry of entries) {
      const entryPath = resolve(currentPath, entry.name);
      const relativePath = relative(root, entryPath);

      if (shouldSkipPath(entryPath)) {
        continue;
      }

      if (entry.isDirectory()) {
        walk(entryPath);
        continue;
      }

      if (entry.isFile()) {
        const stat = statSync(entryPath);
        snapshot.set(relativePath, `${stat.mtimeMs}:${stat.size}`);
      }
    }
  }

  walk(root);

  return snapshot;
}

function diffSnapshots(previous: Snapshot, next: Snapshot): string[] {
  const changed: string[] = [];

  for (const [filePath, signature] of next.entries()) {
    if (previous.get(filePath) !== signature) {
      changed.push(filePath);
    }
  }

  for (const filePath of previous.keys()) {
    if (!next.has(filePath)) {
      changed.push(filePath);
    }
  }

  return changed;
}

function pipeProcessOutput(
  stream: ReadableStream<Uint8Array> | number | null | undefined,
  label: string,
): void {
  if (!stream || typeof stream === 'number') {
    return;
  }

  void (async () => {
    const decoder = new TextDecoder();
    let buffer = '';

    for await (const chunk of stream) {
      buffer += decoder.decode(chunk);
      const lines = buffer.split(/\r?\n/);
      buffer = lines.pop() ?? '';

      for (const line of lines) {
        if (line.length) {
          process.stdout.write(`[${label}] ${line}\n`);
        }
      }
    }

    if (buffer.length) {
      process.stdout.write(`[${label}] ${buffer}\n`);
    }
  })();
}

const args = process.argv.slice(2);
const serveRootArg = parsePathArg(
  args,
  'serveRoot',
  parsePathArg(args, 'out', defaultServeRoot),
);
const serveRoot = resolve(projectRoot, serveRootArg);
const serveAssetsRoot = resolve(serveRoot, 'assets');
const serveRootIsInAloha = isInsidePath(serveRoot, alohaRoot);
const managedDevFilePaths = [
  resolve(serveRoot, 'main.js'),
  resolve(serveRoot, 'extrafiles', 'js', 'main.js'),
  resolve(serveRoot, 'style.css'),
  resolve(serveRoot, 'extrafiles', 'stylesheets', 'style.css'),
];
let managedDevFiles: ManagedDevFile[] = [];

function shouldSkipWorkspacePath(path: string): boolean {
  const relativePath = relative(alohaRoot, path);
  const segments = relativePath.split(/[/\\]+/);

  if (isInsidePath(path, assetsDistRoot)) {
    return false;
  }

  if (
    segments.includes('node_modules') ||
    segments.includes('.git') ||
    segments.includes('dist') ||
    segments.includes('build')
  ) {
    return true;
  }

  if (serveRootIsInAloha && isInsidePath(path, serveRoot)) {
    return true;
  }

  return false;
}

function writeDevLoaderFiles(): void {
  managedDevFiles = managedDevFilePaths.map((filePath) => ({
    path: filePath,
    existed: existsSync(filePath),
    content: existsSync(filePath) ? readFileSync(filePath, 'utf-8') : undefined,
  }));

  const loader = `(() => {
  const marker = '__ALOHA_VITE_HOT_LOADER__';
  if (window[marker]) {
    return;
  }

  window[marker] = true;
  window.__PROVIDER__ = 'hacksaw';
  const origin = ${JSON.stringify(devServerOrigin)};
  const modules = ['/@vite/client', '/src/game.ts'];

  for (const path of modules) {
    const script = document.createElement('script');
    script.type = 'module';
    script.src = origin + path;
    document.head.appendChild(script);
  }
})();
`;

  const entryFiles = managedDevFilePaths.slice(0, 2);
  const styleFiles = managedDevFilePaths.slice(2);

  for (const filePath of entryFiles) {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, loader, 'utf-8');
  }

  for (const filePath of styleFiles) {
    mkdirSync(dirname(filePath), { recursive: true });
    writeFileSync(filePath, '', 'utf-8');
  }

  console.log(
    `[hot-reload] Wrote dev loader files into ${serveRoot} and ${resolve(
      serveRoot,
      'extrafiles',
      'js',
    )}`,
  );
}

function restoreDevLoaderFiles(): void {
  if (managedDevFiles.length === 0) {
    return;
  }

  for (const file of managedDevFiles) {
    if (file.existed) {
      mkdirSync(dirname(file.path), { recursive: true });
      writeFileSync(file.path, file.content ?? '', 'utf-8');
    } else {
      rmSync(file.path, { force: true });
    }
  }

  managedDevFiles = [];
  console.log('[hot-reload] Restored previous dev loader files.');
}

function runAssetBuild(): void {
  const result = Bun.spawnSync(['bun', 'run', 'aloha:build:assets'], {
    cwd: projectRoot,
    env: process.env,
    stdout: 'inherit',
    stderr: 'inherit',
  });

  if (result.exitCode !== 0) {
    throw new Error(
      `[hot-reload] Asset build failed with exit code ${result.exitCode}`,
    );
  }
}

function ensureIntegrationStub(): void {
  const stubPath = resolve(serveRoot, 'integrations', 'integration.js');

  if (existsSync(stubPath)) {
    return;
  }

  mkdirSync(dirname(stubPath), { recursive: true });
  writeFileSync(stubPath, '// Local development integration stub.\n', 'utf-8');
}

function copyDirectory(src: string, dest: string): void {
  if (!existsSync(src)) {
    return;
  }

  rmSync(dest, { recursive: true, force: true });
  mkdirSync(dirname(dest), { recursive: true });
  cpSync(src, dest, { recursive: true, force: true });
}

function getListeningSocketInodes(port: number): Set<string> {
  const inodes = new Set<string>();
  const portHex = port.toString(16).toUpperCase().padStart(4, '0');

  for (const tcpTable of ['/proc/net/tcp', '/proc/net/tcp6']) {
    if (!existsSync(tcpTable)) {
      continue;
    }

    const lines = readFileSync(tcpTable, 'utf-8').trim().split('\n').slice(1);

    for (const line of lines) {
      const parts = line.trim().split(/\s+/);
      const localAddress = parts[1];
      const state = parts[3];
      const inode = parts[9];
      const localPort = localAddress?.split(':').at(-1)?.toUpperCase();

      if (localPort === portHex && state === '0A' && inode) {
        inodes.add(inode);
      }
    }
  }

  return inodes;
}

function getPidsForSocketInodes(inodes: Set<string>): number[] {
  if (inodes.size === 0 || !existsSync('/proc')) {
    return [];
  }

  const pids = new Set<number>();

  for (const entry of readdirSync('/proc', { withFileTypes: true })) {
    if (!entry.isDirectory() || !/^\d+$/.test(entry.name)) {
      continue;
    }

    const pid = Number(entry.name);
    const fdRoot = resolve('/proc', entry.name, 'fd');

    if (!existsSync(fdRoot)) {
      continue;
    }

    try {
      for (const fd of readdirSync(fdRoot)) {
        try {
          const target = readlinkSync(resolve(fdRoot, fd));
          const inode = target.match(/^socket:\[(\d+)\]$/)?.[1];

          if (inode && inodes.has(inode)) {
            pids.add(pid);
          }
        } catch {
          // File descriptors can disappear while scanning /proc.
        }
      }
    } catch {
      // Processes can exit or become inaccessible while scanning /proc.
    }
  }

  return [...pids].filter((pid) => pid !== process.pid);
}

async function stopProcessesOnPort(port: number): Promise<void> {
  const pids = getPidsForSocketInodes(getListeningSocketInodes(port));

  if (pids.length === 0) {
    return;
  }

  console.log(
    `[hot-reload] Stopping existing process(es) on port ${port}: ${pids.join(', ')}`,
  );

  for (const pid of pids) {
    try {
      process.kill(pid, 'SIGTERM');
    } catch {
      // Process may already have exited.
    }
  }

  for (let attempt = 0; attempt < 20; attempt += 1) {
    await Bun.sleep(100);

    const remainingPids = getPidsForSocketInodes(
      getListeningSocketInodes(port),
    );

    if (remainingPids.length === 0) {
      return;
    }
  }

  const remainingPids = getPidsForSocketInodes(getListeningSocketInodes(port));

  for (const pid of remainingPids) {
    try {
      process.kill(pid, 'SIGKILL');
    } catch {
      // Process may already have exited.
    }
  }
}

function syncAssets(): void {
  mkdirSync(serveAssetsRoot, { recursive: true });

  for (const dir of assetDirs) {
    const source = resolve(assetsDistRoot, dir);

    if (existsSync(source)) {
      copyDirectory(source, resolve(serveAssetsRoot, dir));
    }
  }

  console.log(`[hot-reload] Synced built assets to ${serveAssetsRoot}`);
}

function isAssetChange(relativePath: string): boolean {
  const parts = relativePath.split(/[/\\]+/);

  return parts[0] === 'assets' && parts[1] === 'src';
}

function isBuiltAssetChange(relativePath: string): boolean {
  const parts = relativePath.split(/[/\\]+/);

  return parts[0] === 'assets' && parts[1] === 'dist';
}

function isConfigChange(relativePath: string): boolean {
  const fileName = relativePath.split(/[/\\]+/).at(-1) || '';

  return (
    fileName === 'package.json' ||
    fileName.startsWith('vite.config') ||
    fileName.startsWith('tsconfig') ||
    fileName.startsWith('postcss.config') ||
    fileName.startsWith('tailwind.config')
  );
}

let viteProcess: ChildProcess | undefined;
let rootDevProcess: ChildProcess | undefined;
let stopping = false;
let cleanupStarted = false;
let assetSyncTimeout: ReturnType<typeof setTimeout> | undefined;
let restartTimeout: ReturnType<typeof setTimeout> | undefined;
let workspacePollInterval: ReturnType<typeof setInterval> | undefined;
const intentionallyStoppedProcesses = new WeakSet<ChildProcess>();

function stopDevServers(exitCode: number): void {
  if (cleanupStarted) {
    return;
  }

  cleanupStarted = true;
  stopping = true;

  if (workspacePollInterval) {
    clearInterval(workspacePollInterval);
  }

  if (assetSyncTimeout) {
    clearTimeout(assetSyncTimeout);
  }

  if (restartTimeout) {
    clearTimeout(restartTimeout);
  }

  if (viteProcess) {
    intentionallyStoppedProcesses.add(viteProcess);
    viteProcess.kill();
  }

  if (rootDevProcess) {
    intentionallyStoppedProcesses.add(rootDevProcess);
    rootDevProcess.kill();
  }

  void (async () => {
    await stopProcessesOnPort(viteDevPort);
    await stopProcessesOnPort(hacksawReloadPort);
    await stopProcessesOnPort(hacksawDevPort);
    restoreDevLoaderFiles();
    process.exit(exitCode);
  })().catch((error) => {
    console.error(error);
    restoreDevLoaderFiles();
    process.exit(1);
  });
}

function stopAfterChildFailure(name: string, exitCode: number | null): void {
  if (stopping) {
    return;
  }

  const normalizedExitCode = exitCode && exitCode !== 0 ? exitCode : 1;
  console.error(
    `[hot-reload] ${name} exited with code ${exitCode}; stopping hot reload.`,
  );
  stopDevServers(normalizedExitCode);
}

function startViteDevServer(): void {
  console.log('------------------------------', process.env.KMS);
  const childProcess = Bun.spawn(
    [
      'bun',
      'vite',
      '--host',
      '0.0.0.0',
      '--port',
      '8556',
      '--mode',
      'development',
    ],
    {
      cwd: gameRoot,
      env: {
        ...process.env,
        NODE_ENV: 'development',
        PROVIDER: 'hacksaw',
        KMS: process.env.KMS ?? '0',
      },
      stdout: 'pipe',
      stderr: 'pipe',
    },
  );
  viteProcess = childProcess;

  pipeProcessOutput(childProcess.stdout, 'vite');
  pipeProcessOutput(childProcess.stderr, 'vite');

  void childProcess.exited.then((exitCode) => {
    if (
      !stopping &&
      !intentionallyStoppedProcesses.has(childProcess) &&
      exitCode !== 0
    ) {
      stopAfterChildFailure('Vite dev server', exitCode);
    }
  });
}

function startRootDevServer(): void {
  const childProcess = Bun.spawn(['bun', 'run', 'dev'], {
    cwd: projectRoot,
    env: process.env,
    stdout: 'pipe',
    stderr: 'pipe',
  });
  rootDevProcess = childProcess;

  pipeProcessOutput(childProcess.stdout, 'hacksaw-dev');
  pipeProcessOutput(childProcess.stderr, 'hacksaw-dev');

  void childProcess.exited.then((exitCode) => {
    if (
      !stopping &&
      !intentionallyStoppedProcesses.has(childProcess) &&
      exitCode !== 0
    ) {
      stopAfterChildFailure('Hacksaw dev server', exitCode);
    }
  });
}

function scheduleAssetSync(): void {
  if (assetSyncTimeout) {
    clearTimeout(assetSyncTimeout);
  }

  assetSyncTimeout = setTimeout(() => {
    runAssetBuild();
    syncAssets();
  }, 100);
}

function scheduleViteRestart(): void {
  if (restartTimeout) {
    clearTimeout(restartTimeout);
  }

  restartTimeout = setTimeout(() => {
    console.log(
      '[hot-reload] Config change detected; restarting Vite dev server.',
    );
    if (viteProcess) {
      intentionallyStoppedProcesses.add(viteProcess);
      viteProcess.kill();
    }
    startViteDevServer();
  }, 300);
}

mkdirSync(serveRoot, { recursive: true });
runAssetBuild();
writeDevLoaderFiles();
ensureIntegrationStub();
syncAssets();

console.log('[hot-reload] Starting Aloha hot reload');
console.log(`[hot-reload] Game root: ${gameRoot}`);
console.log(`[hot-reload] Workspace watch root: ${alohaRoot}`);
console.log(`[hot-reload] Serve root: ${serveRoot}`);
console.log(`[hot-reload] Asset source root: ${assetsSrcRoot}`);
console.log(`[hot-reload] Asset dist root: ${assetsDistRoot}`);
console.log(`[hot-reload] Dev server: ${devServerOrigin}`);
console.log('[hot-reload] KMS mocks enabled (KMS=1)');

await stopProcessesOnPort(viteDevPort);
await stopProcessesOnPort(hacksawReloadPort);
await stopProcessesOnPort(hacksawDevPort);
startViteDevServer();
startRootDevServer();

console.log(`[hot-reload] Running game: ${getGameUrl()}`);

let previousWorkspaceSnapshot = scanDirectory(
  alohaRoot,
  shouldSkipWorkspacePath,
);

workspacePollInterval = setInterval(() => {
  const nextSnapshot = scanDirectory(alohaRoot, shouldSkipWorkspacePath);
  const changedFiles = diffSnapshots(previousWorkspaceSnapshot, nextSnapshot);

  if (changedFiles.length === 0) {
    return;
  }

  previousWorkspaceSnapshot = nextSnapshot;

  if (changedFiles.some(isAssetChange)) {
    scheduleAssetSync();
  }

  if (changedFiles.some(isBuiltAssetChange)) {
    syncAssets();
  }

  if (changedFiles.some(isConfigChange)) {
    scheduleViteRestart();
    return;
  }

  console.log(
    `[hot-reload] ${changedFiles.length} aloha file change(s); Vite HMR will handle source updates.`,
  );
}, 500);

function shutdown(signal: NodeJS.Signals): void {
  console.log(`[hot-reload] Received ${signal}; stopping dev servers.`);
  stopDevServers(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);

await new Promise(() => {
  // Keep the Bun process alive while the dev servers and polling loop run.
});
