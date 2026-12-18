import { StandardMaterial } from '@babylonjs/core/Materials/standardMaterial';
import { DynamicTexture } from '@babylonjs/core/Materials/Textures/dynamicTexture';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Mesh } from '@babylonjs/core/Meshes/mesh';
import { MeshBuilder } from '@babylonjs/core/Meshes/meshBuilder';
import { Scene } from '@babylonjs/core/scene';

export interface IWhiteboxLabel {
  mesh: Mesh;
  setText: (text: string) => void;
  dispose: () => void;
}
export interface IWhiteboxLayoutLabel {
  width: number;
  height: number;
  x: number;
  y: number;
  z: number;
  fontSize?: number;
  color?: string;
}

export const createWhiteboxLabel = (
  scene: Scene,
  name: string,
  layout: IWhiteboxLayoutLabel,
): IWhiteboxLabel => {
  const texture = new DynamicTexture(
    `${name}-tex`,
    { width: 512, height: 256 },
    scene,
    false,
  );
  texture.hasAlpha = true;

  const material = new StandardMaterial(`${name}-mat`, scene);
  material.disableLighting = true;
  material.diffuseColor = Color3.Black();
  material.emissiveColor = Color3.White();
  material.specularColor = Color3.Black();
  material.diffuseTexture = texture;
  material.emissiveTexture = texture;
  material.opacityTexture = texture;
  material.backFaceCulling = false;

  const mesh = MeshBuilder.CreatePlane(
    name,
    { width: layout.width, height: layout.height },
    scene,
  );
  mesh.position.set(layout.x, layout.y, layout.z);
  mesh.material = material;
  mesh.isPickable = false;

  const setText = (text: string): void => {
    const ctx = texture.getContext();
    ctx.clearRect(0, 0, 512, 256);
    ctx.fillStyle = layout.color ?? '#f4f4f4';
    ctx.font = `bold ${layout.fontSize ?? 140}px sans-serif`;
    // ctx.textAlign = 'center';
    // ctx.textBaseline = 'middle';
    ctx.fillText(text, 256, 128);
    texture.update();
  };

  return {
    mesh,
    setText,
    dispose: () => {
      mesh.dispose();
      material.dispose();
      texture.dispose();
    },
  };
};
