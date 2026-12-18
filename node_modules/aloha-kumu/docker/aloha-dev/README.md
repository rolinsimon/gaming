# Aloha Dev Image

Reusable local development image for Aloha game clients that need the Hacksaw dev environment plus Aloha-specific runtime dependencies.

## Base Image

This image extends:

```sh
hacksawgaming/hacksaw-dev:4.3.7-1
```

It does not modify or replace Hacksaw's published image. Aloha-specific dependencies are layered on top and published to Aloha's shared GitLab Container Registry.

## Included Aloha Dependencies

- AWS CLI for refreshing Hacksaw CodeArtifact tokens
- FFmpeg and FFprobe for rebuilding Aloha audio sprites
- Vim

## Local Devcontainer Opt-In

The game repo keeps the Hacksaw dev image as the default. A fresh clone opened
with the tracked `.devcontainer.json` resolves to:

```sh
hacksawgaming/hacksaw-dev:4.3.7-1
```

Aloha developers can opt in without changing Hacksaw's parent compose file. Dev
Containers does not support passing `docker compose --env-file`, so
`.devcontainer.json` runs a host-side prepare step before Compose starts:

```sh
sh aloha/kumu/docker/aloha-dev/prepare-devcontainer-compose.sh
```

That script reads `.env.aloha` and writes the ignored
`docker-composealoha.yml` file with a concrete image
value. With no Aloha environment value, the generated override falls back to the
Hacksaw image.

Copy the example stored next to this Dockerfile:

```sh
aloha/kumu/docker/aloha-dev/.env.aloha.example
```

to the game repo root:

```sh
cp aloha/kumu/docker/aloha-dev/.env.aloha.example .env.aloha
```

Then fill in the AWS values in `.env.aloha`. The file lives beside
`docker-composealoha.yml`, which makes the Aloha opt-in
location explicit for Linux, Windows, and WSL developers. Rebuild or recreate
the devcontainer after changing `.env.aloha`.

`.env.aloha` defines the Aloha image override and runtime AWS/CodeArtifact
values. The prepare script consumes `HS_BUILD_DOCKER_IMAGE`; Compose uses
`.env.aloha` as the container `env_file` for the AWS values.

```sh
HS_BUILD_DOCKER_IMAGE=registry.gitlab.com/aloha-gaming/game-clients/aloha-ci:hacksaw-dev-4.3.7-1
AWS_ACCESS_KEY_ID=<your-aws-access-key-id>
AWS_SECRET_ACCESS_KEY=<your-aws-secret-access-key>
AWS_DEFAULT_REGION=eu-west-1
AWS_DOMAIN=hacksawgaming
AWS_DOMAIN_OWNER=281033247142
```

## CodeArtifact Helpers

The devcontainer post-create setup wires two Bash helpers from the Kumu checkout
into `~/.bashrc` for Hacksaw CodeArtifact access:

```sh
refresh_codeartifact_token
load_codeartifact_token
```

`refresh_codeartifact_token` sources AWS and CodeArtifact values from the
repo-root `.env.aloha`, writes the token to `~/.codeartifact_token`, and leaves
secrets out of the image. `load_codeartifact_token` exports
`CODEARTIFACT_AUTH_TOKEN` from that file. New interactive Bash sessions source
the checked-out helper and automatically call `load_codeartifact_token`.

After creating or rebuilding the devcontainer, refresh the token once:

```sh
refresh_codeartifact_token
```

Open a new terminal or run `load_codeartifact_token` to load the refreshed token
into the current shell.

## Aloha Lint Tasks

The game repo exposes root-level lint tasks for Aloha development:

```sh
bun run aloha:lint:game
bun run aloha:lint:kumu
bun run aloha:lint:hacksaw
bun run aloha:lint:3d
bun run aloha:lint:all
```

## Build And Publish

Build the image from this directory:

```sh
docker build -t "registry.gitlab.com/aloha-gaming/game-clients/aloha-ci:hacksaw-dev-4.3.7-1" .
```

TexturePacker is intentionally not baked into this image and is not mounted into
the devcontainer. Atlas generation is an Aloha local development workflow, not a
CI workflow. Run `bun run aloha:build:assets` on the host machine where
TexturePacker is installed and licensed, then use the devcontainer for code
builds and other development tasks.

Publish it to GitLab Container Registry:

```sh
export ALOHA_REGISTRY_USERNAME="${ALOHA_REGISTRY_USERNAME:-ALOHA_REGISTRY_TOKEN}"
echo "$ALOHA_REGISTRY_TOKEN" | docker login registry.gitlab.com --username "$ALOHA_REGISTRY_USERNAME" --password-stdin
docker push "registry.gitlab.com/aloha-gaming/game-clients/aloha-ci:hacksaw-dev-4.3.7-1"
```

## Validation

Generate the local Dev Containers override from the game repo root:

```sh
sh aloha/kumu/docker/aloha-dev/prepare-devcontainer-compose.sh
```

Validate the tracked Dev Containers compose file list:

```sh
docker compose \
  -f ../docker-compose.yml \
  -f docker-composealoha.yml \
  config | grep image:
```

Expected output with `HS_BUILD_DOCKER_IMAGE` set in `.env.aloha`:

```sh
image: registry.gitlab.com/aloha-gaming/game-clients/aloha-ci:hacksaw-dev-4.3.7-1
```

If `.env.aloha` is absent or does not define `HS_BUILD_DOCKER_IMAGE`, regenerate
the local override and validate the fallback:

```sh
ALOHA_DEVCONTAINER_ENV_FILE=/tmp/missing-aloha-env \
  sh aloha/kumu/docker/aloha-dev/prepare-devcontainer-compose.sh
docker compose \
  -f ../docker-compose.yml \
  -f docker-composealoha.yml \
  config | grep image:
```

Expected output:

```sh
image: hacksawgaming/hacksaw-dev:4.3.7-1
```

Run the prepare step again afterward to restore the generated override from your
real `.env.aloha`.

Validate the published image:

```sh
docker run --rm "registry.gitlab.com/aloha-gaming/game-clients/aloha-ci:hacksaw-dev-4.3.7-1" \
  sh -lc 'command -v vim && command -v aws && command -v ffmpeg && command -v ffprobe && bun --version'
```
