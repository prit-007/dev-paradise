import PropTypes from 'prop-types';
import { zones } from '../data/zones';
import { stations } from '../data/stations';
import { walkways } from '../data/walkways';
import { FloorLabel } from './FloorLabel';

const ZONE_HEIGHT = 0.18;

function ZoneBlock({ zone, baked }) {
  const width = zone.bounds.maxX - zone.bounds.minX;
  const depth = zone.bounds.maxZ - zone.bounds.minZ;
  const centerX = (zone.bounds.minX + zone.bounds.maxX) / 2;
  const centerZ = (zone.bounds.minZ + zone.bounds.maxZ) / 2;

  return (
    <group>
      <mesh position={[centerX, ZONE_HEIGHT / 2, centerZ]}>
        <boxGeometry args={[width, ZONE_HEIGHT, depth]} />
        {baked ? (
          <meshBasicMaterial color={zone.color} transparent opacity={0.32} toneMapped={false} />
        ) : (
          <meshStandardMaterial color={zone.color} transparent opacity={0.32} roughness={0.9} />
        )}
      </mesh>
      <FloorLabel
        text={zone.id.replace(/_/g, ' ')}
        color={zone.color}
        position={[centerX, 0.012, zone.bounds.minZ + 0.9]}
        width={Math.min(width * 0.7, 7)}
      />
    </group>
  );
}

function StationBlock({ station, baked }) {
  const angle = Math.atan2(station.facing.x, station.facing.z);

  return (
    <group position={[station.position.x, 0, station.position.z]}>
      <mesh position={[0, 0.45, 0]}>
        <boxGeometry args={[1.6, 0.9, 1.1]} />
        {baked ? (
          <meshBasicMaterial color="#e2e8f0" toneMapped={false} />
        ) : (
          <meshStandardMaterial color="#e2e8f0" roughness={0.7} />
        )}
      </mesh>
      <group rotation={[0, angle, 0]}>
        <mesh position={[0, 0.06, 0.62]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.3, 0.62, 3]} />
          <meshBasicMaterial color="#22d3ee" toneMapped={false} />
        </mesh>
      </group>
      <FloorLabel
        text={station.label}
        color="#e2e8f0"
        position={[0, 0.014, 0.95]}
        width={2.6}
      />
    </group>
  );
}

function WalkwayStrip({ walkway }) {
  const length = Math.hypot(walkway.to.x - walkway.from.x, walkway.to.z - walkway.from.z);
  const angle = Math.atan2(walkway.to.x - walkway.from.x, walkway.to.z - walkway.from.z);
  const centerX = (walkway.from.x + walkway.to.x) / 2;
  const centerZ = (walkway.from.z + walkway.to.z) / 2;

  return (
    <mesh position={[centerX, 0.006, centerZ]} rotation={[-Math.PI / 2, 0, angle]}>
      <planeGeometry args={[walkway.width, length]} />
      <meshBasicMaterial color="#64748b" transparent opacity={0.28} toneMapped={false} />
    </mesh>
  );
}

export default function Blockout({ baked = false }) {
  return (
    <group>
      {walkways.map((walkway) => (
        <WalkwayStrip key={walkway.id} walkway={walkway} />
      ))}
      {zones.map((zone) => (
        <ZoneBlock key={zone.id} zone={zone} baked={baked} />
      ))}
      {stations.map((station) => (
        <StationBlock key={station.id} station={station} baked={baked} />
      ))}
    </group>
  );
}

Blockout.propTypes = {
  baked: PropTypes.bool,
};

ZoneBlock.propTypes = {
  baked: PropTypes.bool,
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

StationBlock.propTypes = {
  baked: PropTypes.bool,
  station: PropTypes.shape({
    id: PropTypes.string.isRequired,
    label: PropTypes.string.isRequired,
    position: PropTypes.shape({
      x: PropTypes.number.isRequired,
      z: PropTypes.number.isRequired,
    }).isRequired,
    facing: PropTypes.shape({
      x: PropTypes.number.isRequired,
      z: PropTypes.number.isRequired,
    }).isRequired,
  }).isRequired,
};

WalkwayStrip.propTypes = {
  walkway: PropTypes.shape({
    id: PropTypes.string.isRequired,
    from: PropTypes.shape({ x: PropTypes.number.isRequired, z: PropTypes.number.isRequired }).isRequired,
    to: PropTypes.shape({ x: PropTypes.number.isRequired, z: PropTypes.number.isRequired }).isRequired,
    width: PropTypes.number.isRequired,
  }).isRequired,
};
