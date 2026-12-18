import { HemisphericLight } from '@babylonjs/core/Lights/hemisphericLight';
import { Color3 } from '@babylonjs/core/Maths/math.color';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Scene } from '@babylonjs/core/scene';

export const createProtoHemisphericLight = (
  scene: Scene,
  name: string = 'proto-hemi'
): HemisphericLight => {
  const light = new HemisphericLight(name, new Vector3(0, 1, 0), scene);
  light.intensity = 0.9;
  light.groundColor = new Color3(0.4, 0.4, 0.45);
  return light;
};
