import PropTypes from 'prop-types';
import { useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { BackSide, BufferAttribute, BufferGeometry, Color, DoubleSide, Object3D, Vector3 } from 'three';
import KenneyModel from './KenneyModel';
import CampusLife from './CampusLife';
import {
  BRIDGE,
  CAMPFIRE,
  DECK_RAILING,
  POND_EDGE,
  CAMPFIRE_DECK,
  ENTRANCE_PATH,
  HILLS,
  LAWN,
  LAMP_POSTS,
  LANDSCAPING,
  PATH_STONES,
  POND,
  POND_PAD,
  ROAD,
  STRING_LIGHT_POLES,
  campusHeight,
} from '../data/campus';
import { ACCENT_COLORS, FLOOR_MATERIALS, NEUTRAL_COLORS } from '../data/palette';
import { makeGrassTexture, useFloorTextures } from './FloorTexture';
import { getCampfireSetupProgress, isCampfireSetupReady } from '../ambient/scheduler';

const WATER_VERTEX = `
  varying vec2 vUv;
  varying float vWave;
  uniform float uTime;

  void main() {
    vUv = uv;
    vec3 transformed = position;
    float wave = sin(position.x * 2.4 + uTime * 0.9) * 0.03 + cos(position.y * 2.1 - uTime * 0.7) * 0.03;
    transformed.z += wave;
    vWave = wave;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(transformed, 1.0);
  }
`;

const WATER_FRAGMENT = `
  varying vec2 vUv;
  varying float vWave;
  uniform float uTime;
  uniform vec3 uColor;

  void main() {
    float shimmer = sin(vUv.x * 40.0 + uTime * 1.6) * 0.5 + 0.5;
    float shimmer2 = cos(vUv.y * 32.0 - uTime * 1.1) * 0.5 + 0.5;
    float mixValue = clamp(vWave * 8.0 + 0.5, 0.0, 1.0);
    vec3 color = mix(uColor, uColor * 1.35, mixValue * 0.4 + shimmer * shimmer2 * 0.12);
    gl_FragColor = vec4(color, 0.88);
  }
`;

const DECK_FINISH = {
  id: 'deck_planks',
  color: '#ffffff',
};

const FOLIAGE_OVERRIDES = {
  leafsGreen: '#5f8f52',
  grass: '#4f7048',
  woodBark: '#6f5138',
};

function Terrain() {
  const grass = useMemo(() => makeGrassTexture(), []);

  const geometry = useMemo(() => {
    const segments = LAWN.segments;
    const half = LAWN.width / 2;
    const positions = [];
    const uvs = [];
    const indices = [];

    const axis = (index) => {
      const u = (index / segments) * 2 - 1;
      return Math.sign(u) * u * u * half;
    };

    for (let ix = 0; ix <= segments; ix += 1) {
      const x = axis(ix);

      for (let iz = 0; iz <= segments; iz += 1) {
        const z = axis(iz);
        positions.push(x, campusHeight(x, z), z);
        uvs.push(x / 9, z / 9);
      }
    }

    for (let ix = 0; ix < segments; ix += 1) {
      for (let iz = 0; iz < segments; iz += 1) {
        const a = ix * (segments + 1) + iz;
        const b = a + segments + 1;
        indices.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }

    const buffer = new BufferGeometry();
    buffer.setAttribute('position', new BufferAttribute(new Float32Array(positions), 3));
    buffer.setAttribute('uv', new BufferAttribute(new Float32Array(uvs), 2));
    buffer.setIndex(indices);
    buffer.computeVertexNormals();

    return buffer;
  }, []);

  return (
    <mesh name="lawn" geometry={geometry} receiveShadow>
      <meshStandardMaterial map={grass} roughness={0.98} />
    </mesh>
  );
}

function Hills() {
  const hillsRef = useRef(null);

  useLayoutEffect(() => {
    if (!hillsRef.current) return;
    const dummy = new Object3D();
    HILLS.forEach((hill, idx) => {
      dummy.position.set(hill.position.x, -hill.height * 0.35, hill.position.z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(hill.radius, hill.height, hill.radius);
      dummy.updateMatrix();
      hillsRef.current.setMatrixAt(idx, dummy.matrix);
    });
    hillsRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={hillsRef} args={[null, null, HILLS.length]} name="hills">
      <sphereGeometry args={[1, 20, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
      <meshStandardMaterial color="#6c7f74" roughness={1} flatShading />
    </instancedMesh>
  );
}

function Sky({ day }) {
  const material = useRef(null);
  const top = new Color(day?.sky?.top ?? '#8fb8e8');
  const bottom = new Color(day?.sky?.bottom ?? '#dfe8ee');

  useFrame(() => {
    if (!material.current) {
      return;
    }

    material.current.uniforms.topColor.value.copy(top);
    material.current.uniforms.bottomColor.value.copy(bottom);
  });

  return (
    <mesh name="sky" scale={[-1, 1, 1]} frustumCulled={false}>
      <sphereGeometry args={[260, 24, 16]} />
      <shaderMaterial
        ref={material}
        side={BackSide}
        depthWrite={false}
        fog={false}
        uniforms={{
          topColor: { value: top.clone() },
          bottomColor: { value: bottom.clone() },
        }}
        vertexShader={`
          varying float vHeight;
          void main() {
            vHeight = normalize(position).y;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `}
        fragmentShader={`
          varying float vHeight;
          uniform vec3 topColor;
          uniform vec3 bottomColor;
          void main() {
            float blend = smoothstep(-0.1, 0.65, vHeight);
            gl_FragColor = vec4(mix(bottomColor, topColor, blend), 1.0);
          }
        `}
      />
    </mesh>
  );
}

function Pond() {
  const material = useRef(null);

  useFrame((state) => {
    if (material.current) {
      material.current.uniforms.uTime.value = state.clock.elapsedTime;
    }
  });

  return (
    <group position={[POND.center.x, 0, POND.center.z]} name="pond">
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.18, 0]} name="pond_basin">
        <circleGeometry args={[POND.radius + 0.6, 40]} />
        <meshStandardMaterial color="#4d5a44" roughness={0.98} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.12, 0]} name="pond_water">
        <circleGeometry args={[POND.radius, 48]} />
        <shaderMaterial
          ref={material}
          transparent
          side={DoubleSide}
          uniforms={{
            uTime: { value: 0 },
            uColor: { value: new Color(NEUTRAL_COLORS.water) },
          }}
          vertexShader={WATER_VERTEX}
          fragmentShader={WATER_FRAGMENT}
        />
      </mesh>
    </group>
  );
}

function PondEdge() {
  const stonesRef = useRef(null);
  const stones = useMemo(() => {
    const ring = [];
    for (let index = 0; index < POND_EDGE.stones; index += 1) {
      const angle = (index / POND_EDGE.stones) * Math.PI * 2;
      ring.push({
        id: `pond_edge_stone_${index}`,
        position: [
          POND.center.x + Math.cos(angle) * POND_EDGE.radius,
          POND_PAD.height + 0.16,
          POND.center.z + Math.sin(angle) * POND_EDGE.radius,
        ],
        rotation: angle,
        scale: 0.8 + ((index % 3) * 0.16),
      });
    }
    return ring;
  }, []);

  useLayoutEffect(() => {
    if (!stonesRef.current) return;
    const dummy = new Object3D();
    stones.forEach((stone, idx) => {
      dummy.position.set(stone.position[0], stone.position[1], stone.position[2]);
      dummy.rotation.set(0, stone.rotation, 0);
      dummy.scale.setScalar(stone.scale);
      dummy.updateMatrix();
      stonesRef.current.setMatrixAt(idx, dummy.matrix);
    });
    stonesRef.current.instanceMatrix.needsUpdate = true;
  }, [stones]);

  return (
    <instancedMesh
      ref={stonesRef}
      args={[null, null, stones.length]}
      castShadow
      receiveShadow
      name="pond_edge"
    >
      <dodecahedronGeometry args={[0.42, 0]} />
      <meshStandardMaterial color={NEUTRAL_COLORS.stone} roughness={0.96} />
    </instancedMesh>
  );
}

function DeckRailing() {
  const postsRef = useRef(null);
  const railsRef = useRef(null);
  const { rails, posts } = useMemo(() => {
    const builtRails = [];
    const builtPosts = [];

    for (const edge of DECK_RAILING.edges) {
      const dx = edge.to.x - edge.from.x;
      const dz = edge.to.z - edge.from.z;
      const length = Math.hypot(dx, dz);
      const count = Math.max(2, Math.round(length / DECK_RAILING.postSpacing) + 1);

      for (let index = 0; index < count; index += 1) {
        const t = index / (count - 1);
        builtPosts.push([edge.from.x + dx * t, DECK_RAILING.height / 2, edge.from.z + dz * t]);
      }

      builtRails.push({
        id: `${edge.id}_rail`,
        position: [(edge.from.x + edge.to.x) / 2, DECK_RAILING.height, (edge.from.z + edge.to.z) / 2],
        rotation: Math.atan2(dx, dz),
        length,
      });
    }

    return { rails: builtRails, posts: builtPosts };
  }, []);

  useLayoutEffect(() => {
    const mesh = postsRef.current;
    if (!mesh) {
      return;
    }
    const dummy = new Object3D();
    posts.forEach((pos, idx) => {
      dummy.position.set(pos[0], pos[1], pos[2]);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (railsRef.current) {
      rails.forEach((rail, idx) => {
        dummy.position.set(rail.position[0], rail.position[1], rail.position[2]);
        dummy.rotation.set(0, rail.rotation, 0);
        dummy.scale.set(1, 1, rail.length);
        dummy.updateMatrix();
        railsRef.current.setMatrixAt(idx, dummy.matrix);
      });
      railsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [posts, rails]);

  return (
    <group name="deck_railing">
      <instancedMesh ref={postsRef} args={[null, null, posts.length]} castShadow name="deck_railing_posts">
        <boxGeometry args={[0.1, DECK_RAILING.height, 0.1]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={railsRef} args={[null, null, rails.length]} castShadow name="deck_railing_rails">
        <boxGeometry args={[0.08, 0.08, 1]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.9} />
      </instancedMesh>
    </group>
  );
}

function Bridge() {
  return (
    <group
      position={[BRIDGE.position.x, BRIDGE.deckLevel, BRIDGE.position.z]}
      rotation={[0, BRIDGE.rotation, 0]}
      name="bridge"
    >
      <mesh castShadow receiveShadow name="bridge_deck">
        <boxGeometry args={[BRIDGE.width, 0.14, BRIDGE.length]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timber} roughness={0.9} />
      </mesh>
      <mesh position={[BRIDGE.width / 2, 0.42, 0]} castShadow name="bridge_rail_a">
        <boxGeometry args={[0.07, 0.6, BRIDGE.length]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.9} />
      </mesh>
      <mesh position={[-BRIDGE.width / 2, 0.42, 0]} castShadow name="bridge_rail_b">
        <boxGeometry args={[0.07, 0.6, BRIDGE.length]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.9} />
      </mesh>
      {[-BRIDGE.length / 2 + 0.35, BRIDGE.length / 2 - 0.35].map((zOffset, index) => (
        <mesh key={index} position={[0, -0.22, zOffset]} castShadow receiveShadow name={`bridge_abutment_${index}`}>
          <boxGeometry args={[BRIDGE.width + 0.3, 0.45, 0.65]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.stone} roughness={0.95} />
        </mesh>
      ))}
    </group>
  );
}

function ApproachRoad() {
  const roadY = campusHeight(0, ROAD.z) + 0.04;
  const dashesRef = useRef(null);
  const crosswalkRef = useRef(null);
  const dashes = useMemo(() => {
    const xs = [];
    for (let x = -240; x <= 240; x += 8) {
      xs.push(x);
    }
    return xs;
  }, []);

  useLayoutEffect(() => {
    const mesh = dashesRef.current;
    if (!mesh) {
      return;
    }
    const dummy = new Object3D();
    dashes.forEach((x, index) => {
      dummy.position.set(x, roadY + 0.015, ROAD.z);
      dummy.rotation.set(-Math.PI / 2, 0, 0);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (crosswalkRef.current) {
      [-1.8, -0.9, 0, 0.9, 1.8].forEach((dz, idx) => {
        dummy.position.set(ENTRANCE_PATH.to.x, roadY + 0.014, ROAD.z + dz);
        dummy.rotation.set(-Math.PI / 2, 0, 0);
        dummy.updateMatrix();
        crosswalkRef.current.setMatrixAt(idx, dummy.matrix);
      });
      crosswalkRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [dashes, roadY]);

  return (
    <group name="approach_road">
      <mesh position={[0, roadY, ROAD.z]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow name="road_surface">
        <planeGeometry args={[ROAD.width, ROAD.depth]} />
        <meshStandardMaterial color="#4a505a" roughness={0.95} />
      </mesh>
      <mesh position={[0, roadY + 0.01, ROAD.z - ROAD.depth / 2]} rotation={[-Math.PI / 2, 0, 0]} name="road_curb_north">
        <planeGeometry args={[ROAD.width, 0.35]} />
        <meshStandardMaterial color="#8b8377" roughness={0.96} />
      </mesh>
      <mesh position={[0, roadY + 0.01, ROAD.z + ROAD.depth / 2]} rotation={[-Math.PI / 2, 0, 0]} name="road_curb_south">
        <planeGeometry args={[ROAD.width, 0.35]} />
        <meshStandardMaterial color="#8b8377" roughness={0.96} />
      </mesh>
      <instancedMesh ref={dashesRef} args={[null, null, dashes.length]} name="road_dashes">
        <planeGeometry args={[3.8, 0.2]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
      </instancedMesh>
      {/* Perpendicular connecting avenue (east side) so road forms a complete junction */}
      <mesh position={[28, roadY - 0.005, 17.5]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow name="cross_avenue">
        <planeGeometry args={[6.2, 220]} />
        <meshStandardMaterial color="#4a505a" roughness={0.95} />
      </mesh>
      {/* Crosswalk connecting entrance path across the road */}
      <instancedMesh ref={crosswalkRef} args={[null, null, 5]} name="road_crosswalk">
        <planeGeometry args={[2.2, 0.42]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.88} />
      </instancedMesh>
    </group>
  );
}

function EntrancePath() {
  const length = ENTRANCE_PATH.from.z - ENTRANCE_PATH.to.z;
  const centerZ = (ENTRANCE_PATH.from.z + ENTRANCE_PATH.to.z) / 2;

  return (
    <group name="entrance_path">
      <mesh
        position={[ENTRANCE_PATH.to.x, 0.035, centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        name="path_strip"
      >
        <planeGeometry args={[ENTRANCE_PATH.width, length]} />
        <meshStandardMaterial color="#9a9384" roughness={0.97} />
      </mesh>
      <mesh
        position={[ENTRANCE_PATH.to.x, 0.028, centerZ]}
        rotation={[-Math.PI / 2, 0, 0]}
        receiveShadow
        name="path_gravel_edge"
      >
        <planeGeometry args={[ENTRANCE_PATH.width + 0.7, length]} />
        <meshStandardMaterial color="#8b8377" roughness={1} />
      </mesh>
      {[-ENTRANCE_PATH.width / 2 - 0.16, ENTRANCE_PATH.width / 2 + 0.16].map((dx, index) => (
        <mesh
          key={index}
          position={[ENTRANCE_PATH.to.x + dx, 0.045, centerZ]}
          receiveShadow
          name={`path_stone_curb_${index}`}
        >
          <boxGeometry args={[0.16, 0.06, length]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.stone} roughness={0.95} />
        </mesh>
      ))}
      {PATH_STONES.map((stone) => (
        <KenneyModel
          key={stone.id}
          asset="stone_path"
          group="nature"
          position={[stone.position.x, campusHeight(stone.position.x, stone.position.z), stone.position.z]}
          rotation={stone.rotation}
          name={stone.id}
        />
      ))}
    </group>
  );
}

function Landscaping() {
  const refs = useRef([]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    refs.current.forEach((group, index) => {
      if (!group) {
        return;
      }

      const phase = index * 0.7;
      group.rotation.z = Math.sin(time * 0.55 + phase) * 0.014;
      group.rotation.x = Math.cos(time * 0.41 + phase) * 0.01;
    });
  });

  return (
    <group name="landscaping">
      {LANDSCAPING.map((item, index) => (
        <group
          key={item.id}
          position={[item.position.x, item.position.y, item.position.z]}
          ref={(node) => {
            refs.current[index] = node;
          }}
        >
          <KenneyModel
            asset={item.asset}
            group="nature"
            rotation={item.rotation}
            scale={item.scale}
            overrides={FOLIAGE_OVERRIDES}
            name={item.id}
          />
        </group>
      ))}
    </group>
  );
}

function LampPosts({ day }) {
  const level = day?.lamps ?? 0;

  return (
    <group name="lamp_posts">
      {LAMP_POSTS.map((lamp) => (
        <group
          key={lamp.id}
          position={[lamp.position.x, lamp.baseY, lamp.position.z]}
          name={lamp.id}
        >
          <mesh position={[0, 1.6, 0]} castShadow name={`${lamp.id}_pole`}>
            <cylinderGeometry args={[0.055, 0.085, 3.2, 8]} />
            <meshStandardMaterial color={NEUTRAL_COLORS.frame} roughness={0.65} metalness={0.25} />
          </mesh>
          <mesh position={[0, 3.32, 0]} name={`${lamp.id}_lamp`}>
            <sphereGeometry args={[0.16, 12, 10]} />
            <meshStandardMaterial
              color={ACCENT_COLORS.amber}
              emissive={ACCENT_COLORS.amber}
              emissiveIntensity={0.15 + level * 1.1}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Campfire({ day }) {
  const flame = useRef(null);
  const coreFlame = useRef(null);
  const glow = day?.campfire ?? 0.3;

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    const flicker = 0.9 + Math.sin(time * 9.1) * 0.14 + Math.cos(time * 15.7) * 0.08;
    const sway = Math.sin(time * 6.8) * 0.09;

    if (flame.current) {
      flame.current.scale.set(0.92 + flicker * 0.1, flicker, 0.92 + flicker * 0.1);
      flame.current.rotation.z = sway;
    }

    if (coreFlame.current) {
      coreFlame.current.scale.set(1, 0.85 + Math.sin(time * 13.4) * 0.22, 1);
      coreFlame.current.rotation.z = -sway * 0.85;
    }
  });

  const noteRefs = useRef([]);
  const emberRefs = useRef([]);
  const bandGearRef = useRef(null);
  const stonesRef = useRef(null);
  const notes = useMemo(
    () =>
      Array.from({ length: 6 }, (_, index) => ({
        phase: index * 1.15,
        radius: 0.9 + (index % 3) * 0.45,
        color: index % 2 === 0 ? ACCENT_COLORS.amber : ACCENT_COLORS.teal,
      })),
    []
  );

  useFrame((state) => {
    const time = state.clock.elapsedTime;
    notes.forEach((note, index) => {
      const mesh = noteRefs.current[index];
      if (!mesh) return;
      const life = ((time * 0.5 + note.phase) % 2) / 2;
      const angle = note.phase + time * 0.4;
      mesh.position.set(
        Math.cos(angle) * note.radius,
        0.7 + life * 1.6,
        Math.sin(angle) * note.radius
      );
      mesh.scale.setScalar((1 - life) * 0.9 + 0.15);
      mesh.material.opacity = (1 - life) * (0.4 + glow * 0.5);
    });
    emberRefs.current.forEach((mesh, index) => {
      if (!mesh) return;
      const life = ((time * 0.7 + index * 0.37) % 2) / 2;
      mesh.position.set(
        Math.sin(time * 2 + index) * 0.28,
        0.35 + life * 1.4,
        Math.cos(time * 1.7 + index) * 0.28
      );
      mesh.scale.setScalar((1 - life) * 0.85 + 0.1);
    });

    if (bandGearRef.current) {
      const ready = isCampfireSetupReady();
      const progress = ready ? getCampfireSetupProgress() : 0;
      bandGearRef.current.visible = ready && progress > 0.02;
      bandGearRef.current.scale.setScalar(0.01 + progress * 0.99);
    }
  });

  const stones = useMemo(() => {
    const ring = [];
    for (let index = 0; index < 9; index += 1) {
      const angle = (index / 9) * Math.PI * 2;
      ring.push({
        id: `campfire_stone_${index}`,
        position: [
          CAMPFIRE.position.x + Math.cos(angle) * CAMPFIRE.pitRadius,
          CAMPFIRE.pitHeight * 0.35,
          CAMPFIRE.position.z + Math.sin(angle) * CAMPFIRE.pitRadius,
        ],
        rotation: angle,
      });
    }
    return ring;
  }, []);

  useLayoutEffect(() => {
    const mesh = stonesRef.current;
    if (!mesh) return;
    const dummy = new Object3D();
    stones.forEach((stone, index) => {
      dummy.position.set(stone.position[0], stone.position[1], stone.position[2]);
      dummy.rotation.set(0, stone.rotation, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(index, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
  }, [stones]);

  return (
    <group name="campfire" position={[CAMPFIRE.position.x, 0, CAMPFIRE.position.z]}>
      <instancedMesh
        ref={stonesRef}
        args={[null, null, stones.length]}
        castShadow
        receiveShadow
        name="campfire_stones"
      >
        <dodecahedronGeometry args={[0.19, 0]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.stone} roughness={0.95} />
      </instancedMesh>
      <mesh position={[0, CAMPFIRE.pitHeight * 0.28, 0]} receiveShadow name="campfire_pit">
        <cylinderGeometry args={[CAMPFIRE.pitRadius * 0.78, CAMPFIRE.pitRadius * 0.92, CAMPFIRE.pitHeight * 0.5, 20]} />
        <meshStandardMaterial color="#4a4138" roughness={1} />
      </mesh>
      <KenneyModel asset="campfire_logs" group="nature" position={[0, 0.12, 0]} name="campfire_logs" />
      <group ref={flame} position={[0, 0.22, 0]} name="campfire_flame">
        <mesh name="campfire_flame_core">
          <coneGeometry args={[0.24, CAMPFIRE.flameHeight, 12]} />
          <meshStandardMaterial
            color="#ffb347"
            emissive="#ff7a1f"
            emissiveIntensity={1.6 + glow * 1.8}
            roughness={0.6}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh position={[0, -0.1, 0]} name="campfire_flame_base">
          <sphereGeometry args={[0.26, 12, 10]} />
          <meshStandardMaterial
            color="#ffd27a"
            emissive="#ff9d2f"
            emissiveIntensity={1.4 + glow * 1.6}
            roughness={0.6}
            transparent
            opacity={0.85}
          />
        </mesh>
        <mesh ref={coreFlame} position={[0, CAMPFIRE.flameHeight * 0.35, 0]} name="campfire_flame_core">
          <coneGeometry
            args={[
              (CAMPFIRE.flameRadius ?? CAMPFIRE.pitRadius * 0.38) * 0.52,
              CAMPFIRE.flameHeight * 0.65,
              8,
            ]}
          />
          <meshStandardMaterial
            color="#ffe082"
            emissive="#ffd54f"
            emissiveIntensity={2.1 + glow * 1.8}
            roughness={0.4}
            transparent
            opacity={0.92}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]} name="campfire_embers">
          <circleGeometry args={[CAMPFIRE.pitRadius * 0.72, 16]} />
          <meshStandardMaterial
            color="#d97706"
            emissive="#f0a44a"
            emissiveIntensity={1.1 + glow * 1.2}
            roughness={0.85}
          />
        </mesh>
      </group>
      {notes.map((note, index) => (
        <mesh
          key={`note_${index}`}
          ref={(el) => {
            noteRefs.current[index] = el;
          }}
          name={`campfire_note_${index}`}
        >
          <octahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color={note.color}
            emissive={note.color}
            emissiveIntensity={1.4}
            transparent
            opacity={0.7}
          />
        </mesh>
      ))}
      {Array.from({ length: 6 }, (_, index) => (
        <mesh
          key={`ember_${index}`}
          ref={(el) => {
            emberRefs.current[index] = el;
          }}
          name={`campfire_spark_${index}`}
        >
          <sphereGeometry args={[0.035, 6, 6]} />
          <meshStandardMaterial
            color="#ffd54f"
            emissive="#ff9d2f"
            emissiveIntensity={1.8}
          />
        </mesh>
      ))}
      {/* Instrument Storage Cupboard on north-east deck */}
      <group position={[4.8, 0, -3.2]} rotation={[0, -0.35, 0]} name="campfire_instrument_cupboard">
        <mesh position={[0, 0.75, 0]} castShadow receiveShadow name="cupboard_body">
          <boxGeometry args={[1.25, 1.5, 0.55]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.5, 0.28]} name="cupboard_shelf_lower">
          <boxGeometry args={[1.1, 0.05, 0.04]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.timber} roughness={0.8} />
        </mesh>
        <mesh position={[0, 1.0, 0.28]} name="cupboard_shelf_upper">
          <boxGeometry args={[1.1, 0.05, 0.04]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.timber} roughness={0.8} />
        </mesh>
      </group>
      <group ref={bandGearRef} name="campfire_band_gear">
        {/* Samarth's Acoustic Guitar (proper figure-8 body, rosette, bridge, neck, headstock) */}
        <group position={[1.95, 0, -2.05]} rotation={[0, 0.55, 0]} name="campfire_acoustic_guitar">
          <mesh position={[0, 0.18, -0.11]} rotation={[0.25, 0, 0]} castShadow name="guitar_stand_back">
            <boxGeometry args={[0.26, 0.36, 0.03]} />
            <meshStandardMaterial color="#39424e" roughness={0.6} metalness={0.4} />
          </mesh>
          <group position={[0, 0.38, 0.02]} rotation={[-0.22, 0, 0]}>
            <mesh position={[0, -0.02, 0]} scale={[1.05, 1.15, 0.45]} castShadow name="guitar_body_lower">
              <cylinderGeometry args={[0.21, 0.21, 0.22, 18]} />
              <meshStandardMaterial color="#b46936" roughness={0.5} />
            </mesh>
            <mesh position={[0, 0.22, 0]} scale={[0.92, 1.0, 0.45]} castShadow name="guitar_body_upper">
              <cylinderGeometry args={[0.165, 0.175, 0.22, 18]} />
              <meshStandardMaterial color="#c2743e" roughness={0.5} />
            </mesh>
            <mesh position={[0, -0.07, 0.055]} name="guitar_bridge">
              <boxGeometry args={[0.14, 0.035, 0.02]} />
              <meshStandardMaterial color="#4a2e1b" roughness={0.6} />
            </mesh>
            <mesh position={[0, 0.13, 0.052]} rotation={[Math.PI / 2, 0, 0]} name="guitar_soundhole">
              <cylinderGeometry args={[0.058, 0.058, 0.016, 14]} />
              <meshStandardMaterial color="#39424e" roughness={0.8} />
            </mesh>
            <mesh position={[0, 0.13, 0.06]} name="guitar_rosette">
              <torusGeometry args={[0.065, 0.008, 8, 18]} />
              <meshStandardMaterial color="#f5e6c8" roughness={0.45} />
            </mesh>
            <mesh position={[0, 0.56, 0.015]} castShadow name="guitar_neck">
              <boxGeometry args={[0.06, 0.62, 0.035]} />
              <meshStandardMaterial color="#5c3820" roughness={0.65} />
            </mesh>
            <mesh position={[0, 0.92, 0.005]} rotation={[0.18, 0, 0]} castShadow name="guitar_headstock">
              <boxGeometry args={[0.088, 0.14, 0.035]} />
              <meshStandardMaterial color="#4a2c18" roughness={0.65} />
            </mesh>
          </group>
        </group>

        {/* Meet's Electric Guitar on stand */}
        <group position={[-1.75, 0, -0.35]} rotation={[0, 0.9, 0]} name="campfire_electric_guitar">
          <group position={[0, 0.38, 0.02]} rotation={[-0.22, 0, 0]}>
            <mesh position={[0, 0.04, 0]} scale={[1.0, 1.2, 0.35]} castShadow name="eguitar_body">
              <boxGeometry args={[0.32, 0.38, 0.12]} />
              <meshStandardMaterial color="#0284c7" roughness={0.3} metalness={0.25} />
            </mesh>
            <mesh position={[0.03, 0.05, 0.025]} name="eguitar_pickguard">
              <boxGeometry args={[0.18, 0.24, 0.015]} />
              <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.54, 0.01]} castShadow name="eguitar_neck">
              <boxGeometry args={[0.055, 0.62, 0.03]} />
              <meshStandardMaterial color="#d4a359" roughness={0.55} />
            </mesh>
            <mesh position={[0, 0.9, 0]} rotation={[0.15, 0, 0]} castShadow name="eguitar_headstock">
              <boxGeometry args={[0.08, 0.15, 0.03]} />
              <meshStandardMaterial color="#39424e" roughness={0.5} />
            </mesh>
          </group>
        </group>

        {/* Rajvi's Twin Bamboo Flutes resting neatly on the north log bench */}
        <group position={[-0.85, 0.43, -2.28]} name="campfire_flutes">
          <mesh position={[0, 0, -0.04]} rotation={[0.02, 0.14, Math.PI / 2]} castShadow name="campfire_flute_a">
            <cylinderGeometry args={[0.022, 0.022, 0.58, 10]} />
            <meshStandardMaterial color="#dfb064" roughness={0.5} />
          </mesh>
          <mesh position={[0.06, 0.015, 0.06]} rotation={[-0.02, -0.1, Math.PI / 2]} castShadow name="campfire_flute_b">
            <cylinderGeometry args={[0.019, 0.019, 0.5, 10]} />
            <meshStandardMaterial color="#c89448" roughness={0.5} />
          </mesh>
        </group>

        {/* Bhargav's Tabla Pair & Clapbox (Cajon) */}
        <group position={[1.85, 0, -0.85]} name="campfire_tabla_clapbox">
          <mesh position={[0.25, 0.24, -0.25]} castShadow receiveShadow name="clapbox_cajon">
            <boxGeometry args={[0.32, 0.48, 0.32]} />
            <meshStandardMaterial color="#9a5b32" roughness={0.7} />
          </mesh>
          <mesh position={[-0.12, 0.14, 0.1]} castShadow name="tabla_dayan">
            <cylinderGeometry args={[0.12, 0.1, 0.28, 12]} />
            <meshStandardMaterial color="#b46936" roughness={0.6} />
          </mesh>
          <mesh position={[-0.12, 0.285, 0.1]} name="tabla_dayan_head">
            <cylinderGeometry args={[0.115, 0.115, 0.015, 12]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.5} />
          </mesh>
          <mesh position={[-0.38, 0.13, -0.05]} castShadow name="tabla_bayan">
            <cylinderGeometry args={[0.15, 0.12, 0.26, 12]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.55} />
          </mesh>
          <mesh position={[-0.38, 0.265, -0.05]} name="tabla_bayan_head">
            <cylinderGeometry args={[0.14, 0.14, 0.015, 12]} />
            <meshStandardMaterial color="#f1f5f9" roughness={0.5} />
          </mesh>
        </group>

        {/* Microphone stand */}
        <group position={[-1.75, 0, -1.85]} rotation={[0, 0.55, 0]} name="campfire_mic_stand">
          <mesh position={[0, 0.03, 0]} castShadow name="mic_base">
            <cylinderGeometry args={[0.18, 0.2, 0.05, 14]} />
            <meshStandardMaterial color="#39424e" roughness={0.6} metalness={0.4} />
          </mesh>
          <mesh position={[0, 0.65, 0]} castShadow name="mic_pole">
            <cylinderGeometry args={[0.02, 0.02, 1.24, 10]} />
            <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, 1.28, 0.12]} rotation={[1.15, 0, 0]} castShadow name="mic_boom">
            <cylinderGeometry args={[0.015, 0.015, 0.36, 8]} />
            <meshStandardMaterial color="#64748b" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, 1.36, 0.28]} name="mic_capsule">
            <sphereGeometry args={[0.048, 10, 10]} />
            <meshStandardMaterial color="#cbd5e1" roughness={0.35} metalness={0.65} />
          </mesh>
        </group>

        {/* Prit's Woofer Speaker & Audio Mixer System (clear of all log benches) */}
        <group position={[3.05, 0, -2.1]} rotation={[0, -0.35, 0]} name="campfire_speaker">
          <mesh position={[0, 0.36, 0]} castShadow receiveShadow name="speaker_cabinet">
            <boxGeometry args={[0.5, 0.72, 0.38]} />
            <meshStandardMaterial color="#39424e" roughness={0.75} />
          </mesh>
          <mesh position={[0, 0.26, 0.2]} rotation={[Math.PI / 2, 0, 0]} name="speaker_woofer">
            <cylinderGeometry args={[0.15, 0.15, 0.02, 16]} />
            <meshStandardMaterial color="#4b5563" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.26, 0.205]} name="speaker_ring">
            <torusGeometry args={[0.155, 0.014, 8, 20]} />
            <meshStandardMaterial
              color={ACCENT_COLORS.teal}
              emissive={ACCENT_COLORS.teal}
              emissiveIntensity={0.85}
            />
          </mesh>
          <mesh position={[0, 0.54, 0.2]} rotation={[Math.PI / 2, 0, 0]} name="speaker_tweeter">
            <cylinderGeometry args={[0.065, 0.065, 0.02, 12]} />
            <meshStandardMaterial color="#64748b" roughness={0.45} />
          </mesh>
          <mesh position={[-0.68, 0.24, 0.05]} castShadow name="mixer_stand">
            <boxGeometry args={[0.56, 0.48, 0.36]} />
            <meshStandardMaterial color="#475569" roughness={0.65} />
          </mesh>
          <mesh position={[-0.68, 0.5, 0.05]} name="mixer_console">
            <boxGeometry args={[0.52, 0.06, 0.32]} />
            <meshStandardMaterial
              color="#39424e"
              emissive={ACCENT_COLORS.amber}
              emissiveIntensity={0.25}
              roughness={0.45}
            />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function Deck({ textures, day }) {
  const width = CAMPFIRE_DECK.bounds.maxX - CAMPFIRE_DECK.bounds.minX;
  const depth = CAMPFIRE_DECK.bounds.maxZ - CAMPFIRE_DECK.bounds.minZ;
  const centerX = (CAMPFIRE_DECK.bounds.minX + CAMPFIRE_DECK.bounds.maxX) / 2;
  const centerZ = (CAMPFIRE_DECK.bounds.minZ + CAMPFIRE_DECK.bounds.maxZ) / 2;

  const oakMap = useMemo(() => {
    const clone = textures.get('oak').clone();
    clone.repeat.set(width / 2, depth / 2);
    clone.needsUpdate = true;
    return clone;
  }, [textures, width, depth]);

  const bulbs = useMemo(() => {
    const points = [];
    const a = new Vector3(STRING_LIGHT_POLES[0].position.x, STRING_LIGHT_POLES[0].height, STRING_LIGHT_POLES[0].position.z);
    const b = new Vector3(STRING_LIGHT_POLES[1].position.x, STRING_LIGHT_POLES[1].height, STRING_LIGHT_POLES[1].position.z);
    const c = new Vector3(STRING_LIGHT_POLES[2].position.x, STRING_LIGHT_POLES[2].height, STRING_LIGHT_POLES[2].position.z);

    for (const [from, to] of [
      [a, b],
      [a, c],
    ]) {
      for (let step = 1; step < 12; step += 1) {
        const t = step / 12;
        const point = from.clone().lerp(to, t);
        point.y -= Math.sin(t * Math.PI) * 0.35;
        points.push(point);
      }
    }

    return points;
  }, []);

  const bulbsRef = useRef(null);
  const supportsRef = useRef(null);
  const polesRef = useRef(null);
  useLayoutEffect(() => {
    const dummy = new Object3D();
    const mesh = bulbsRef.current;
    if (mesh) {
      bulbs.forEach((point, index) => {
        dummy.position.set(point.x, point.y, point.z);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(index, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    }
    const supportsMesh = supportsRef.current;
    if (supportsMesh) {
      CAMPFIRE_DECK.supports.forEach((support, index) => {
        dummy.position.set(
          support.position.x,
          (support.bottom + support.top) / 2,
          support.position.z
        );
        dummy.scale.set(1, support.top - support.bottom, 1);
        dummy.updateMatrix();
        supportsMesh.setMatrixAt(index, dummy.matrix);
      });
      supportsMesh.instanceMatrix.needsUpdate = true;
    }
    const polesMesh = polesRef.current;
    if (polesMesh) {
      STRING_LIGHT_POLES.forEach((pole, index) => {
        dummy.position.set(pole.position.x, pole.height / 2, pole.position.z);
        dummy.scale.set(1, pole.height, 1);
        dummy.updateMatrix();
        polesMesh.setMatrixAt(index, dummy.matrix);
      });
      polesMesh.instanceMatrix.needsUpdate = true;
    }
  }, [bulbs]);

  return (
    <group name="campfire_deck">
      <Campfire day={day} />
      <mesh
        position={[10.55, CAMPFIRE_DECK.floorLevel + 0.015, -8.18]}
        receiveShadow
        name="deck_entry_threshold"
      >
        <boxGeometry args={[2.5, 0.03, 0.55]} />
        <meshStandardMaterial color="#8d8b84" roughness={0.85} />
      </mesh>
      <mesh
        position={[centerX, CAMPFIRE_DECK.floorLevel - CAMPFIRE_DECK.deckHeight / 2, centerZ]}
        receiveShadow
        name="deck_slab"
      >
        <boxGeometry args={[width, CAMPFIRE_DECK.deckHeight, depth]} />
        <meshStandardMaterial
          map={oakMap}
          color={DECK_FINISH.color}
          roughness={FLOOR_MATERIALS.oak.roughness}
        />
      </mesh>
      <instancedMesh
        ref={supportsRef}
        args={[null, null, CAMPFIRE_DECK.supports.length]}
        castShadow
        name="deck_supports"
      >
        <boxGeometry args={[0.16, 1, 0.16]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.92} />
      </instancedMesh>
      <instancedMesh
        ref={polesRef}
        args={[null, null, STRING_LIGHT_POLES.length]}
        castShadow
        name="string_light_poles"
      >
        <cylinderGeometry args={[0.05, 0.07, 1, 8]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.9} />
      </instancedMesh>
      <instancedMesh ref={bulbsRef} args={[null, null, bulbs.length]} name="string_light_bulbs">
        <sphereGeometry args={[0.06, 8, 6]} />
        <meshStandardMaterial
          color={ACCENT_COLORS.amber}
          emissive={ACCENT_COLORS.amber}
          emissiveIntensity={0.9}
        />
      </instancedMesh>
    </group>
  );
}

function PondLife() {
  const lilyRef = useRef(null);
  const reedRef = useRef(null);
  const lilies = useMemo(
    () => [
      [-18.4, 0.03, 0.2],
      [-22.3, 0.03, 3.6],
      [-18.8, 0.03, 4.1],
      [-22.8, 0.03, -0.4],
      [-19.5, 0.03, -1.2],
    ],
    []
  );
  const reeds = useMemo(
    () => [
      [-16.4, 0.35, 1.2],
      [-16.6, 0.35, 1.45],
      [-24.4, 0.35, 2.8],
      [-24.2, 0.35, 3.05],
      [-17.2, 0.35, 4.8],
      [-23.6, 0.35, -1.1],
    ],
    []
  );

  useLayoutEffect(() => {
    const dummy = new Object3D();
    if (lilyRef.current) {
      lilies.forEach((pos, i) => {
        dummy.position.set(pos[0], pos[1], pos[2]);
        dummy.rotation.set(0, i * 1.1, 0);
        dummy.updateMatrix();
        lilyRef.current.setMatrixAt(i, dummy.matrix);
      });
      lilyRef.current.instanceMatrix.needsUpdate = true;
    }
    if (reedRef.current) {
      reeds.forEach((pos, i) => {
        dummy.position.set(pos[0], pos[1], pos[2]);
        dummy.rotation.set((i % 2) * 0.08, 0, (i % 3) * 0.06);
        dummy.updateMatrix();
        reedRef.current.setMatrixAt(i, dummy.matrix);
      });
      reedRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [lilies, reeds]);

  return (
    <group name="pond_environment">
      <instancedMesh ref={lilyRef} args={[null, null, lilies.length]} name="pond_lily_pads">
        <cylinderGeometry args={[0.32, 0.32, 0.02, 12]} />
        <meshStandardMaterial color="#4f8f5b" roughness={0.7} />
      </instancedMesh>
      <instancedMesh ref={reedRef} args={[null, null, reeds.length]} castShadow name="pond_reeds">
        <cylinderGeometry args={[0.025, 0.04, 0.85, 6]} />
        <meshStandardMaterial color="#5f7a44" roughness={0.85} />
      </instancedMesh>
      <group position={[-15.6, 0, 4.4]} rotation={[0, -0.55, 0]} name="pond_bench">
        <mesh position={[0, 0.38, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.4, 0.08, 0.45]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.timber} roughness={0.85} />
        </mesh>
        <mesh position={[-0.55, 0.19, 0]} castShadow>
          <boxGeometry args={[0.1, 0.38, 0.4]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.9} />
        </mesh>
        <mesh position={[0.55, 0.19, 0]} castShadow>
          <boxGeometry args={[0.1, 0.38, 0.4]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.9} />
        </mesh>
      </group>
    </group>
  );
}

export default function Campus({ day = null }) {
  const textures = useFloorTextures(FLOOR_MATERIALS);

  return (
    <group name="campus">
      <Sky day={day} />
      <Terrain />
      <Hills />
      <ApproachRoad />
      <EntrancePath />
      <Pond />
      <PondLife />
      <Bridge />
      <Landscaping />
      <LampPosts day={day} />
      <Deck textures={textures} day={day} />
      <DeckRailing />
      <PondEdge />
      <CampusLife day={day} />
    </group>
  );
}

Campus.propTypes = {
  day: PropTypes.object,
};

Sky.propTypes = {
  day: PropTypes.object,
};

LampPosts.propTypes = {
  day: PropTypes.object,
};

Campfire.propTypes = {
  day: PropTypes.object,
};

Deck.propTypes = {
  textures: PropTypes.object.isRequired,
  day: PropTypes.object,
};
