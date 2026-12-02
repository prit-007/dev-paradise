import PropTypes from 'prop-types';
import { useMemo } from 'react';
import {
  ACCENT_BAND,
  BUILDING,
  GLASS_DOORS,
  GLASS_PARTITIONS,
  ENTRANCE_CANOPY,
  ROOF_ELEMENTS,
  NORTH_GLAZING,
  PARTITIONS,
  SLIDING_DOORS,
  WALL_SEGMENTS,
  WINDOW_CUTOUTS,
} from '../data/building';
import { ACCENT_COLORS, FLOOR_MATERIALS, NEUTRAL_COLORS } from '../data/palette';
import { LIGHT_RIG, WARM_LIGHTS } from '../data/lighting';
import { LOUNGE_PATCH, zones as zoneData } from '../data/zones';
import { stations } from '../data/stations';
import { makeAoTexture, makeContactShadowTexture, useFloorTextures } from './FloorTexture';
import OfficeTimeDisplay from './OfficeTimeDisplay';

const LIGHT_SCALE = {
  both: { ambient: 1, hemisphere: 1, key: 1, pendant: 1 },
  baked: { ambient: 0.24, hemisphere: 0.28, key: 0.12, pendant: 0.35 },
  realtime: { ambient: 1, hemisphere: 1, key: 1, pendant: 1 },
};

function Lighting({ mode, day }) {
  const scale = LIGHT_SCALE[mode] ?? LIGHT_SCALE.both;
  const sun = day?.sun ?? LIGHT_RIG.sun;
  const ambient = day?.ambient ?? LIGHT_RIG.ambient;
  const hemisphere = day?.hemisphere ?? LIGHT_RIG.hemisphere;
  const pendantLevel = day?.pendant ?? 0;

  return (
    <>
      <ambientLight intensity={ambient.intensity * scale.ambient} color={ambient.color} />
      <hemisphereLight
        args={[hemisphere.sky, hemisphere.ground, hemisphere.intensity * scale.hemisphere]}
      />
      <directionalLight
        position={LIGHT_RIG.sun.position}
        intensity={sun.intensity * scale.key}
        color={sun.color}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-26}
        shadow-camera-right={26}
        shadow-camera-top={26}
        shadow-camera-bottom={-26}
        shadow-camera-near={1}
        shadow-camera-far={260}
        shadow-bias={-0.00005}
        shadow-normalBias={0.14}
      />
      {LIGHT_RIG.pendants.map((pendant) => (
        <pointLight
          key={pendant.id}
          position={pendant.position}
          intensity={pendant.intensity * scale.pendant * (0.25 + pendantLevel * 0.75)}
          distance={pendant.distance}
          decay={2}
          color={pendant.color}
        />
      ))}
      {WARM_LIGHTS.map((light) => (
        <pointLight
          key={light.id}
          position={light.position}
          intensity={light.intensity * (day?.campfire ?? 0.3)}
          distance={light.distance}
          decay={2}
          color={light.color}
        />
      ))}
    </>
  );
}

