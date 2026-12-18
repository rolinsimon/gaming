import { Mesh } from "@babylonjs/core/Meshes/mesh";
import { InstancedMesh } from "@babylonjs/core/Meshes/instancedMesh";

export const optimiseMeshes = (
  mesh: Mesh | InstancedMesh,
  freeze = false,
): void => {
  mesh.isPickable = false;
  mesh.checkCollisions = false;
  mesh.doNotSyncBoundingInfo = true;
  // mesh.receiveShadows = true;
  // mesh.disableEdgesRendering();
  mesh.alwaysSelectAsActiveMesh = true;

  mesh.cullingStrategy = 1;

  if (mesh instanceof Mesh) {
    mesh.freezeNormals();
  }

  if (freeze) {
    // mesh.freezeWorldMatrix();
    mesh._freeze();
  }
};
