/// <reference types="bun" />

import {
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  readlinkSync,
} from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';

type StaticServer = ReturnType<typeof Bun.serve>;

const devPorts = [9000, 9001];
const hacksawServePort = 9000;
let staticServer: StaticServer | undefined;
let cleanupStarted = false;

const startedAt = Date.now();

function log(...args: unknown[]): void {
  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(3);
  console.log(`[root-dev pid=${process.pid} +${elapsed}s]`, ...args);
}

function warn(...args: unknown[]): void {
  const elapsed = ((Date.now() - startedAt) / 1000).toFixed(3);
  console.warn(`[root-dev pid=${process.pid} +${elapsed}s]`, ...args);
}

function getServeRoot(): string {
  const envPath = resolve(process.cwd(), '.env');

  log(`Checking environment file: ${envPath}`);

  if (existsSync(envPath)) {
    const contents = readFileSync(envPath, 'utf-8');
    const match = contents.match(/^BUILDPATH=(.*)$/m);

    if (match?.[1]) {
      const buildPath = match[1].trim();
      log(`BUILDPATH read from .env: ${buildPath}`);
      return buildPath;
    }

    log('.env exists, but contains no BUILDPATH');
  } else {
    log('.env does not exist');
  }

  const fallback = process.env.BUILDPATH ?? 'web/html/';
  log(`Using fallback BUILDPATH: ${fallback}`);

  return fallback;
}

function isPathInside(childPath: string, parentPath: string): boolean {
  const relativePath = relative(parentPath, childPath);

  return (
    relativePath === '' ||
    (!relativePath.startsWith(`..${sep}`) &&
      relativePath !== '..' &&
      !relativePath.startsWith('..'))
  );
}

function getListeningSocketInodes(port: number): Set<string> {
  const inodes = new Set<string>();
  const portHex = port.toString(16).toUpperCase().padStart(4, '0');

  for (const tcpTable of ['/proc/net/tcp', '/proc/net/tcp6']) {
    if (!existsSync(tcpTable)) {
      log(`${tcpTable} does not exist`);
      continue;
    }

    let contents: string;

    try {
      contents = readFileSync(tcpTable, 'utf-8');
    } catch (error) {
      warn(`Unable to read ${tcpTable}`, error);
      continue;
    }

    const lines = contents.trim().split('\n').slice(1);

    for (const line of lines) {
      const parts = line.trim().split(/\s+/);

      const localAddress = parts[1];
      const state = parts[3];
      const inode = parts[9];

      const localPort = localAddress
        ?.split(':')
        .at(-1)
        ?.toUpperCase();

      if (localPort === portHex) {
        log(
          `Found socket entry for port ${port}: ` +
            `state=${state}, inode=${inode}, local=${localAddress}`
        );
      }

      if (localPort === portHex && state === '0A' && inode) {
        inodes.add(inode);
      }
    }
  }

  log(
    `Listening inode(s) for port ${port}: ${
      inodes.size ? [...inodes].join(', ') : 'none'
    }`
  );

  return inodes;
}

function getCommandLine(pid: number): string {
  try {
    return readFileSync(`/proc/${pid}/cmdline`)
      .toString()
      .replaceAll('\0', ' ')
      .trim();
  } catch {
    return '<unable to read cmdline>';
  }
}

function getPidsForSocketInodes(inodes: Set<string>): number[] {
  if (inodes.size === 0 || !existsSync('/proc')) {
    return [];
  }

  const pids = new Set<number>();

  log(`Scanning /proc for socket inode(s): ${[...inodes].join(', ')}`);

  const scanStart = Date.now();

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
            log(
              `Socket inode ${inode} owned by PID ${pid}: ${getCommandLine(pid)}`
            );

            pids.add(pid);
          }
        } catch {
          // FD disappeared while scanning.
        }
      }
    } catch (error) {
      // Normally permissions/process race. Log only useful cases.
      const message =
        error instanceof Error ? error.message : String(error);

      if (!message.includes('ENOENT')) {
        log(`Could not scan ${fdRoot}: ${message}`);
      }
    }
  }

  log(`/proc scan completed in ${Date.now() - scanStart}ms`);

  return [...pids].filter((pid) => pid !== process.pid);
}

async function stopProcessesOnPort(port: number): Promise<void> {
  log(`Checking port ${port}`);

  const inodes = getListeningSocketInodes(port);
  const pids = getPidsForSocketInodes(inodes);

  if (pids.length === 0) {
    log(`Nothing needs stopping on port ${port}`);
    return;
  }

  log(
    `Stopping existing process(es) on port ${port}: ${pids.join(', ')}`
  );

  for (const pid of pids) {
    try {
      log(`Sending SIGTERM to PID ${pid}: ${getCommandLine(pid)}`);
      process.kill(pid, 'SIGTERM');
    } catch (error) {
      warn(`Failed sending SIGTERM to PID ${pid}`, error);
    }
  }

  for (let attempt = 0; attempt < 20; attempt += 1) {
    await Bun.sleep(100);

    const remainingPids = getPidsForSocketInodes(
      getListeningSocketInodes(port)
    );

    if (remainingPids.length === 0) {
      log(`Port ${port} became free after ${attempt + 1} checks`);
      return;
    }

    log(
      `Port ${port} still occupied after attempt ${attempt + 1}: ` +
        remainingPids.join(', ')
    );
  }

  const remainingPids = getPidsForSocketInodes(
    getListeningSocketInodes(port)
  );

  for (const pid of remainingPids) {
    try {
      warn(`Sending SIGKILL to PID ${pid}: ${getCommandLine(pid)}`);
      process.kill(pid, 'SIGKILL');
    } catch (error) {
      warn(`Failed sending SIGKILL to PID ${pid}`, error);
    }
  }
}

