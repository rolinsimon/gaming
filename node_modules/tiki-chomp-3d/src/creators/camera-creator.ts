import { ArcRotateCamera } from '@babylonjs/core/Cameras/arcRotateCamera';
import { ArcRotateCameraPointersInput } from '@babylonjs/core/Cameras/Inputs/arcRotateCameraPointersInput';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';

import { DeviceService } from '@kumu/services/device/device-service';

import { registry } from '@kumu/registry/registry';

import { EngineCreator } from '@3d/creators/engine-creator';
import { SceneCreator } from '@3d/creators/scene-creator';
import { Lerp } from '@3d/utils/lerp';

export interface CameraTimeline {
  onTimelineStart?: () => void;
  onTimelineComplete?: () => void;
  paths: AllCameraPaths[];
}

export interface AllCameraPaths {
  showingProbability: number;
  path: CameraPath[];
}

export interface CameraPath {
  targetPosition: Vector3;
  startTargetPosition?: Vector3;
  targetRadius: number;
  startTargetRadius?: number;
  fov?: number;
  startFov?: number;

  alpha?: number;
  startAlpha?: number;
  beta?: number;
  startBeta?: number;
  animate?: boolean;
  duration?: number;
  ease?: string;
  delay?: number;
  onStart?: () => void;
  onComplete?: () => void;
}

// const CAMERA_USER_ROTATION = Math.PI / 5;
const CAMERA_USER_ROTATION = Math.PI / 2;

const SNAP_LERP_FACTOR = 0.04;
const SNAP_THRESHOLD = 0.0005;

const IDLE_ALPHA_AMPLITUDE = Math.PI / 40;
const IDLE_BETA_AMPLITUDE = Math.PI / 60;
const IDLE_START_DELAY = 0;

const IDLE_SPIRAL_TURNS = 1; // ← rotations during the wind-up spiral
const IDLE_FADE_IN_DURATION = 10; // ← seconds for the full wind-up

const IDLE_ORBIT_SPEED =
  (IDLE_SPIRAL_TURNS * 0.35 * Math.PI) / IDLE_FADE_IN_DURATION; // IDLE_SPIRAL_TURNS * XX * Math.PI -- XX turning speed multiplier

export interface HomeCameraSettings {
  // x=U/D, y=HEIGHT-no-touchy, z=L/R
  position: Vector3;
  alpha: number;
  beta: number;
  fov: number;
  radius: number;
}

export interface HomeCameraConfig {
  landscape: HomeCameraSettings;
  portrait: HomeCameraSettings;
}

const HOME_ALPHA = Math.PI;
const HOME_BETA = (Math.PI / 180) * 95;
const HOME_FOV = 0.45;

const HOME_DESKTOP: HomeCameraConfig = {
  landscape: {
    position: new Vector3(-3.5, -0.7, 0),
    alpha: HOME_ALPHA,
    beta: HOME_BETA,
    fov: HOME_FOV,
    radius: 22,
  },
  portrait: {
    position: new Vector3(-3.5, -0.7, 0),
    alpha: HOME_ALPHA,
    beta: HOME_BETA,
    fov: HOME_FOV,
    radius: 22,
  },
};

const HOME_MOBILE: HomeCameraConfig = {
  landscape: {
    position: new Vector3(-20, -3.5, 0),
    alpha: HOME_ALPHA,
    beta: HOME_BETA,
    fov: HOME_FOV,
    radius: 12,
  },
  portrait: {
    position: new Vector3(0, -3.5, 0),
    alpha: HOME_ALPHA,
    beta: HOME_BETA,
    fov: HOME_FOV,
    radius: 13.5,
  },
};

const CAMERA_MAX_Z = 2000;

export class CameraCreator {
  static camera: ArcRotateCamera;
  static isAnimating = false;

  static isMobile = false;

  static isLockedForEntireAnimating = false;
  static currentTimeline: gsap.core.Timeline = null;

  // Active home settings for current device + orientation (set in create/resize)
  static home: HomeCameraSettings = HOME_DESKTOP.landscape;

  static currentRadius = HOME_DESKTOP.landscape.radius;
  static previousRadius = HOME_DESKTOP.landscape.radius;

  static previousPosition = HOME_DESKTOP.landscape.position.clone();

  static previousFov = HOME_DESKTOP.landscape.fov;

  static isSnappingBack = false;

