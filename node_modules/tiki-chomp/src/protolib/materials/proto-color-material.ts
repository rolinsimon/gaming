import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Scene } from '@babylonjs/core/scene';

export const toProtoColor3 = (color: Color3 | string): Color3 =>
  typeof color === 'string' ? Color3.FromHexString(color) : color;

export const createProtoColorMaterial = (
  scene: Scene,
  name: string,
  color: Color3 | string
): StandardMaterial => {
  const material = new StandardMaterial(name, scene);
  const diffuse = toProtoColor3(color);
  material.diffuseColor = diffuse;
  material.emissiveColor = diffuse.scale(0.35);
  material.specularColor = Color3.Black();
  return material;
};