function FloorSlab({ textures }) {
  const oak = textures.get('oak');
  const carpet = textures.get('carpet');
  const concrete = textures.get('concrete');

  const oakMap = useMemo(() => {
    const clone = oak.clone();
    clone.repeat.set(12, 8);
    clone.needsUpdate = true;
    return clone;
  }, [oak]);

  const server = zoneData.find((zone) => zone.id === 'server_bay');
  const creative = zoneData.find((zone) => zone.id === 'creative_corner');

  return (
    <group>
      <mesh position={[0, -0.3, 0]} receiveShadow name="floor_plinth">
        <boxGeometry args={[BUILDING.width + 0.5, 0.56, BUILDING.depth + 0.5]} />
        <meshStandardMaterial color="#8d8b84" roughness={0.96} />
      </mesh>
      <mesh position={[0, -0.62, 0]} receiveShadow name="floor_plinth_base">
        <boxGeometry args={[BUILDING.width + 0.9, 0.14, BUILDING.depth + 0.9]} />
        <meshStandardMaterial color="#76736c" roughness={0.98} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow name="floor_oak">
        <planeGeometry args={[BUILDING.width, BUILDING.depth]} />
        <meshStandardMaterial map={oakMap} roughness={FLOOR_MATERIALS.oak.roughness} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[
          (server.bounds.minX + server.bounds.maxX) / 2,
          0.004,
          (server.bounds.minZ + server.bounds.maxZ) / 2,
        ]}
        receiveShadow
        name="floor_concrete"
      >
        <planeGeometry
          args={[
            server.bounds.maxX - server.bounds.minX,
            server.bounds.maxZ - server.bounds.minZ,
          ]}
        />
        <meshStandardMaterial
          map={concrete}
          roughness={FLOOR_MATERIALS.concrete.roughness}
          color="#ffffff"
        />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[
          (creative.bounds.minX + creative.bounds.maxX) / 2,
          0.006,
          (creative.bounds.minZ + creative.bounds.maxZ) / 2,
        ]}
        receiveShadow
        name="floor_carpet"
      >
        <planeGeometry
          args={[
            creative.bounds.maxX - creative.bounds.minX,
            creative.bounds.maxZ - creative.bounds.minZ,
          ]}
        />
        <meshStandardMaterial map={carpet} roughness={FLOOR_MATERIALS.carpet.roughness} />
      </mesh>
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[
          (LOUNGE_PATCH.bounds.minX + LOUNGE_PATCH.bounds.maxX) / 2,
          0.008,
          (LOUNGE_PATCH.bounds.minZ + LOUNGE_PATCH.bounds.maxZ) / 2,
        ]}
        receiveShadow
        name="floor_lounge_carpet"
      >
        <planeGeometry
          args={[
            LOUNGE_PATCH.bounds.maxX - LOUNGE_PATCH.bounds.minX,
            LOUNGE_PATCH.bounds.maxZ - LOUNGE_PATCH.bounds.minZ,
          ]}
        />
        <meshStandardMaterial map={carpet} roughness={FLOOR_MATERIALS.carpet.roughness} />
      </mesh>
    </group>
  );
}

function AmbientOcclusion({ texture }) {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} name="helper_floor_ao">
      <planeGeometry args={[BUILDING.width, BUILDING.depth]} />
      <meshBasicMaterial map={texture} transparent opacity={0.55} depthWrite={false} />
    </mesh>
  );
}

function ContactShadows({ texture }) {
  return (
    <group>
      {stations.map((station) => (
        <mesh
          key={station.id}
          rotation={[-Math.PI / 2, 0, 0]}
          position={[station.position.x, 0.014, station.position.z]}
          name={`helper_contact_shadow_${station.id}`}
        >
          <planeGeometry args={[2.6, 2.6]} />
          <meshBasicMaterial map={texture} transparent opacity={0.8} depthWrite={false} />
        </mesh>
      ))}
    </group>
  );
}

