# Tiki Chomp 3D

First-pass whitebox scene: Babylon engine on `#d3-canvas` inside `#aloha-3d-canvas-container`, a ground plane, a hemispheric light, and 14 labeled 2 m symbols (3×3 + belt).

Register `Chomp3DSetup` from `game/src/game.ts`. Scene bootstrap lives in `src/babylon-component.ts`. Shared whitebox meshes and materials live in `game/src/protolib/`.

Presentation hooks in `src/components/chomp-3d-animation-adapter.ts` are still stubs. Debug: press `I` to toggle the Babylon inspector (and pointer events on the 3D layer).

## Deploy run:

```
bun run aloha:build:all:dev
bun run build
bun run dev
```

in new terminat while the other one is running run:

```
source .env.aloha
bun run deploy:local
```
