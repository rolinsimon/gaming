import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { Scene } from '@babylonjs/core/scene';

import { PROTO_GROUND_SIZE } from '@game/protolib/layout/chomp-whitebox-layout';
import { createProtoColorMaterial } from '@game/protolib/materials/proto-color-material';

export const createProtoGround = (
  scene: Scene,
  material?: StandardMaterial
): Mesh => {
  const ground = MeshBuilder.CreateGround(
    'proto-ground',
    { width: PROTO_GROUND_SIZE, height: PROTO_GROUND_SIZE },
    scene
  );
  ground.material =
    material ?? createProtoColorMaterial(scene, 'proto-ground-mat', '#c5c8ce');
  ground.isPickable = false;
  return ground;
};