  static isIdling = false;
  static isPointerDown = false;
  private static idleTime = 0;
  private static idleWaitTimer = 0;

  static onPointerUp = (): void => {
    CameraCreator.isPointerDown = false;
    if (
      !CameraCreator.isAnimating &&
      !CameraCreator.isLockedForEntireAnimating
    ) {
      CameraCreator.isSnappingBack = true;
    }
  };

  private static onPointerDown = (): void => {
    CameraCreator.isPointerDown = true;
    CameraCreator.isSnappingBack = false;
  };

  static async create(): Promise<void> {
    const canvasService = registry.getService(DeviceService) as DeviceService;
    CameraCreator.isMobile = canvasService.getDeviceInfo().isMobile();

    // console.log("isMobile", CameraCreator.isMobile);

    CameraCreator.updateHome();
    const home = CameraCreator.home;

    CameraCreator.currentRadius = home.radius;
    CameraCreator.previousRadius = home.radius;
    CameraCreator.previousPosition = home.position.clone();
    CameraCreator.previousFov = home.fov;

    const camera = new ArcRotateCamera(
      'Camera',
      home.alpha,
      home.beta,
      10,
      CameraCreator.previousPosition.clone(),
      SceneCreator.scene,
    );

    camera.maxZ = CAMERA_MAX_Z;
    camera.minZ = 1;
    camera.fov = home.fov;

    // Setting Camera inputs
    camera.inputs.clear();
    camera.inputs.addPointers();

    const pointers = camera.inputs.attached
      .pointers as ArcRotateCameraPointersInput;
    pointers.buttons = [0];
    pointers.pinchZoom = false;
    pointers.multiTouchPanAndZoom = false;
    pointers.panningSensibility = 0;
    // Setting Camera inputs - END

    CameraCreator.camera = camera;

    CameraCreator.resize();

    CameraCreator.setCameraLimits(false);

    SceneCreator.scene.onBeforeRenderObservable.add(() => {
      const c = CameraCreator.camera;

      // if (ShaderCreator.isNight) {
      //   const distance =
      //     Vector3.Distance(c.position, c.target) + WORKBENCH_LERP_FIRE_RADIUS;

      //   c.maxZ = distance;
      // } else {
      //   c.maxZ = CAMERA_MAX_Z;
      // }

      if (CameraCreator.isSnappingBack) {
        CameraCreator.isIdling = false;
        CameraCreator.idleWaitTimer = 0;
        CameraCreator.idleTime = 0;

        const home = CameraCreator.home;
        const alphaDiff = home.alpha - c.alpha;
        const betaDiff = home.beta - c.beta;

        if (
          Math.abs(alphaDiff) < SNAP_THRESHOLD &&
          Math.abs(betaDiff) < SNAP_THRESHOLD
        ) {
          c.alpha = home.alpha;
          c.beta = home.beta;
          CameraCreator.isSnappingBack = false;
          return;
        }

        c.alpha += alphaDiff * SNAP_LERP_FACTOR;
        c.beta += betaDiff * SNAP_LERP_FACTOR;
        return;
      }

      if (
        CameraCreator.isAnimating ||
        CameraCreator.isLockedForEntireAnimating ||
        CameraCreator.isPointerDown
      ) {
        CameraCreator.isIdling = false;
        CameraCreator.idleWaitTimer = 0;
        CameraCreator.idleTime = 0;
        return;
      }

      const dt = SceneCreator.scene.getEngine().getDeltaTime() / 1000;
      CameraCreator.idleWaitTimer += dt;

      if (CameraCreator.idleWaitTimer < IDLE_START_DELAY) return;

      if (!CameraCreator.isIdling) {
        CameraCreator.isIdling = true;
        CameraCreator.idleTime = Math.random() * Math.PI * 2;
      }

      const fadeProgress = Math.min(
        (CameraCreator.idleWaitTimer - IDLE_START_DELAY) /
          IDLE_FADE_IN_DURATION,
        1,
      );
      const ampScale = fadeProgress * fadeProgress * (3 - 2 * fadeProgress);
      const speed = IDLE_ORBIT_SPEED * fadeProgress * fadeProgress;

      CameraCreator.idleTime += dt * speed;

      const home = CameraCreator.home;
      c.alpha =
        home.alpha +
        IDLE_ALPHA_AMPLITUDE * ampScale * Math.cos(CameraCreator.idleTime);
      c.beta =
        home.beta +
        IDLE_BETA_AMPLITUDE * ampScale * Math.sin(CameraCreator.idleTime);
    });
  }

