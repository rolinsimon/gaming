export const asignMaterial = (data: any, material: any): void => {
  data.meshes.forEach(async (mesh: any) => {
    if (mesh.name !== "__root__") {
      mesh.material = material;
    }
  });
};