function SolidWall({ segment, cutouts }) {
  const pieces = [];
  const wallHeight = segment.id === 'north' ? NORTH_GLAZING.sill : segment.height;
  const local = cutouts
    .filter((cutout) => cutout.wall === segment.id)
    .sort((a, b) => a.from - b.from);

  let cursor = segment.from;
  for (const cutout of local) {
    if (cutout.from > cursor) {
      pieces.push({ from: cursor, to: cutout.from, top: wallHeight });
    }
    if (cutout.sill > 0) {
      pieces.push({ from: cutout.from, to: cutout.to, bottom: 0, top: cutout.sill });
    }
    pieces.push({
      from: cutout.from,
      to: cutout.to,
      bottom: cutout.sill + cutout.height,
      top: wallHeight,
    });
    cursor = cutout.to;
  }
  if (cursor < segment.to) {
    pieces.push({ from: cursor, to: segment.to, top: wallHeight });
  }

  return (
    <group name={`wall_${segment.id}`}>
      {pieces.map((piece, index) => {
        const length = piece.to - piece.from;
        const height = piece.top - (piece.bottom ?? 0);
        const center =
          segment.axis === 'x'
            ? [(piece.from + piece.to) / 2, (piece.bottom ?? 0) + height / 2, segment.at]
            : [segment.at, (piece.bottom ?? 0) + height / 2, (piece.from + piece.to) / 2];
        const size =
          segment.axis === 'x'
            ? [length, height, BUILDING.wallThickness]
            : [BUILDING.wallThickness, height, length];

        return (
          <mesh key={`${segment.id}_${index}`} position={center} castShadow receiveShadow>
            <boxGeometry args={size} />
            <meshStandardMaterial
              color={segment.side === 'front' ? NEUTRAL_COLORS.wallCut : NEUTRAL_COLORS.wall}
              roughness={0.94}
            />
          </mesh>
        );
      })}
    </group>
  );
}

function GlazedNorthWall({ door }) {
  const mullions = [];
  const spacing = NORTH_GLAZING.mullionSpacing;

  for (let x = NORTH_GLAZING.from; x <= door.from; x += spacing) {
    mullions.push(x);
  }

  const glassWidth = door.from - NORTH_GLAZING.from;
  const glassCenterX = (NORTH_GLAZING.from + door.from) / 2;
  const doorWidth = door.to - door.from;

  return (
    <group name="wall_north">
      <mesh
        position={[glassCenterX, NORTH_GLAZING.height / 2, -7.9]}
        name="north_glass"
      >
        <boxGeometry args={[glassWidth, NORTH_GLAZING.height, 0.06]} />
        <meshPhysicalMaterial
          color={NEUTRAL_COLORS.glass}
          transparent
          opacity={0.24}
          roughness={0.08}
          metalness={0}
          transmission={0.55}
          thickness={0.05}
        />
      </mesh>
      {mullions.map((x) => (
        <mesh key={x} position={[x, NORTH_GLAZING.height / 2, -7.9]} castShadow name="north_mullion">
          <boxGeometry args={[0.09, NORTH_GLAZING.height, 0.14]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.6} metalness={0.2} />
        </mesh>
      ))}
      <mesh position={[glassCenterX, 0.05, -7.9]} name="north_rail">
        <boxGeometry args={[glassWidth, 0.1, 0.16]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[0, NORTH_GLAZING.height - 0.06, -7.9]} name="north_head">
        <boxGeometry args={[NORTH_GLAZING.to - NORTH_GLAZING.from, 0.12, 0.18]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.6} metalness={0.2} />
      </mesh>
      <mesh position={[door.from, door.height / 2, -7.9]} name="deck_gate_jamb_left">
        <boxGeometry args={[0.12, door.height, 0.16]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.55} metalness={0.25} />
      </mesh>
      <mesh position={[door.to, door.height / 2, -7.9]} name="deck_gate_jamb_right">
        <boxGeometry args={[0.12, door.height, 0.16]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.55} metalness={0.25} />
      </mesh>
      <group name="sliding_door" position={[door.from - doorWidth * 0.85, 0, -7.82]}>
        <mesh position={[doorWidth / 2, door.height / 2, 0]} name="sliding_door_leaf">
          <boxGeometry args={[doorWidth, door.height, 0.05]} />
          <meshPhysicalMaterial
            color={NEUTRAL_COLORS.glass}
            transparent
            opacity={0.2}
            roughness={0.06}
            metalness={0}
            transmission={0.7}
            thickness={0.04}
          />
        </mesh>
        <mesh
          position={[doorWidth / 2, door.height / 2, 0.04]}
          name="sliding_door_frame"
        >
          <boxGeometry args={[doorWidth + 0.1, 0.09, 0.1]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.55} metalness={0.25} />
        </mesh>
        <mesh
          position={[doorWidth - 0.22, door.height * 0.45, 0.08]}
          name="sliding_door_handle"
        >
          <boxGeometry args={[0.05, 0.5, 0.05]} />
          <meshStandardMaterial color="#c8ccd2" roughness={0.35} metalness={0.6} />
        </mesh>
      </group>
    </group>
  );
}

