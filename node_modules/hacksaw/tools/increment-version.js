#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

// Helper function to increment version
const incrementVersion = (version, part) => {
  const parts = version.split('.').map(Number);
  if (parts.length !== 3) {
    throw new Error('Invalid version format in package.json');
  }

  switch (part) {
    case 'major':
      parts[0] += 1;
      parts[1] = 0;
      parts[2] = 0;
      break;
    case 'minor':
      parts[1] += 1;
      parts[2] = 0;
      break;
    case 'fix':
    case 'patch': // Allow alias for patch
      parts[2] += 1;
      break;
    default:
      throw new Error(
        "Invalid part to increment. Use 'major', 'minor', or 'fix'."
      );
  }

  return parts.join('.');
};

// Main script
const main = () => {
  const args = process.argv.slice(2);
  if (args.length < 1 || args.length > 2) {
    console.error(
      'Usage: increment-version <major|minor|fix> [path-to-package.json]'
    );
    process.exit(1);
  }

  const partToIncrement = args[0];
  const packagePath = args[1]
    ? path.resolve(process.cwd(), args[1])
    : path.resolve(process.cwd(), 'package.json');

  try {
    const packageJson = JSON.parse(fs.readFileSync(packagePath, 'utf8'));

    if (!packageJson.version) {
      throw new Error('No version field found in package.json');
    }

    const newVersion = incrementVersion(packageJson.version, partToIncrement);
    packageJson.version = newVersion;

    fs.writeFileSync(
      packagePath,
      JSON.stringify(packageJson, null, 2) + '\n',
      'utf8'
    );
    console.log(`Version updated to ${newVersion}`);
  } catch (error) {
    console.error('Error:', error.message);
    process.exit(1);
  }
};

main();
