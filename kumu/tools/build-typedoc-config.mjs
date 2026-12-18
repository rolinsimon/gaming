import { globSync } from 'glob';
import fs from 'fs';
import path from 'path';

// Get directory from command-line arguments
const targetDir = process.argv[2];

if (!targetDir) {
  console.error('❌ Please provide a directory path.');
  process.exit(1);
}

// Resolve absolute path
const absTargetDir = path.resolve(targetDir);

const ignore = [
  '**/node_modules/**',
  '**/dist/**',
  '**/*.test.ts',
  '**/*.spec.ts',
];

// Find all TypeScript files in the directory (excluding test files)
const files = globSync(`${absTargetDir}/**/*.ts`, {
  ignore,
});

// Create the TypeDoc config
const config = {
  entryPoints: files,
  out: 'public',
  tsconfig: 'tsconfig.json',
  exclude: ignore,
  excludeExternals: true,
};

// Write the config to `typedoc.json`
fs.writeFileSync('typedoc.json', JSON.stringify(config, null, 2));

console.log(`✅ Generated typedoc.json with ${files.length} entry points.`);