function InteriorPartitions() {
  return (
    <group name="partitions">
      {PARTITIONS.map((partition) => {
        const length = partition.to - partition.from;
        const center = [
          partition.at,
          BUILDING.partitionHeight / 2,
          (partition.from + partition.to) / 2,
        ];

        return (
          <mesh key={partition.id} position={center} castShadow receiveShadow name={`partition_${partition.id}`}>
            <boxGeometry
              args={[BUILDING.partitionThickness, BUILDING.partitionHeight, length]}
            />
            <meshStandardMaterial color={NEUTRAL_COLORS.partition} roughness={0.94} />
          </mesh>
        );
      })}
    </group>
  );
}

function GlassPartitions() {
  return (
    <group name="glass_partitions">
      {GLASS_PARTITIONS.map((partition) => {
        const length = partition.to - partition.from;
        const center = [
          partition.at,
          partition.height / 2,
          (partition.from + partition.to) / 2,
        ];

        return (
          <group key={partition.id} name={`glass_${partition.id}`}>
            <mesh position={center} name={`glass_panel_${partition.id}`}>
              <boxGeometry args={[0.05, partition.height, length]} />
              <meshPhysicalMaterial
                color={NEUTRAL_COLORS.glass}
                transparent
                opacity={0.18}
                roughness={0.06}
                metalness={0}
                transmission={0.72}
                thickness={0.04}
              />
            </mesh>
            <mesh
              position={[partition.at, partition.height - 0.05, (partition.from + partition.to) / 2]}
              name={`glass_head_${partition.id}`}
            >
              <boxGeometry args={[0.12, 0.1, length]} />
              <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.5} metalness={0.3} />
            </mesh>
            <mesh
              position={[partition.at, partition.height / 2, partition.from]}
              name={`glass_post_${partition.id}_a`}
            >
              <boxGeometry args={[0.12, partition.height, 0.12]} />
              <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.5} metalness={0.3} />
            </mesh>
            <mesh
              position={[partition.at, partition.height / 2, partition.to]}
              name={`glass_post_${partition.id}_b`}
            >
              <boxGeometry args={[0.12, partition.height, 0.12]} />
              <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.5} metalness={0.3} />
            </mesh>
            {GLASS_DOORS.filter((door) => door.partition === partition.id).map((door) => (
              <group key={door.id} name={`glass_door_${door.id}`}>
                <mesh
                  position={[door.at, door.height / 2, (door.from + door.to) / 2]}
                  name={`glass_door_panel_${door.id}`}
                >
                  <boxGeometry args={[0.05, door.height, door.to - door.from]} />
                  <meshPhysicalMaterial
                    color={NEUTRAL_COLORS.glass}
                    transparent
                    opacity={0.22}
                    roughness={0.06}
                    metalness={0}
                    transmission={0.72}
                    thickness={0.04}
                  />
                </mesh>
                <mesh
                  position={[door.at, door.height, (door.from + door.to) / 2]}
                  name={`glass_door_head_${door.id}`}
                >
                  <boxGeometry args={[0.13, 0.1, door.to - door.from]} />
                  <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.5} metalness={0.3} />
                </mesh>
                <mesh
                  position={[door.at, door.height / 2, door.from]}
                  name={`glass_door_jamb_${door.id}_a`}
                >
                  <boxGeometry args={[0.13, door.height, 0.12]} />
                  <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.5} metalness={0.3} />
                </mesh>
                <mesh
                  position={[door.at, door.height / 2, door.to]}
                  name={`glass_door_jamb_${door.id}_b`}
                >
                  <boxGeometry args={[0.13, door.height, 0.12]} />
                  <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.5} metalness={0.3} />
                </mesh>
                <mesh
                  position={[door.at + 0.09, 1.05, (door.from + door.to) / 2]}
                  name={`glass_door_handle_${door.id}`}
                >
                  <boxGeometry args={[0.04, 0.5, 0.04]} />
                  <meshStandardMaterial color={ACCENT_COLORS.amber} roughness={0.35} metalness={0.6} />
                </mesh>
              </group>
            ))}
          </group>
        );
      })}
    </group>
  );
}

