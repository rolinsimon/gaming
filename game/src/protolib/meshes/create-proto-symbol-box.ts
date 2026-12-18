import { MultiMaterial } from '@babylonjs/core/Materials/multiMaterial';
import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { SubMesh } from '@babylonjs/core/Meshes/subMesh';
import { Scene } from '@babylonjs/core/scene';

import {
  PROTO_SYMBOL_DEPTH,
  PROTO_SYMBOL_SIZE,
} from '@game/protolib/layout/chomp-whitebox-layout';
import { createProtoColorMaterial } from '@game/protolib/materials/proto-color-material';
import { getProtoSymbolFaceMaterial } from '@game/protolib/materials/proto-symbol-face-material';

/** CreateBox face 0 is +Z — the 2×2 face the whitebox camera looks at. */
export const PROTO_SYMBOL_FACE_INDEX = 0;

export interface IProtoSymbolBoxOptions {
  position: Vector3;
  symbolId?: string;
  sideMaterial?: StandardMaterial;
}

export const createProtoSymbolBox = (
  name: string,
  scene: Scene,
  options: IProtoSymbolBoxOptions
): Mesh => {
  const box = MeshBuilder.CreateBox(
    name,
    {
      width: PROTO_SYMBOL_SIZE,
      height: PROTO_SYMBOL_SIZE,
      depth: PROTO_SYMBOL_DEPTH,
    },
    scene
  );
  box.position.copyFrom(options.position);
  box.isPickable = false;

  const sideMaterial =
    options.sideMaterial ??
    createProtoColorMaterial(scene, `${name}-side`, '#d7dbe0');
  const faceMaterial = getProtoSymbolFaceMaterial(
    scene,
    options.symbolId ?? '?'
  );

  const multi = new MultiMaterial(`${name}-multi`, scene);
  multi.subMaterials = [
    faceMaterial,
    sideMaterial,
    sideMaterial,
    sideMaterial,
    sideMaterial,
    sideMaterial,
  ];

  const verticesCount = box.getTotalVertices();
  box.subMeshes = [];
  for (let face = 0; face < 6; face++) {
    new SubMesh(face, 0, verticesCount, face * 6, 6, box);
  }
  box.material = multi;

  return box;
};

export const setProtoSymbolBoxId = (
  mesh: Mesh,
  scene: Scene,
  symbolId: string
): void => {
  const multi = mesh.material as MultiMaterial;
  if (!multi?.subMaterials) {
    mesh.material = getProtoSymbolFaceMaterial(scene, symbolId);
    return;
  }
  multi.subMaterials[PROTO_SYMBOL_FACE_INDEX] = getProtoSymbolFaceMaterial(
    scene,
    symbolId
  );
};