function startStaticServer(serveRoot: string): StaticServer {
  log('Entering startStaticServer()');

  const root = resolve(process.cwd(), serveRoot);

  log(`Resolved serve root: ${root}`);
  log(`Creating serve root if required`);

  mkdirSync(root, { recursive: true });

  log(
    `Calling Bun.serve(hostname=0.0.0.0, port=${hacksawServePort})`
  );

  let server: StaticServer;

  try {
    server = Bun.serve({
      hostname: '0.0.0.0',
      port: hacksawServePort,

      async fetch(request) {
        const url = new URL(request.url);

        log(`HTTP ${request.method} ${url.pathname}`);

        let pathname = decodeURIComponent(url.pathname);

        if (pathname.endsWith('/')) {
          pathname = `${pathname}index.html`;
        }

        if (pathname === '') {
          pathname = '/index.html';
        }

        const filePath = resolve(root, `.${pathname}`);

        if (!isPathInside(filePath, root)) {
          return new Response('Forbidden', { status: 403 });
        }

        const file = Bun.file(filePath);

        if (await file.exists()) {
          return new Response(file);
        }

        const indexPath = join(filePath, 'index.html');

        if (isPathInside(indexPath, root)) {
          const indexFile = Bun.file(indexPath);

          if (await indexFile.exists()) {
            return new Response(indexFile);
          }
        }

        return new Response('Not found', { status: 404 });
      },
    });
  } catch (error) {
    warn('Bun.serve FAILED', error);
    throw error;
  }

  log(
    `Bun.serve returned successfully: hostname=${server.hostname}, port=${server.port}`
  );

  return server;
}

async function cleanup(exitCode: number): Promise<void> {
  if (cleanupStarted) {
    log(`cleanup(${exitCode}) ignored because cleanup already started`);
    return;
  }

  cleanupStarted = true;

  log(`Cleanup starting with exit code ${exitCode}`);

  if (staticServer) {
    log('Stopping static server');
    staticServer.stop();
  } else {
    log('No static server exists during cleanup');
  }

  for (const port of devPorts) {
    await stopProcessesOnPort(port);
  }

  log(`Exiting with ${exitCode}`);
  process.exit(exitCode);
}

/*
 * Startup diagnostics
 */

log('========================================');
log('root-dev.ts STARTING');
log(`cwd=${process.cwd()}`);
log(`platform=${process.platform}`);
log(`arch=${process.arch}`);
log(`Bun.version=${Bun.version}`);
log(`uid=${process.getuid?.() ?? 'unknown'}`);
log(`gid=${process.getgid?.() ?? 'unknown'}`);
log(`BUILDPATH env=${process.env.BUILDPATH ?? '<unset>'}`);
log('========================================');

process.on('SIGINT', () => {
  log('Received SIGINT');
  void cleanup(0);
});

process.on('SIGTERM', () => {
  log('Received SIGTERM');
  void cleanup(0);
});

process.on('SIGHUP', () => {
  log('Received SIGHUP');
});

process.on('beforeExit', (code) => {
  log(`beforeExit event: ${code}`);
});

process.on('exit', (code) => {
  log(`exit event: ${code}`);
});

process.on('uncaughtException', (error) => {
  warn('UNCAUGHT EXCEPTION', error);
});

process.on('unhandledRejection', (reason) => {
  warn('UNHANDLED REJECTION', reason);
});

/*
 * Clear ports.
 */

for (const port of devPorts) {
  log(`Beginning cleanup check for port ${port}`);
  await stopProcessesOnPort(port);
  log(`Finished cleanup check for port ${port}`);
}

/*
 * Start server.
 */

log('Port cleanup complete');

const serveRoot = getServeRoot();

log(`Starting static server with serveRoot=${serveRoot}`);

staticServer = startStaticServer(serveRoot);

log(
  `[dev] Serving ${serveRoot} on http://localhost:${hacksawServePort}`
);

/*
 * Confirm that the kernel actually sees the listener.
 */

log('Checking /proc immediately after Bun.serve()');

getListeningSocketInodes(hacksawServePort);

/*
 * Perform an internal HTTP sanity check.
 */

await Bun.sleep(100);

try {
  log('Performing internal HTTP self-test');

  const response = await fetch(
    `http://127.0.0.1:${hacksawServePort}/`
  );

  log(
    `Internal self-test SUCCESS: HTTP ${response.status} ${response.statusText}`
  );
} catch (error) {
  warn('Internal self-test FAILED', error);
}

log('Startup completed. Waiting indefinitely.');

await new Promise(() => {
  // Keep Bun alive while the wrapped dev task runs.
});