import PropTypes from 'prop-types';
import { stations } from '../data/stations';
import { zones } from '../data/zones';
import { BakedContactShadow, BakedFloor, useBakedLightingTextures } from './BakedLighting';

export const FLOOR = { width: 32, depth: 22, height: 3.2 };

export const WALL_THICKNESS = 0.18;

export const LIGHT_MODES = ['both', 'baked', 'realtime'];

const LIGHT_INTENSITIES = {
  both: { ambient: 0.55, hemisphere: 0.85, key: 1.35, fill: 0.35, accent: 6 },
  baked: { ambient: 0.1, hemisphere: 0.16, key: 0.06, fill: 0.02, accent: 0.35 },
  realtime: { ambient: 0.55, hemisphere: 0.85, key: 1.35, fill: 0.35, accent: 6 },
};

const AO_INTENSITY = {
  both: 0.6,
  baked: 1,
  realtime: 0,
};

function Wall({ position, size }) {
  return (
    <mesh position={position}>
      <boxGeometry args={size} />
      <meshStandardMaterial color="#1e293b" roughness={0.95} />
    </mesh>
  );
}

function Shell() {
  const halfWidth = FLOOR.width / 2;
  const halfDepth = FLOOR.depth / 2;

  return (
    <group>
      <Wall position={[-halfWidth, FLOOR.height / 2, 0]} size={[WALL_THICKNESS, FLOOR.height, FLOOR.depth]} />
      <Wall position={[halfWidth, FLOOR.height / 2, 0]} size={[WALL_THICKNESS, FLOOR.height, FLOOR.depth]} />
      <Wall position={[0, FLOOR.height / 2, -halfDepth]} size={[FLOOR.width, FLOOR.height, WALL_THICKNESS]} />
      <Wall
        position={[-10.5, FLOOR.height / 2, halfDepth]}
        size={[11, FLOOR.height, WALL_THICKNESS]}
      />
      <Wall position={[8.5, FLOOR.height / 2, halfDepth]} size={[15, FLOOR.height, WALL_THICKNESS]} />
    </group>
  );
}

function Ceiling({ visible }) {
  return (
    <mesh visible={visible} position={[0, FLOOR.height, 0]} rotation={[Math.PI / 2, 0, 0]}>
      <planeGeometry args={[FLOOR.width, FLOOR.depth]} />
      <meshStandardMaterial color="#0f172a" roughness={1} side={1} />
    </mesh>
  );
}

function LightRig({ mode }) {
  const intensity = LIGHT_INTENSITIES[mode] ?? LIGHT_INTENSITIES.both;

  return (
    <>
      <ambientLight intensity={intensity.ambient} color="#cbd5e1" />
      <hemisphereLight args={['#bfdbfe', '#0f172a', intensity.hemisphere]} />
      <directionalLight position={[10, 18, 12]} intensity={intensity.key} color="#fff7ed" />
      <directionalLight position={[-12, 9, -8]} intensity={intensity.fill} color="#93c5fd" />
      {zones
        .filter((zone) => zone.id !== 'circulation')
        .map((zone) => (
          <pointLight
            key={zone.id}
            position={[zone.anchor.x, 2.6, zone.anchor.z]}
            intensity={intensity.accent}
            distance={9}
            decay={2}
            color={zone.color}
          />
        ))}
    </>
  );
}

export default function Office({ showCeiling = false, lightMode = 'both' }) {
  const { aoTexture, bakedFloorTexture, shadowTexture } = useBakedLightingTextures();
  const showBaked = lightMode !== 'realtime';
  const baked = lightMode === 'baked';
  const aoIntensity = AO_INTENSITY[lightMode] ?? AO_INTENSITY.both;

  return (
    <group>
      <LightRig mode={lightMode} />
      <BakedFloor
        width={FLOOR.width}
        depth={FLOOR.depth}
        aoTexture={aoTexture}
        bakedFloorTexture={bakedFloorTexture}
        aoIntensity={aoIntensity}
        baked={baked}
      />
      <Shell />
      <Ceiling visible={showCeiling} />
      {showBaked &&
        stations.map((station) => (
          <BakedContactShadow
            key={station.id}
            position={[station.position.x, station.position.z]}
            shadowTexture={shadowTexture}
            size={station.id === 'campfire' ? 4.6 : 3.4}
          />
        ))}
    </group>
  );
}

Office.propTypes = {
  showCeiling: PropTypes.bool,
  lightMode: PropTypes.string,
};

Wall.propTypes = {
  position: PropTypes.arrayOf(PropTypes.number).isRequired,
  size: PropTypes.arrayOf(PropTypes.number).isRequired,
};

Ceiling.propTypes = {
  visible: PropTypes.bool,
};

LightRig.propTypes = {
  mode: PropTypes.string,
};
