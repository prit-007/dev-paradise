import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { useLoader } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import kenney from '../assets/kenney.json';

export const kenneyAsset = (key, group = 'furniture') => {
  if (kenney[group]?.[key]) {
    return kenney[group][key];
  }

  const fallback = group === 'furniture' ? 'nature' : 'furniture';

  return kenney[fallback]?.[key] ?? null;
};

export function useKenneyScene(key, group = 'furniture') {
  const entry = kenneyAsset(key, group);
  if (!entry) {
    throw new Error(`missing kenney asset ${key} in ${group}`);
  }
  const gltf = useLoader(GLTFLoader, entry.url);

  return { entry, gltf };
}

export default function KenneyModel({
  asset,
  group = 'furniture',
  position = [0, 0, 0],
  rotation = 0,
  scale = 1,
  color = null,
  overrides = null,
  castShadow = true,
  receiveShadow = true,
  name = null,
}) {
  const { entry, gltf } = useKenneyScene(asset, group);

  const object = useMemo(() => {
    const clone = gltf.scene.clone(true);

    clone.traverse((child) => {
      if (!child.isMesh) {
        return;
      }

      child.castShadow = castShadow;
      child.receiveShadow = receiveShadow;

      const override = overrides?.[child.material?.name];
      const tint = override ?? color;

      if (tint && child.material?.color) {
        child.material = child.material.clone();
        child.material.color.set(tint);
        child.material.needsUpdate = true;
      }

      if (child.material?.metalness !== undefined) {
        child.material = child.material.clone();
        child.material.metalness = 0;
        child.material.roughness = Math.min(child.material.roughness ?? 0.9, 0.88);
        child.material.needsUpdate = true;
      }
    });

    return clone;
  }, [gltf, color, overrides, castShadow, receiveShadow]);

  const size = entry.scale * scale;

  return (
    <group position={position} rotation={[0, rotation, 0]} name={name ?? asset}>
      <group
        position={[
          -entry.center[0] * size,
          -entry.base * size,
          -entry.center[2] * size,
        ]}
        scale={size}
      >
        <primitive object={object} />
      </group>
    </group>
  );
}

KenneyModel.propTypes = {
  asset: PropTypes.string.isRequired,
  group: PropTypes.string,
  position: PropTypes.arrayOf(PropTypes.number),
  rotation: PropTypes.number,
  scale: PropTypes.number,
  color: PropTypes.string,
  overrides: PropTypes.object,
  castShadow: PropTypes.bool,
  receiveShadow: PropTypes.bool,
  name: PropTypes.string,
};
