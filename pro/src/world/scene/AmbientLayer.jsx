import PropTypes from 'prop-types';
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { AdditiveBlending, CanvasTexture, SRGBColorSpace } from 'three';

const makeSoftDot = () => {
  const size = 64;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const context = canvas.getContext('2d');

  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
  gradient.addColorStop(0.4, 'rgba(255, 255, 255, 0.35)');
  gradient.addColorStop(1, 'rgba(255, 255, 255, 0)');

  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;

  return texture;
};

function Steam({ origin }) {
  const points = useRef(null);
  const texture = useMemo(() => makeSoftDot(), []);

  const seeds = useMemo(
    () =>
      Array.from({ length: 28 }, (_, index) => ({
        phase: index * 0.37,
        speed: 0.16 + (index % 5) * 0.02,
        radius: 0.06 + (index % 4) * 0.03,
      })),
    []
  );

  useFrame((state) => {
    if (!points.current) {
      return;
    }

    const time = state.clock.elapsedTime;
    const attribute = points.current.geometry.attributes.position;

    seeds.forEach((seed, index) => {
      const life = (time * seed.speed + seed.phase) % 1;
      const rise = life * 1.5;
      const sway = Math.sin(time * 0.9 + seed.phase * 6) * 0.09;

      attribute.setXYZ(
        index,
        origin[0] + Math.cos(seed.phase * 9) * seed.radius + sway * life,
        origin[1] + rise,
        origin[2] + Math.sin(seed.phase * 7) * seed.radius + sway * life * 0.4
      );
    });

    attribute.needsUpdate = true;
    points.current.material.opacity = 0.34;
  });

  return (
    <points ref={points} name="steam" frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={new Float32Array(seeds.length * 3)}
          count={seeds.length}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.22}
        transparent
        opacity={0.3}
        depthWrite={false}
        blending={AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

function Dust() {
  const points = useRef(null);
  const texture = useMemo(() => makeSoftDot(), []);

  const seeds = useMemo(
    () =>
      Array.from({ length: 90 }, (_, index) => ({
        x: -13 + ((index * 7.3) % 26),
        y: 0.6 + ((index * 1.7) % 3.2),
        z: -8 + ((index * 3.9) % 16),
        speed: 0.05 + (index % 7) * 0.012,
        phase: index * 0.53,
      })),
    []
  );

  useFrame((state) => {
    if (!points.current) {
      return;
    }

    const time = state.clock.elapsedTime;
    const attribute = points.current.geometry.attributes.position;

    seeds.forEach((seed, index) => {
      const drift = (time * seed.speed + seed.phase) % 1;
      const x = seed.x + Math.sin(time * 0.3 + seed.phase) * 0.6 + drift * 0.8;
      const y = seed.y + Math.sin(time * 0.22 + seed.phase * 2) * 0.35 + drift * 0.4;
      const z = seed.z + Math.cos(time * 0.26 + seed.phase) * 0.5;

      attribute.setXYZ(index, x, y, z);
    });

    attribute.needsUpdate = true;
  });

  return (
    <points ref={points} name="dust" frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          array={new Float32Array(seeds.length * 3)}
          count={seeds.length}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        map={texture}
        size={0.07}
        transparent
        opacity={0.28}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

export default function AmbientLayer({ reducedMotion = false }) {
  return (
    <group name="ambient">
      {!reducedMotion && <Dust />}
      <Steam origin={[1.2, 0.86, -6.3]} />
      <Steam origin={[-1.9, 1.02, 7.1]} />
    </group>
  );
}

AmbientLayer.propTypes = {
  reducedMotion: PropTypes.bool,
};

Steam.propTypes = {
  origin: PropTypes.arrayOf(PropTypes.number).isRequired,
};