  static setCameraLimits(removeLimits = false): void {
    const camera = CameraCreator.camera;
    const canvas = EngineCreator.canvas;

    if (removeLimits) {
      camera.upperAlphaLimit = null;
      camera.lowerAlphaLimit = null;
      camera.upperBetaLimit = null;
      camera.lowerBetaLimit = null;

      camera.detachControl();

      CameraCreator.isSnappingBack = false;
      canvas.removeEventListener('pointerup', CameraCreator.onPointerUp);
      canvas.removeEventListener('pointercancel', CameraCreator.onPointerUp);
      canvas.removeEventListener('pointerdown', CameraCreator.onPointerDown);
    } else {
      const home = CameraCreator.home;
      camera.upperAlphaLimit = home.alpha + CAMERA_USER_ROTATION;
      camera.lowerAlphaLimit = home.alpha - CAMERA_USER_ROTATION;
      // camera.upperBetaLimit = home.beta + CAMERA_USER_ROTATION / 2;
      camera.upperBetaLimit = home.beta;
      // camera.lowerBetaLimit = Math.PI / 3;
      camera.lowerBetaLimit = home.beta - CAMERA_USER_ROTATION;

      camera.attachControl(CameraCreator.camera, true);

      canvas.addEventListener('pointerup', CameraCreator.onPointerUp);
      canvas.addEventListener('pointercancel', CameraCreator.onPointerUp);
      canvas.addEventListener('pointerdown', CameraCreator.onPointerDown);
    }
  }

  static startAnimation(lockForEntireAnimation = false): void {
    CameraCreator.isAnimating = true;
    CameraCreator.isSnappingBack = false;

    if (lockForEntireAnimation) {
      CameraCreator.isLockedForEntireAnimating = true;
    }

    CameraCreator.setCameraLimits(true);
  }

  static finishAnimation(lockForEntireAnimation = false): void {
    CameraCreator.isAnimating = false;

    if (lockForEntireAnimation) {
      CameraCreator.isLockedForEntireAnimating = false;
    }

    CameraCreator.setCameraLimits(false);
  }

  // Picks the active home settings. Only called on create/resize, not per frame.
  private static updateHome(): void {
    const config = CameraCreator.isMobile ? HOME_MOBILE : HOME_DESKTOP;
    CameraCreator.home = EngineCreator.isLandscape
      ? config.landscape
      : config.portrait;
  }

  static resize = (): void => {
    CameraCreator.updateHome();
    CameraCreator.fitToRadius(CameraCreator.currentRadius);

    if (!CameraCreator.isAnimating) {
      const home = CameraCreator.home;

      CameraCreator.camera.target = home.position.clone();
      CameraCreator.previousPosition = home.position.clone();
      CameraCreator.camera.alpha = home.alpha;
      CameraCreator.camera.beta = home.beta;
    }
  };

  static getCameraRadiusToRadius(radius: number, fov: number = undefined) {
    const size = radius / 2;

    if (EngineCreator.isLandscape) {
      CameraCreator.camera.fovMode = 0;
    } else {
      CameraCreator.camera.fovMode = 1;
    }

    console.log(CameraCreator.camera.fovMode);

    if (fov === undefined) {
      fov = CameraCreator.camera.fov;
    }

    const cameraRadius = size / Math.sin(fov / 2);

    return cameraRadius;
  }

  static fitToRadius(radius: number, animate = true) {
    const newRadius = CameraCreator.getCameraRadiusToRadius(radius);

    if (animate) {
      gsap.to(CameraCreator.camera, {
        radius: newRadius,
        duration: 0.4,
        overwrite: true,
      });
    } else {
      CameraCreator.camera.radius = newRadius;
    }
  }

