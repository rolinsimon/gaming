# Hacksaw Development Workflow

This document describes how to develop the Tikitopia slot game for the Hacksaw platform.

## Prerequisites

1. Set the `HACKSAW_PROJECT_ROOT` environment variable to point to your Hacksaw project root:

   ```bash
   export HACKSAW_PROJECT_ROOT=/path/to/your/hacksaw/project/root
   ```

   **Important**: This environment variable must be set before running any of the Hacksaw scripts. You can add it to your shell profile (`.bashrc`, `.zshrc`, etc.) to make it permanent.

2. Ensure the Hacksaw project is running its own development server and watcher:
   - Press F1 - Dev Containers - Open Folder in Container
   - Once inside the container image cli, make sure to append AWS credentials to `~/.bashrc`
   - `bun i && bun run dev`

## Available Scripts

### Build Scripts (One-time builds)

- `npm run build-hacksaw` - Build for development environment
- `npm run build-hacksaw-staging` - Build for staging environment
- `npm run build-hacksaw-prod` - Build for production environment

### Watcher Scripts (Continuous watching)

- `npm run watch-hacksaw` - Watch for changes and copy to Hacksaw project (dev environment)
- `npm run watch-hacksaw-staging` - Watch for changes and copy to Hacksaw project (staging environment)
- `npm run watch-hacksaw-prod` - Watch for changes and copy to Hacksaw project (production environment)

## Development Workflow

1. Start the Hacksaw project's development server `bun run dev`
2. In this project, run: `npm run watch-hacksaw`
3. Make changes to your code
4. Files will automatically be copied to the Hacksaw project when the watcher rebuilds

## How It Works

The watcher monitors the `src/` directory for any changes to source files. When changes are detected:

1. **Triggers a build** - Runs the appropriate webpack build command for the environment
2. **Waits for completion** - Ensures all files are written to the build directory
3. **Copies files** - Automatically copies all built files to the Hacksaw project

## What Gets Copied

After each successful build, the watcher automatically copies:

- **JS Files** → `extrafiles/js/` in Hacksaw project
- **Assets** → `assetsrc/` in Hacksaw project (including all subdirectories)

## File Structure in Hacksaw Project

```
slot_tikitopiamoneybelt/       # hacksaw project root
├── extrafiles/
│   ├── js/           # Copied JS files
│   └── stylesheets/  # Copied CSS files
└── assetsrc/         # Copied assets
    ├── atlas/
    ├── audio/
    ├── font/
    ├── cgi/
    ├── i18n/
    └── static/
```

## Troubleshooting

### Watcher not starting

- Ensure `HACKSAW_PROJECT_ROOT` environment variable is set
- Check that the Hacksaw project path exists and is writable

### Files not being copied

- Verify the build directory exists (`build/tikitopia/`)
- Check file permissions on the Hacksaw project directory
- Look for error messages in the watcher output

### Performance issues

- The watcher includes a 1-second debounce delay to avoid multiple builds when many files change at once
- Build times vary depending on the size of your project (typically 2-10 seconds)
- Large asset directories may take time to copy initially

## Stopping the Watcher

Press `Ctrl+C` to gracefully stop the watcher. It will clean up file handles and exit properly.
