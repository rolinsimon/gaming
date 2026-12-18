import { Space } from '@babylonjs/core/Maths/math';
import { Vector3 } from '@babylonjs/core/Maths/math.vector';
import { Mesh } from '@babylonjs/core/Meshes/mesh';

export class MeshExploderAdv {
  private _meshesOrigins: Vector3[] = [];
  private _meshesCenterOffsets: Vector3[] = []; // ← NEW: per-mesh randomised center
  private _toCenterVectors: Vector3[] = [];
  private _scaledDirection: Vector3 = new Vector3(1, 1, 1);
  private _newPosition: Vector3 = Vector3.Zero();
  private _centerPosition: Vector3 = Vector3.Zero();
  private _meshes: Mesh[];
  private _centerMesh: Mesh;
  private _duration: number;
  private _explosionVariance: number; // ← NEW: radius of random offset

  constructor(
    meshes: Mesh[],
    centerMesh?: Mesh,
    duration: number = 1,
    explosionVariance: number = 1.5
  ) {
    this._duration = duration;
    this._explosionVariance = explosionVariance; // ← NEW
    this._meshes = meshes.slice();
    if (centerMesh) {
      this._centerMesh = centerMesh;
    } else {
      this._setCenterMesh();
    }
    this._centerMesh.computeWorldMatrix(true); //?? false
    const centerMeshIndex = this._meshes.indexOf(this._centerMesh);
    if (centerMeshIndex >= 0) {
      this._meshes.splice(centerMeshIndex, 1);
    }
    this._centerPosition = this._centerMesh.getAbsolutePosition().clone();
    for (let index = 0; index < this._meshes.length; index++) {
      if (this._meshes[index]) {
        const mesh = this._meshes[index];
        this._meshesOrigins[index] = mesh.getAbsolutePosition().clone();
        this._toCenterVectors[index] = Vector3.Zero();

        // ← NEW: each mesh gets its own randomly offset explosion center
        const v = this._explosionVariance;
        this._meshesCenterOffsets[index] = this._centerPosition.add(
          new Vector3(
            (Math.random() * 2 - 1) * v,
            (Math.random() * 2 - 1) * v,
            (Math.random() * 2 - 1) * v
          )
        );

        if (mesh.hasBoundingInfo && this._centerMesh.hasBoundingInfo) {
          mesh.computeWorldMatrix(true);
          // ← CHANGED: subtract the per-mesh offset center instead of the shared center
          mesh.getBoundingInfo().boundingBox.centerWorld.subtractToRef(
            this._meshesCenterOffsets[index], // offset center = direction source
            this._toCenterVectors[index]
          );
        }
      }
    }
  }

  private _setCenterMesh(): void {
    let averageCenter = Vector3.Zero();
    const totalCenters = Vector3.Zero();
    let shortestToCenter = Number.MAX_VALUE;
    for (let index = 0; index < this._meshes.length; index++) {
      if (this._meshes[index]) {
        const mesh = this._meshes[index];
        const boundingInfo = mesh.getBoundingInfo();
        if (boundingInfo) {
          totalCenters.addInPlace(boundingInfo.boundingBox.centerWorld);
        }
      }
    }
    averageCenter = totalCenters.scale(1 / this._meshes.length);
    for (let index = 0; index < this._meshes.length; index++) {
      if (this._meshes[index]) {
        const mesh = this._meshes[index];
        const boundingInfo = mesh.getBoundingInfo();
        if (boundingInfo) {
          const distanceToCenter = boundingInfo.boundingBox.centerWorld
            .subtract(averageCenter)
            .lengthSquared();
          if (distanceToCenter < shortestToCenter) {
            this._centerMesh = mesh;
            shortestToCenter = distanceToCenter;
          }
        }
      }
    }
  }

  getClassName(): string {
    return 'MeshExploder';
  }

  getMeshes(): Mesh[] {
    const meshArray = this._meshes.slice();
    meshArray.unshift(this._centerMesh);
    return meshArray;
  }

  explode(direction: number = 1.0): void {
    for (let index = 0; index < this._meshes.length; index++) {
      if (
        this._meshes[index] &&
        this._meshesOrigins[index] &&
        this._toCenterVectors[index]
      ) {
        this._toCenterVectors[index].scaleToRef(
          direction,
          this._scaledDirection
        );

        // ← FIXED: animate from mesh's own origin, offset center only affects direction
        this._meshesOrigins[index].addToRef(
          this._scaledDirection,
          this._newPosition
        );

        const t = direction / this._duration;
        this._newPosition.y += -1.5 * t * t + 1 * t;

        this._meshes[index].setAbsolutePosition(this._newPosition);

        if (direction) {
          const directionVector = this._toCenterVectors[index].normalize();
          const rotationAxis = Vector3.Cross(
            Vector3.Up(),
            directionVector
          ).normalize();
          this._meshes[index].rotate(rotationAxis, 0.05, Space.WORLD);
        } else {
          this._meshes[index].rotation = Vector3.Zero();
        }
      }
    }
    this._centerMesh.setAbsolutePosition(this._centerPosition);
  }
}
