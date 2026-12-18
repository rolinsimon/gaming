import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Scene } from '@babylonjs/core/scene';

import { getProtoSymbolCatalogEntry } from '@game/protolib/catalog/proto-symbol-catalog';

const FACE_SIZE = 256;

const paintSymbolFace = (
  ctx: CanvasRenderingContext2D,
  symbolId: string
): void => {
  const entry = getProtoSymbolCatalogEntry(symbolId);
  ctx.fillStyle = entry.color;
  ctx.fillRect(0, 0, FACE_SIZE, FACE_SIZE);

  ctx.font = 'bold 72px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#111111';
  ctx.fillStyle = '#ffffff';
  ctx.strokeText(entry.id, FACE_SIZE / 2, FACE_SIZE / 2);
  ctx.fillText(entry.id, FACE_SIZE / 2, FACE_SIZE / 2);
};

export const getProtoSymbolFaceMaterial = (
  scene: Scene,
  symbolId: string
): StandardMaterial => {
  const name = `proto-face-${symbolId}`;
  const existing = scene.getMaterialByName(name);
  if (existing) {
    return existing as StandardMaterial;
  }

  const dynamicTexture = new DynamicTexture(
    `${name}-tex`,
    { width: FACE_SIZE, height: FACE_SIZE },
    {
      scene,
      invertY: true,
    }
  );
  paintSymbolFace(
    dynamicTexture.getContext() as CanvasRenderingContext2D,
    symbolId
  );
  dynamicTexture.vScale = -1;
  dynamicTexture.vOffset = 1;
  dynamicTexture.update();

  const material = new StandardMaterial(name, scene);
  material.diffuseTexture = dynamicTexture;
  material.emissiveTexture = dynamicTexture;
  material.emissiveColor = Color3.White();
  material.specularColor = Color3.Black();
  return material;
};
