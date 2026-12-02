const materials = new Set();

export const registerScreen = (material) => {
  materials.add(material);

  return () => {
    materials.delete(material);
  };
};

export const screenMaterials = materials;
