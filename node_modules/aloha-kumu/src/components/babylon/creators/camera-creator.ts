import { Vector3 } from '@babylonjs/core';
import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { EngineCreator } from './engine-creator';
import { SceneCreator } from './scene-creator';

export interface IWhiteboxCameraProps {
  target: { x: number; y: number; z: number };
  radius: number;
  alpha: number;
  beta: number;
  fov: number;
}

export class WhiteboxCameraCreator {
  static camera: ArcRotateCamera;

  static create(props: IWhiteboxCameraProps): ArcRotateCamera {
    const camera = new ArcRotateCamera(
      'proto-camera',
      props.alpha,
      props.beta,
      props.radius,
      new Vector3(props.target.x, props.target.y, props.target.z).clone(),
      SceneCreator.scene,
    );
    camera.fov = props.fov;
    camera.minZ = 0.1;
    camera.maxZ = 200;
    camera.lowerRadiusLimit = 6;
    camera.upperRadiusLimit = 40;
    camera.wheelPrecision = 40;

    if (__DEBUG__) {
      camera.attachControl(EngineCreator.canvas, true);
    }

    WhiteboxCameraCreator.camera = camera;
    return camera;
  }
}
