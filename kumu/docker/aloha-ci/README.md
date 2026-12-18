# Aloha CI Image

Reusable CI image for Kumu and other Aloha modules that need Node, Bun, Docker CLI, Git, jq, SSH tooling, and the shared version increment helper.

## Included Tools

- Node 24
- Bun
- Docker CLI with Buildx and Compose plugins
- Git
- jq
- curl
- unzip
- OpenSSH client
- TexturePacker runtime dependency (`libopengl0`)
- `aloha-increment-version`

## Build And Publish

Build the image from this directory:

```sh
docker build -t "registry.gitlab.com/aloha-gaming/game-clients/aloha-ci:node24-bun-docker" .
```

Publish it to GitLab Container Registry with the group access token:

```sh
export ALOHA_REGISTRY_USERNAME="${ALOHA_REGISTRY_USERNAME:-ALOHA_REGISTRY_TOKEN}"
echo "$ALOHA_REGISTRY_TOKEN" | docker login "$CI_REGISTRY" --username "$ALOHA_REGISTRY_USERNAME" --password-stdin
docker push "registry.gitlab.com/aloha-gaming/game-clients/aloha-ci:node24-bun-docker"
```

When publishing outside GitLab CI, set `CI_REGISTRY` to the target registry host, for example:

```sh
export CI_REGISTRY=registry.gitlab.com
```

Do not bake tokens into the image or commit registry credentials.

## Version Helper

The image exposes `aloha-increment-version` on `PATH`:

```sh
aloha-increment-version fix ./package.json
aloha-increment-version minor ./package.json
aloha-increment-version major ./package.json
```
