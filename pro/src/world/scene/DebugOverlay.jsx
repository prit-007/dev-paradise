import PropTypes from 'prop-types';
import { useMemo } from 'react';
import { BufferGeometry, Float32BufferAttribute, LineBasicMaterial, LineSegments } from 'three';
import { cameraPath } from './cameraPath';
import { zones } from '../data/zones';

function ZoneBounds({ zone }) {
  const width = zone.bounds.maxX - zone.bounds.minX;
  const depth = zone.bounds.maxZ - zone.bounds.minZ;
  const centerX = (zone.bounds.minX + zone.bounds.maxX) / 2;
  const centerZ = (zone.bounds.minZ + zone.bounds.maxZ) / 2;

  return (
    <mesh position={[centerX, 0.05, centerZ]}>
      <boxGeometry args={[width, 0.02, depth]} />
      <meshBasicMaterial color={zone.color} wireframe toneMapped={false} />
    </mesh>
  );
}

function CameraPath() {
  const object = useMemo(() => {
    const points = cameraPath.flatMap((waypoint) => waypoint.position);
    const geometry = new BufferGeometry();
    geometry.setAttribute('position', new Float32BufferAttribute(points, 3));
    const material = new LineBasicMaterial({ color: '#f472b6' });
    const segments = new LineSegments(geometry, material);
    segments.name = 'camera-path';
    return segments;
  }, []);

  return <primitive object={object} />;
}

export default function DebugOverlay({ visible }) {
  if (!visible) {
    return null;
  }

  return (
    <group>
      {zones.map((zone) => (
        <ZoneBounds key={zone.id} zone={zone} />
      ))}
      <CameraPath />
    </group>
  );
}

DebugOverlay.propTypes = {
  visible: PropTypes.bool,
};

ZoneBounds.propTypes = {
  zone: PropTypes.shape({
    id: PropTypes.string.isRequired,
    bounds: PropTypes.shape({
      minX: PropTypes.number.isRequired,
      maxX: PropTypes.number.isRequired,
      minZ: PropTypes.number.isRequired,
      maxZ: PropTypes.number.isRequired,
    }).isRequired,
    color: PropTypes.string.isRequired,
  }).isRequired,
};
