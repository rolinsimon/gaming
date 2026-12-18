# Tiki Chomp

This folder is the Aloha game client: the 3D scene, the reels, and the Hacksaw adapter. Run every command below from the **game repo root** (the parent of `aloha/`). The scripts live in the root `package.json`.

## Open the Aloha container

A fresh clone opens Hacksaw's dev image. Aloha work uses an image layered on top of that one. It adds the AWS CLI (for CodeArtifact) and FFmpeg (for audio sprites).

1. Copy the example env file to the repo root and fill in your AWS keys:

   ```sh
   cp aloha/kumu/docker/aloha-dev/.env.aloha.example .env.aloha
   ```

   `HS_BUILD_DOCKER_IMAGE` is already set to `registry.gitlab.com/aloha-gaming/game-clients/aloha-ci:hacksaw-dev-4.3.7-1`.

2. Reopen the folder in the Dev Container. `.devcontainer.json` runs `aloha/kumu/docker/aloha-dev/prepare-devcontainer-compose.sh` before Compose starts. That writes `docker-compose.aloha.yml` (gitignored) and selects the Aloha image. Rebuild the container after changing `.env.aloha`.

3. Inside the container, refresh the CodeArtifact token once, then install:

   ```sh
   refresh_codeartifact_token
   bun run aloha:install
   ```

   New terminals load the token on their own. In the shell you already have open, run `load_codeartifact_token`.

Atlas builds need TexturePacker, which is not in the image. Run `bun run aloha:build:assets` on the host machine where TexturePacker is installed. Publishing the image, and the fallback to the plain Hacksaw image, are documented in [aloha/kumu/docker/aloha-dev/README.md](kumu/docker/aloha-dev/README.md).

## Live game

Day to day, start the casino and Vite together:

```sh
bun run aloha:hot
```

That does three things:

- Vite on port 8556, with `PROVIDER=hacksaw`
- the Hacksaw casino on port 9000 (`bun run dev`)
- a temporary `extrafiles/js/main.js` that loads the Vite game

Stop the hot script and it puts the previous `main.js` back.

## Packaged game

`bun run build` packages whatever is already in `extrafiles/js/main.js`. `bun run dev` serves that package. Neither command compiles the Aloha client. Run a Vite build first, or the casino keeps serving the previous frontend.

```text
Vite (PROVIDER=hacksaw) --> extrafiles/js/main.js --+
                                                    |
                                                    +--> bun run build --> bun run dev
                                                    |
aloha:build:assets --> assetsrc --------------------+
```

Full local package. This builds assets, copies them into `assetsrc`, compiles the client, and packages it:

```sh
bun run aloha:build:all:dev
bun run dev
```

Code only, when `assetsrc` is already up to date. The code script also rebuilds Spine, then you still package and serve:

```sh
bun run aloha:build:code:dev
bun run build
bun run dev
```

Staging and production use the same shape:

```sh
bun run aloha:build:all:staging
bun run aloha:build:all:prod
```

`aloha:build:code:staging` and `aloha:build:code:prod` match the code-only path. Follow each with `bun run build`.

## Assets

| Command | What it does |
| --- | --- |
| `bun run aloha:build:assets` | Fonts, audio, atlases, and Spine |
| `bun run aloha:build:assets:atlas` | Atlases only. Needs TexturePacker on the host |
| `bun run aloha:build:assets:audio` | Audio sprites |
| `bun run aloha:build:assets:fonts` | Fonts |
| `bun run aloha:build:assets:spine` | Spine skeletons and atlases |
| `bun run aloha:build:assets:sync` | Copy built assets into `assetsrc` for the casino |
| `bun run aloha:build:assets:translations` | Refresh translation files |

The casino on port 9000 reads `assetsrc`, not `aloha/assets/dist`. After an asset build, sync before `bun run dev`. `aloha:build:all:*` already syncs.

## Check and ship

```sh
bun run aloha:lint:all
```

That runs the game, Kumu, Hacksaw, and 3D linters. The individual scripts are `aloha:lint:game`, `aloha:lint:kumu`, `aloha:lint:hacksaw`, and `aloha:lint:3d`.

Deploy builds the matching package and uploads it locally:

```sh
bun run aloha:deploy:dev
bun run aloha:deploy:staging
bun run aloha:deploy:prod
```

Each one runs the matching `aloha:build:all:*` script, then `bun run build`, then `bun run deploy:local`.
