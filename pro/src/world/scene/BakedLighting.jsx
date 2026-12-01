import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { CanvasTexture, RepeatWrapping, SRGBColorSpace, LinearFilter } from 'three';

const FLOOR_COLOR = '#1f2937';

const makeAmbientOcclusionCanvas = () => {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  context.fillStyle = '#ffffff';
  context.fillRect(0, 0, size, size);

  const edges = [
    [0, 0, size, 64],
    [0, size - 64, size, 64],
    [0, 0, 64, size],
    [size - 64, 0, 64, size],
  ];

  for (const [x, y, width, height] of edges) {
    const horizontal = width > height;
    const gradient = horizontal
      ? context.createLinearGradient(x, 0, x + width, 0)
      : context.createLinearGradient(0, y, 0, y + height);
    gradient.addColorStop(0, 'rgba(24, 30, 42, 0.9)');
    gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');
    context.fillStyle = gradient;
    context.fillRect(x, y, width, height);
  }

  const pool = context.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.05,
    size / 2,
    size / 2,
    size * 0.36
  );
  pool.addColorStop(0, 'rgba(88, 100, 122, 0.42)');
  pool.addColorStop(1, 'rgba(255, 255, 255, 0)');
  context.fillStyle = pool;
  context.fillRect(0, 0, size, size);

  return canvas;
};

const makeAmbientOcclusionTexture = () => {
  const texture = new CanvasTexture(makeAmbientOcclusionCanvas());
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  return texture;
};

const makeBakedFloorTexture = () => {
  const aoCanvas = makeAmbientOcclusionCanvas();
  const size = aoCanvas.width;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  context.fillStyle = FLOOR_COLOR;
  context.fillRect(0, 0, size, size);

  const gradient = context.createRadialGradient(
    size * 0.34,
    size * 0.3,
    size * 0.02,
    size * 0.34,
    size * 0.3,
    size * 0.62
  );
  gradient.addColorStop(0, 'rgba(148, 163, 184, 0.5)');
  gradient.addColorStop(1, 'rgba(148, 163, 184, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  context.globalCompositeOperation = 'multiply';
  context.drawImage(aoCanvas, 0, 0);
  context.globalCompositeOperation = 'source-over';

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  return texture;
};

const makeSoftShadowTexture = () => {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  context.clearRect(0, 0, size, size);
  const gradient = context.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(0, 0, 0, 0.55)');
  gradient.addColorStop(0.5, 'rgba(0, 0, 0, 0.22)');
  gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.minFilter = LinearFilter;
  return texture;
};

export function useBakedLightingTextures() {
  const aoTexture = useMemo(makeAmbientOcclusionTexture, []);
  const bakedFloorTexture = useMemo(makeBakedFloorTexture, []);
  const shadowTexture = useMemo(makeSoftShadowTexture, []);
  return { aoTexture, bakedFloorTexture, shadowTexture };
}

export function BakedFloor({ width, depth, aoTexture, bakedFloorTexture, aoIntensity = 0.6, baked }) {
  if (baked) {
    return (
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <planeGeometry args={[width, depth]} />
        <meshBasicMaterial map={bakedFloorTexture} toneMapped={false} />
      </mesh>
    );
  }

  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
      <planeGeometry args={[width, depth]} />
      <meshStandardMaterial
        color="#1f2937"
        roughness={0.95}
        aoMap={aoTexture}
        aoMapIntensity={aoIntensity}
      />
    </mesh>
  );
}

export function BakedContactShadow({ position, size = 3.4, shadowTexture, opacity = 0.55 }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[position[0], 0.008, position[1]]}>
      <planeGeometry args={[size, size]} />
      <meshBasicMaterial
        map={shadowTexture}
        transparent
        opacity={opacity}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  );
}

BakedFloor.propTypes = {
  width: PropTypes.number.isRequired,
  depth: PropTypes.number.isRequired,
  aoTexture: PropTypes.object.isRequired,
  bakedFloorTexture: PropTypes.object.isRequired,
  aoIntensity: PropTypes.number,
  baked: PropTypes.bool,
};

BakedContactShadow.propTypes = {
  position: PropTypes.arrayOf(PropTypes.number).isRequired,
  size: PropTypes.number,
  shadowTexture: PropTypes.object.isRequired,
  opacity: PropTypes.number,
};