function RoofBand() {
  const band = ROOF_ELEMENTS.band;
  const y = BUILDING.ceilingHeight + ROOF_ELEMENTS.height / 2;

  return (
    <group name="roof_elements">
      <mesh position={[0, y, -BUILDING.depth / 2 + band / 2]} castShadow name="roof_band_north">
        <boxGeometry args={[BUILDING.width, ROOF_ELEMENTS.height, band]} />
        <meshStandardMaterial color="#6d7480" roughness={0.85} />
      </mesh>
      <mesh position={[-BUILDING.width / 2 + band / 2, y, 0]} castShadow name="roof_band_west">
        <boxGeometry args={[band, ROOF_ELEMENTS.height, BUILDING.depth]} />
        <meshStandardMaterial color="#6d7480" roughness={0.85} />
      </mesh>
      <mesh
        position={[
          ROOF_ELEMENTS.solarAt,
          y + ROOF_ELEMENTS.height / 2 + 0.03,
          (ROOF_ELEMENTS.solarFrom + ROOF_ELEMENTS.solarTo) / 2,
        ]}
        rotation={[-Math.PI / 2, 0, Math.PI / 2]}
        name="roof_solar_strip"
      >
        <planeGeometry args={[ROOF_ELEMENTS.solarTo - ROOF_ELEMENTS.solarFrom, 1.5]} />
        <meshStandardMaterial
          color="#2c4a55"
          emissive={ACCENT_COLORS.teal}
          emissiveIntensity={0.05}
          roughness={0.62}
          metalness={0.08}
        />
      </mesh>
    </group>
  );
}

function EntranceCanopy() {
  const width = ENTRANCE_CANOPY.to - ENTRANCE_CANOPY.from;
  const centerX = (ENTRANCE_CANOPY.from + ENTRANCE_CANOPY.to) / 2;
  const z = BUILDING.depth / 2 + ENTRANCE_CANOPY.depth / 2;

  return (
    <group name="entrance_canopy">
      <mesh
        position={[centerX, ENTRANCE_CANOPY.height, z]}
        castShadow
        receiveShadow
        name="entrance_canopy_slab"
      >
        <boxGeometry args={[width + 0.5, 0.14, ENTRANCE_CANOPY.depth]} />
        <meshStandardMaterial color="#7f8792" roughness={0.8} />
      </mesh>
      {[ENTRANCE_CANOPY.from - ENTRANCE_CANOPY.postOffset, ENTRANCE_CANOPY.to + ENTRANCE_CANOPY.postOffset].map(
        (x) => (
          <mesh
            key={x}
            position={[x, ENTRANCE_CANOPY.height / 2, BUILDING.depth / 2 + ENTRANCE_CANOPY.depth - 0.18]}
            castShadow
            name={`entrance_canopy_post_${x}`}
          >
            <boxGeometry args={[0.14, ENTRANCE_CANOPY.height, 0.14]} />
            <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.55} metalness={0.35} />
          </mesh>
        )
      )}
      <mesh
        position={[centerX, 2.2, BUILDING.depth / 2 + 0.12]}
        name="entrance_canopy_sign"
      >
        <boxGeometry args={[width * 0.7, 0.5, 0.06]} />
        <meshStandardMaterial
          color="#39424e"
          emissive={ACCENT_COLORS.teal}
          emissiveIntensity={0.55}
          roughness={0.45}
        />
      </mesh>
    </group>
  );
}

