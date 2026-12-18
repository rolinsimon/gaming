import { spawn } from 'node:child_process';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const toolsDir = path.dirname(fileURLToPath(import.meta.url));
const binary = process.platform === 'win32' ? 'game-deploy.exe' : 'game-deploy';
const args = process.argv.slice(2);

function consumeFlag(argv, name) {
  let value;
  const rest = [];

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg !== `--${name}` && !arg.startsWith(`--${name}=`)) {
      rest.push(arg);
      continue;
    }

    value = arg === `--${name}` ? argv[++i] : arg.slice(name.length + 3);
    if (!value) {
      console.error(`Missing value for --${name}`);
      process.exit(1);
    }
  }

  return { value, rest };
}

function subcommandName(argv) {
  return argv.find((arg) => !arg.startsWith('-')) ?? '';
}

const { value: packageJson, rest: withoutPackageJson } = consumeFlag(args, 'packageJson');
const projectRoot = packageJson
  ? path.dirname(path.resolve(packageJson))
  : process.cwd();
const { value: uploadPath = 'dist', rest: commandArgs } = consumeFlag(withoutPackageJson, 'path');
const subcommand = subcommandName(commandArgs);

const command =
  subcommand === ''
    ? ['upload', '--path', uploadPath, '--publish', '--activate', '--yes']
    : subcommand === 'upload'
      ? ['upload', '--path', uploadPath, ...commandArgs.filter((arg) => arg !== 'upload')]
      : commandArgs;

const { name } = JSON.parse(readFileSync(path.join(projectRoot, 'package.json'), 'utf8'));
const gameUrl =
  typeof name === 'string' && name.length > 0 ? `https://games.aloha-gaming.com/${name}/` : '';

const child = spawn(path.join(toolsDir, binary), command, {
  cwd: projectRoot,
  stdio: ['inherit', 'pipe', 'inherit'],
});

let pending = '';

child.stdout.on('data', (chunk) => {
  pending += chunk.toString();
  const lines = pending.split('\n');
  pending = lines.pop() ?? '';
  for (const line of lines) {
    if (gameUrl && line.trim() === gameUrl) {
      continue;
    }
    process.stdout.write(`${line}\n`);
  }
});

child.on('error', (error) => {
  console.error(error.message);
  process.exit(1);
});

child.on('close', (status) => {
  if (pending && !(gameUrl && pending.trim() === gameUrl)) {
    process.stdout.write(pending.endsWith('\n') ? pending : `${pending}\n`);
  }

  if ((status ?? 1) !== 0) {
    process.exit(status ?? 1);
  }

  if (gameUrl) {
    const message = `Game available at: ${gameUrl}`;
    const styled =
      process.stdout.isTTY && !process.env.NO_COLOR ? `\x1b[1;32m${message}\x1b[0m` : message;
    console.log(styled);
  }

  process.exit(0);
});