  static lookAt(cameraPath: CameraPath): gsap.core.Tween {
    const home = CameraCreator.home;
    const {
      startTargetPosition = CameraCreator.previousPosition,
      targetPosition,
      startTargetRadius = CameraCreator.previousRadius,
      targetRadius,
      startFov = CameraCreator.previousFov,
      fov = home.fov,

      startAlpha = CameraCreator.camera.alpha,
      alpha = home.alpha,
      startBeta = CameraCreator.camera.beta,
      beta = home.beta,

      animate = true,
      duration = 1.4,
      ease = 'power1.out',
      delay = 0,
      onStart,
      onComplete,
    } = cameraPath;

    const startRadius = CameraCreator.getCameraRadiusToRadius(
      startTargetRadius,
      startFov,
    );

    const radius = CameraCreator.getCameraRadiusToRadius(targetRadius, fov);

    const data = { t: 0 };

    return gsap.to(data, {
      t: 1,
      duration: animate ? duration : 0,
      delay,
      ease,
      onStart: () => {
        if (!CameraCreator.isLockedForEntireAnimating) {
          CameraCreator.isAnimating = true;
        }

        CameraCreator.currentRadius = targetRadius;

        if (onStart) {
          onStart();
        }
      },
      onComplete: () => {
        if (!CameraCreator.isLockedForEntireAnimating) {
          CameraCreator.isAnimating = false;
        }

        CameraCreator.previousPosition = targetPosition.clone();
        CameraCreator.previousRadius = targetRadius;
        CameraCreator.previousFov = fov;

        if (onComplete) {
          onComplete();
        }
      },
      onUpdate: () => {
        const t = data.t;

        const p = Vector3.Lerp(startTargetPosition, targetPosition, t);
        const r = Lerp(startRadius, radius, t);
        const f = Lerp(startFov, fov, t);
        const a = Lerp(startAlpha, alpha, t);
        const b = Lerp(startBeta, beta, t);

        const curentR = Lerp(startTargetRadius, targetRadius, t);

        CameraCreator.currentRadius = curentR;

        CameraCreator.camera.target = p;

        CameraCreator.camera.alpha = a;
        CameraCreator.camera.beta = b;
        CameraCreator.camera.fov = f;

        CameraCreator.camera.radius = r;
      },
    });
  }

  static getHomeCameraSettings(): CameraPath {
    const home = CameraCreator.home;

    return {
      targetPosition: home.position.clone(),
      targetRadius: home.radius,
      fov: home.fov,
      alpha: home.alpha,
      beta: home.beta,
    };
  }

  static returnToMainTarget() {
    CameraCreator.lookAt(CameraCreator.getHomeCameraSettings());
  }

  static animateFromPath(timelineData: CameraTimeline) {
    if (
      CameraCreator.currentTimeline !== null &&
      CameraCreator.isAnimating === true
    ) {
      CameraCreator.currentTimeline.kill();
      CameraCreator.currentTimeline = null;
    }

    const rdmNumber = Math.random() * 100;

    // For testing...
    // const setting = Number(localStorage.getItem('testPaths'));
    // if (setting !== undefined) {
    //   rdmNumber = setting;
    // }

    const probabilities: number[] = [];

    timelineData.paths.forEach((path: AllCameraPaths, key: number) => {
      if (key === 0) {
        probabilities.push(path.showingProbability * 100);
      } else {
        probabilities.push(
          path.showingProbability * 100 + probabilities[key - 1],
        );
      }
    });

    let showingPathindex = 0;

    probabilities.forEach((probability: number, key: number) => {
      if (key === 0 && rdmNumber < probability) {
        showingPathindex = key;
      } else if (
        probabilities[key - 1] < rdmNumber &&
        rdmNumber < probability
      ) {
        showingPathindex = key;
      }
    });

    CameraCreator.currentTimeline = gsap.timeline({
      onStart: () => {
        CameraCreator.startAnimation(true);

        if (timelineData.onTimelineStart) {
          timelineData.onTimelineStart();
        }
      },
      onComplete: () => {
        CameraCreator.finishAnimation(true);

        if (timelineData.onTimelineComplete) {
          timelineData.onTimelineComplete();
        }
      },
    });

    const patches = timelineData.paths[showingPathindex].path;

    patches.forEach((path: CameraPath, index: number) => {
      if (index > 0) {
        const prevPath = patches[index - 1];

        path.startTargetPosition = prevPath.targetPosition;
        path.startTargetRadius = prevPath.targetRadius;
        path.startAlpha = prevPath.alpha;
        path.startBeta = prevPath.beta;
        path.startFov = prevPath.fov;
      }

      CameraCreator.currentTimeline.add(
        CameraCreator.lookAt(path),

        'position' + index,
      );
    });
  }
}