function AccentBand() {
  const width = BUILDING.width - 0.4;

  return (
    <mesh
      position={[0, ACCENT_BAND.height, -7.72]}
      name="accent_band"
    >
      <boxGeometry args={[width, 0.1, 0.05]} />
      <meshStandardMaterial
        color={ACCENT_BAND.color}
        emissive={ACCENT_BAND.color}
        emissiveIntensity={0.8}
        roughness={0.4}
      />
    </mesh>
  );
}

function PendantFixtures({ day }) {
  const level = day?.pendant ?? 0;

  return (
    <group name="pendants">
      {LIGHT_RIG.pendants.map((pendant) => (
        <group key={pendant.id} position={pendant.position} name={`pendant_${pendant.id}`}>
          <mesh position={[0, 0.62, 0]} name={`pendant_cord_${pendant.id}`}>
            <cylinderGeometry args={[0.012, 0.012, 0.55, 6]} />
            <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.7} />
          </mesh>
          <mesh position={[0, 0.3, 0]} name={`pendant_shade_${pendant.id}`}>
            <coneGeometry args={[0.26, 0.24, 16, 1, true]} />
            <meshStandardMaterial
              color={pendant.color}
              emissive={pendant.color}
              emissiveIntensity={0.35 + level * 0.9}
              side={2}
              roughness={0.5}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default function Office({ showCeiling = false, lightMode = 'both', day = null }) {
  const textures = useFloorTextures(FLOOR_MATERIALS);
  const aoTexture = useMemo(() => makeAoTexture(), []);
  const shadowTexture = useMemo(() => makeContactShadowTexture(), []);
  const door = SLIDING_DOORS[0];

  const solidWalls = WALL_SEGMENTS.filter((segment) => segment.id !== 'north');

  return (
    <group name="building">
      <Lighting mode={lightMode} day={day} />
      <FloorSlab textures={textures} />
      <AmbientOcclusion texture={aoTexture} />
      <ContactShadows texture={shadowTexture} />
      {solidWalls.map((segment) => (
        <SolidWall key={segment.id} segment={segment} cutouts={WINDOW_CUTOUTS} />
      ))}
      <GlazedNorthWall door={door} />
      <InteriorPartitions />
      <GlassPartitions />
      <RoofBand />
      <EntranceCanopy />
      <AccentBand />
      <PendantFixtures day={day} />
      <OfficeTimeDisplay />
      {showCeiling && (
        <mesh
          visible={showCeiling}
          position={[0, BUILDING.ceilingHeight, 0]}
          rotation={[Math.PI / 2, 0, 0]}
          name="ceiling"
        >
          <planeGeometry args={[BUILDING.width, BUILDING.depth]} />
          <meshStandardMaterial color="#3a3f46" roughness={1} side={1} />
        </mesh>
      )}
    </group>
  );
}

Office.propTypes = {
  showCeiling: PropTypes.bool,
  lightMode: PropTypes.string,
  day: PropTypes.object,
};

PendantFixtures.propTypes = {
  day: PropTypes.object,
};

Lighting.propTypes = {
  mode: PropTypes.string,
  day: PropTypes.object,
};

FloorSlab.propTypes = {
  textures: PropTypes.object.isRequired,
};

AmbientOcclusion.propTypes = {
  texture: PropTypes.object.isRequired,
};

ContactShadows.propTypes = {
  texture: PropTypes.object.isRequired,
};

SolidWall.propTypes = {
  segment: PropTypes.object.isRequired,
  cutouts: PropTypes.arrayOf(PropTypes.object).isRequired,
};

GlazedNorthWall.propTypes = {
  door: PropTypes.object.isRequired,
};
