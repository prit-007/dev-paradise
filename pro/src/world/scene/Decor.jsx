import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import KenneyModel, { kenneyAsset } from './KenneyModel';
import { DECOR_ITEMS } from '../data/decor';
import { stations } from '../data/stations';
import { ACCENT_COLORS, NEUTRAL_COLORS } from '../data/palette';
import { registerScreen, screenMaterials } from './screenRegistry';
import { useQueryFlag } from './useScrollProgress';
import { rgbStripAccent, serverLedIntensity } from '../ambient/scheduler';
import { updateScene } from '../ui/sceneStore';

const facingAngle = (facing) => Math.atan2(facing.x, facing.z);

const drawScreenFrame = (ctx, variant, phase) => {
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 80);

  if (variant === 0) {
    // Scrolling code editor lines + blinking cursor
    const shift = Math.floor(phase * 3) % 8;
    const widths = [64, 88, 52, 96, 72, 44, 84, 60];
    widths.forEach((w, i) => {
      const idx = (i + shift) % widths.length;
      ctx.fillStyle = idx % 3 === 0 ? ACCENT_COLORS.amber : ACCENT_COLORS.teal;
      ctx.fillRect(10 + (idx % 2) * 8, 10 + i * 8, widths[idx], 4);
    });
    if (Math.floor(phase * 2) % 2 === 0) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(10, 66, 6, 6);
    }
  } else if (variant === 1) {
    // Animated dashboard bars
    const baseHeights = [26, 42, 34, 54, 46, 38];
    baseHeights.forEach((h, i) => {
      const wave = Math.round(Math.sin(phase * 2.5 + i * 0.9) * 10);
      const barH = Math.max(12, Math.min(60, h + wave));
      ctx.fillStyle = i % 2 === 0 ? ACCENT_COLORS.teal : ACCENT_COLORS.amber;
      ctx.fillRect(14 + i * 18, 70 - barH, 10, barH);
    });
  } else {
    // Analytics cards + moving telemetry wave
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(10, 8, 50, 22);
    ctx.fillRect(68, 8, 50, 22);
    ctx.fillStyle = ACCENT_COLORS.teal;
    ctx.fillRect(14, 16, 28 + Math.round(Math.sin(phase * 2) * 8), 6);
    ctx.fillStyle = ACCENT_COLORS.amber;
    ctx.fillRect(72, 16, 24 + Math.round(Math.cos(phase * 2) * 8), 6);
    ctx.strokeStyle = ACCENT_COLORS.teal;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    for (let x = 10; x <= 118; x += 6) {
      const y = 54 + Math.sin(x * 0.14 + phase * 3.5) * 10;
      if (x === 10) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
};

const sharedScreens = [0, 1, 2].map((variant) => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    drawScreenFrame(ctx, variant, 0);
  }
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return { canvas, texture, variant };
});

const makeSignTexture = (text) => {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 256;
  const context = canvas.getContext('2d');

  context.fillStyle = '#0b1118';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.font = '700 84px system-ui, -apple-system, Segoe UI, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = ACCENT_COLORS.teal;
  context.fillText(text, canvas.width / 2, canvas.height / 2 + 4);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;

  return texture;
};

const makeWelcomeMatTexture = (text) => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');

  context.fillStyle = '#3c434d';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.strokeStyle = ACCENT_COLORS.amber;
  context.lineWidth = 12;
  context.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);
  context.font = '700 64px system-ui, -apple-system, Segoe UI, sans-serif';
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.fillStyle = ACCENT_COLORS.teal;
  context.fillText(text, canvas.width / 2, canvas.height / 2 + 2);

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  texture.anisotropy = 4;

  return texture;
};

function WelcomeMatProp({ item }) {
  const texture = useMemo(() => makeWelcomeMatTexture(item.text ?? 'WELCOME'), [item.text]);

  return (
    <mesh
      position={[item.position.x, item.position.y, item.position.z]}
      rotation={[-Math.PI / 2, 0, item.rotation]}
      receiveShadow
      name={`prop_${item.id}`}
    >
      <planeGeometry args={[item.size[0], item.size[2]]} />
      <meshStandardMaterial map={texture} roughness={0.92} />
    </mesh>
  );
}

function BoxProp({ item, band = 'day' }) {
  const material = useRef(null);

  useEffect(() => {
    if (!material.current || !item.emissive) {
      return undefined;
    }

    return registerScreen(material.current);
  }, [item.emissive]);

  useFrame((state) => {
    if (!material.current || item.type !== 'rgb_strip') {
      return;
    }

    const accent = rgbStripAccent(state.clock.elapsedTime, band);
    material.current.color.set(accent.primary);
    material.current.emissive.set(accent.primary);
    material.current.emissiveIntensity = accent.intensity;
  });

  const opensContact =
    item.id === 'entrance_counter' ||
    item.id === 'entrance_sign' ||
    item.id === 'entrance_counter_top' ||
    item.id === 'entrance_radio';
  const opensProjects =
    item.id === 'communications_board' ||
    item.id === 'communications_screen' ||
    item.id === 'cofounder_monitor_wall' ||
    item.id === 'entrance_projector';

  const handleItemClick = opensContact
    ? (event) => {
        event.stopPropagation();
        updateScene({ activeModal: 'contact', selectedCharacter: null, hoveredCharacter: null });
      }
    : opensProjects
    ? (event) => {
        event.stopPropagation();
        updateScene({ activeModal: 'projects', selectedCharacter: null, hoveredCharacter: null });
      }
    : undefined;

  const isDisplayScreen =
    item.type === 'stage_screen' || item.type === 'monitor_wall' || item.type === 'laptop';
  const displayTexture = isDisplayScreen
    ? sharedScreens[item.id.length % sharedScreens.length].texture
    : null;

  return (
    <mesh
      position={[item.position.x, item.position.y + item.size[1] / 2, item.position.z]}
      rotation={[0, item.rotation, 0]}
      castShadow
      receiveShadow
      onClick={handleItemClick}
      onPointerOver={
        handleItemClick
          ? (event) => {
              event.stopPropagation();
              document.body.style.cursor = 'pointer';
            }
          : undefined
      }
      onPointerOut={
        handleItemClick
          ? () => {
              document.body.style.cursor = '';
            }
          : undefined
      }
      name={`prop_${item.id}`}
    >
      <boxGeometry args={item.size} />
      <meshStandardMaterial
        ref={material}
        color={displayTexture ? '#ffffff' : item.color}
        map={displayTexture}
        emissiveMap={displayTexture}
        emissive={displayTexture ? '#ffffff' : item.emissive ?? '#000000'}
        emissiveIntensity={item.emissive ? 1.05 : 0}
        roughness={0.72}
      />
    </mesh>
  );
}

function SignProp({ item }) {
  const texture = useMemo(() => makeSignTexture(item.text ?? ''), [item.text]);

  return (
    <group
      position={[item.position.x, item.position.y, item.position.z]}
      rotation={[0, item.rotation, 0]}
      name={`prop_${item.id}`}
    >
      <mesh castShadow receiveShadow>
        <boxGeometry args={item.size} />
        <meshStandardMaterial color={item.color} roughness={0.7} />
      </mesh>
      <mesh position={[0, 0, item.size[2] / 2 + 0.01]} name={`prop_${item.id}_face`}>
        <planeGeometry args={[item.size[0] * 0.96, item.size[1] * 0.86]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive={ACCENT_COLORS.teal}
          emissiveIntensity={0.9}
          roughness={0.4}
        />
      </mesh>
    </group>
  );
}

function ServerRackProp({ item }) {
  const [width, height, depth] = item.size;
  const ledRefs = useRef([]);
  const leds = useMemo(() => {
    const cells = [];

    for (let row = 0; row < 6; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        cells.push({
          id: `${item.id}_led_${row}_${column}`,
          row,
          column,
          position: [
            -width * 0.24 + column * width * 0.24,
            height * 0.16 + row * (height * 0.13),
            depth / 2 + 0.015,
          ],
          color: (row + column) % 3 === 0 ? ACCENT_COLORS.amber : ACCENT_COLORS.teal,
        });
      }
    }

    return cells;
  }, [item.id, width, height, depth]);

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    for (let index = 0; index < leds.length; index += 1) {
      const mat = ledRefs.current[index];
      if (!mat) {
        continue;
      }
      const { row, column } = leds[index];
      mat.emissiveIntensity = serverLedIntensity(time, row, column);
    }
  });

  return (
    <group
      position={[item.position.x, item.position.y, item.position.z]}
      rotation={[0, item.rotation, 0]}
      name={`prop_${item.id}`}
    >
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={item.color} roughness={0.5} metalness={0.35} />
      </mesh>
      <mesh position={[0, height * 0.55, depth / 2 + 0.012]}>
        <planeGeometry args={[width * 0.86, height * 0.12]} />
        <meshStandardMaterial
          color="#475569"
          emissive={ACCENT_COLORS.teal}
          emissiveIntensity={0.45}
          roughness={0.5}
        />
      </mesh>
      <pointLight
        position={[0, height * 0.65, depth / 2 + 0.5]}
        color={ACCENT_COLORS.teal}
        intensity={0.55}
        distance={4.5}
        decay={2}
      />
      {leds.map((led, index) => (
        <mesh key={led.id} position={led.position} name={led.id}>
          <boxGeometry args={[0.05, 0.05, 0.02]} />
          <meshStandardMaterial
            ref={(el) => {
              ledRefs.current[index] = el;
            }}
            color={led.color}
            emissive={led.color}
            emissiveIntensity={1.6}
            roughness={0.4}
          />
        </mesh>
      ))}
    </group>
  );
}

function CoolingUnitProp({ item }) {
  const [width, height, depth] = item.size;

  return (
    <group
      position={[item.position.x, item.position.y, item.position.z]}
      rotation={[0, item.rotation, 0]}
      name={`prop_${item.id}`}
    >
      <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[width, height, depth]} />
        <meshStandardMaterial color={item.color} roughness={0.45} metalness={0.4} />
      </mesh>
      {[-0.3, -0.1, 0.1, 0.3].map((offset) => (
        <mesh key={offset} position={[offset * width, height * 0.55, depth / 2 + 0.01]}>
          <boxGeometry args={[0.05, height * 0.5, 0.02]} />
          <meshStandardMaterial color="#4a545f" roughness={0.6} />
        </mesh>
      ))}
      <mesh position={[0, height * 0.86, depth / 2 + 0.02]}>
        <boxGeometry args={[0.16, 0.06, 0.02]} />
        <meshStandardMaterial
          color={ACCENT_COLORS.teal}
          emissive={ACCENT_COLORS.teal}
          emissiveIntensity={1.4}
        />
      </mesh>
    </group>
  );
}

function DecorProp({ item, band }) {
  if (item.type === 'sign') {
    return <SignProp item={item} />;
  }

  if (item.type === 'welcome_mat') {
    return <WelcomeMatProp item={item} />;
  }

  if (item.type === 'server_rack') {
    return <ServerRackProp item={item} />;
  }

  if (item.type === 'cooling_unit') {
    return <CoolingUnitProp item={item} />;
  }

  if (item.asset) {
    const entry = kenneyAsset(item.asset, 'furniture') ?? kenneyAsset(item.asset, 'nature');
    const naturalHeight = entry ? entry.size[1] * entry.scale : 1;
    const fit = naturalHeight > 0 ? item.size[1] / naturalHeight : 1;

    return (
      <KenneyModel
        asset={item.asset}
        position={[item.position.x, item.position.y, item.position.z]}
        rotation={item.rotation}
        scale={item.scale * fit}
        color={item.color}
        name={`prop_${item.id}`}
      />
    );
  }

  return <BoxProp item={item} band={band} />;
}

function StationFurniture({ station, showHelpers }) {
  const angle = facingAngle(station.facing);
  const { desk, chair, monitor } = station.furniture;

  const deskPosition = useMemo(
    () => [
      station.position.x - station.facing.x * desk.distance,
      desk.height ?? 0,
      station.position.z - station.facing.z * desk.distance,
    ],
    [station, desk.distance, desk.height]
  );

  const monitorPosition = useMemo(
    () => [
      station.position.x - station.facing.x * monitor.distance,
      monitor.height,
      station.position.z - station.facing.z * monitor.distance,
    ],
    [station, monitor.distance, monitor.height]
  );

  const screenMaterial = useRef(null);
  const baseScreenIndex = useMemo(() => {
    const hash = station.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return hash % sharedScreens.length;
  }, [station.id]);

  useEffect(() => {
    if (!screenMaterial.current) {
      return undefined;
    }

    return registerScreen(screenMaterial.current);
  }, []);

  const monitorOffsets = monitor.dual ? [-0.28, 0.28] : [0];

  return (
    <group name={`station_${station.id}`}>
      {station.occupant ? (
        <KenneyModel
          asset={desk.asset}
          position={deskPosition}
          rotation={angle}
          color={desk.color}
          name={`desk_${station.id}`}
        />
      ) : null}
      {station.posture === 'seated' ? (
        <KenneyModel
          asset={chair.asset}
          position={[station.position.x, 0, station.position.z]}
          rotation={angle + Math.PI}
          color={chair.color}
          name={`chair_${station.id}`}
        />
      ) : null}
      {station.occupant
        ? monitorOffsets.map((offset, index) => {
        const perpX = station.facing.z * offset;
        const perpZ = -station.facing.x * offset;
        const pos = [monitorPosition[0] + perpX, monitorPosition[1], monitorPosition[2] + perpZ];
        const suffix = index === 0 ? '' : `_${index + 1}`;

        return (
          <group key={index}>
            <KenneyModel
              asset={monitor.asset}
              position={pos}
              rotation={angle + Math.PI}
              scale={1.2}
              color={monitor.color}
              name={`monitor_${station.id}${suffix}`}
            />
            <mesh
              position={[
                pos[0] + station.facing.x * 0.06,
                pos[1] + 0.19,
                pos[2] + station.facing.z * 0.06,
              ]}
              rotation={[0, angle, 0]}
              name={`screen_${station.id}${suffix}`}
            >
              <planeGeometry args={[0.54, 0.32]} />
              <meshStandardMaterial
                ref={index === 0 ? screenMaterial : undefined}
                color="#ffffff"
                map={sharedScreens[(baseScreenIndex + index) % sharedScreens.length].texture}
                emissiveMap={sharedScreens[(baseScreenIndex + index) % sharedScreens.length].texture}
                emissive="#ffffff"
                emissiveIntensity={0.85}
                roughness={0.25}
              />
            </mesh>
          </group>
        );
        })
        : null}
      {showHelpers ? (
        <mesh
          position={[
            station.position.x + station.facing.x * 1.15,
            0.03,
            station.position.z + station.facing.z * 1.15,
          ]}
          rotation={[-Math.PI / 2, 0, -angle + Math.PI]}
          name={`helper_facing_arrow_${station.id}`}
        >
          <coneGeometry args={[0.17, 0.34, 3]} />
          <meshBasicMaterial color={station.furniture.facingArrow.color} toneMapped={false} />
        </mesh>
      ) : null}
    </group>
  );
}

function ScreenFlicker() {
  const lastDrawRef = useRef(-1);

  useFrame((state) => {
    const time = state.clock.elapsedTime;

    for (const material of screenMaterials) {
      const flicker = 0.82 + Math.sin(time * 7.3 + material.id * 0.7) * 0.06 + Math.sin(time * 2.1) * 0.05;
      material.emissiveIntensity = flicker;
    }

    if (time - lastDrawRef.current >= 0.12) {
      lastDrawRef.current = time;
      for (const entry of sharedScreens) {
        const ctx = entry.canvas.getContext('2d');
        if (ctx) {
          drawScreenFrame(ctx, entry.variant, time);
          entry.texture.needsUpdate = true;
        }
      }
    }
  });

  return null;
}

const PHOTO_FRAMES = [
  {
    id: 'rajvi',
    pos: [-9.4, 2.0, -7.75],
    rotY: 0,
    name: 'Rajvi Adesara',
    role: 'Team Lead & Strategy',
    bio: 'Pristine architecture & calm leadership.',
    accent: '#c4b5fd',
    motif: 'roadmap',
  },
  {
    id: 'meet',
    pos: [-4.5, 2.0, -7.75],
    rotY: 0,
    name: 'Meet Parekh',
    role: 'Creative & Visual Craft',
    bio: 'Color, sketching & guitar grooves.',
    accent: '#fda4af',
    motif: 'palette',
  },
  {
    id: 'vivek',
    pos: [0.4, 2.0, -7.75],
    rotY: 0,
    name: 'Vivek Khunt',
    role: 'Senior Backend Systems',
    bio: 'High-throughput cloud & clean code.',
    accent: '#7dd3fc',
    motif: 'nodes',
  },
  {
    id: 'bhargav',
    pos: [6.9, 2.0, -7.75],
    rotY: 0,
    name: 'Bhargav Bhagiya',
    role: 'Server & Infra Ops',
    bio: 'Racks online & clapbox rhythms.',
    accent: '#6ee7b7',
    motif: 'rack',
  },
  {
    id: 'nilay',
    pos: [-11.75, 2.0, 5.2],
    rotY: Math.PI / 2,
    name: 'Nilay Dhandhukiya',
    role: 'AI & Research Lab',
    bio: 'Deep research & neural experiments.',
    accent: '#67e8f9',
    motif: 'neural',
  },
  {
    id: 'prit',
    pos: [1.3, 1.85, 5.6],
    rotY: Math.PI / 2,
    name: 'Prit Vasani',
    role: 'Co-Founder & Tech',
    bio: 'Sound, lights & full-stack systems.',
    accent: '#f9a8d4',
    motif: 'circuit',
  },
  {
    id: 'samarth',
    pos: [11.75, 1.9, 4.6],
    rotY: -Math.PI / 2,
    name: 'Samarth Mehta',
    role: 'Comms & Storytelling',
    bio: 'Product demos & campfire acoustics.',
    accent: '#fbbf24',
    motif: 'wave',
  },
];

const makeFrameTexture = (frame) => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 192;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(0, 0, 256, 192);
  ctx.strokeStyle = frame.accent;
  ctx.lineWidth = 8;
  ctx.strokeRect(4, 4, 248, 184);

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 20px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(frame.name, 128, 38);

  ctx.fillStyle = frame.accent;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText(frame.role, 128, 60);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '12px sans-serif';
  ctx.fillText(frame.bio, 128, 86);

  if (frame.motif === 'neural' || frame.motif === 'nodes') {
    ctx.strokeStyle = frame.accent;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(64, 134);
    ctx.lineTo(128, 118);
    ctx.lineTo(192, 140);
    ctx.stroke();
    ctx.fillStyle = frame.accent;
    [
      [64, 134],
      [128, 118],
      [192, 140],
    ].forEach(([cx, cy]) => {
      ctx.beginPath();
      ctx.arc(cx, cy, 9, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (frame.motif === 'palette') {
    ['#f43f5e', '#3fb8ad', '#f0a44a', '#a78bfa'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(44 + i * 44, 112, 32, 42);
    });
  } else {
    ctx.fillStyle = frame.accent;
    ctx.fillRect(46, 116, 164, 12);
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(66, 140, 124, 10);
  }

  const tex = new CanvasTexture(canvas);
  tex.colorSpace = SRGBColorSpace;
  return tex;
};

function AiLabHolo() {
  const ringRef = useRef(null);
  const coreRef = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 1.1;
      ringRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.9) * 0.25;
    }
    if (coreRef.current) {
      coreRef.current.rotation.y = t * 0.9;
      coreRef.current.position.y = 1.25 + Math.sin(t * 2.2) * 0.06;
    }
  });

  return (
    <group position={[-11.1, 0, 6.4]} name="nilay_ai_holo">
      <mesh position={[0, 0.45, 0]} castShadow receiveShadow name="ai_holo_pedestal">
        <cylinderGeometry args={[0.32, 0.38, 0.9, 14]} />
        <meshStandardMaterial color="#39424e" roughness={0.5} metalness={0.3} />
      </mesh>
      <mesh ref={ringRef} position={[0, 1.25, 0]} name="ai_holo_ring">
        <torusGeometry args={[0.32, 0.02, 8, 24]} />
        <meshStandardMaterial
          color={ACCENT_COLORS.teal}
          emissive={ACCENT_COLORS.teal}
          emissiveIntensity={1.25}
        />
      </mesh>
      <mesh ref={coreRef} position={[0, 1.25, 0]} name="ai_holo_core">
        <octahedronGeometry args={[0.16, 0]} />
        <meshStandardMaterial
          color="#67e8f9"
          emissive={ACCENT_COLORS.teal}
          emissiveIntensity={1.1}
          wireframe
        />
      </mesh>
    </group>
  );
}

function StationPhotoFrames() {
  const frames = useMemo(
    () =>
      PHOTO_FRAMES.map((frame) => ({
        ...frame,
        texture: makeFrameTexture(frame),
      })),
    []
  );

  useEffect(
    () => () => {
      frames.forEach((f) => f.texture.dispose());
    },
    [frames]
  );

  return (
    <group name="station_photo_frames">
      {frames.map((frame) => (
        <mesh
          key={frame.id}
          position={frame.pos}
          rotation={[0, frame.rotY, 0]}
          name={`photo_frame_${frame.id}`}
        >
          <planeGeometry args={[0.82, 0.62]} />
          <meshStandardMaterial map={frame.texture} roughness={0.55} />
        </mesh>
      ))}
    </group>
  );
}

function CreativeAndEngineeringPersonality() {
  return (
    <group name="station_personality_props">
      {/* Meet's Artist Easel & Canvas in Creative Corner */}
      <group position={[-5.95, 0, -5.2]} rotation={[0, 0.55, 0]} name="meet_studio_easel">
        <mesh position={[0, 0.72, 0]} rotation={[-0.18, 0, 0]} castShadow name="easel_board">
          <boxGeometry args={[0.62, 0.8, 0.04]} />
          <meshStandardMaterial color="#f1f5f9" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.74, 0.025]} rotation={[-0.18, 0, 0]} name="easel_art_strip">
          <boxGeometry args={[0.46, 0.56, 0.01]} />
          <meshStandardMaterial color="#fda4af" roughness={0.5} />
        </mesh>
        <mesh position={[0, 0.36, -0.08]} castShadow name="easel_stand">
          <boxGeometry args={[0.08, 0.72, 0.08]} />
          <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.85} />
        </mesh>
      </group>

      {/* Vivek's Engineering Debug Tower & Coffee Mug */}
      <group position={[1.55, 0, -4.6]} name="vivek_debug_tower">
        <mesh position={[0, 0.32, 0]} castShadow receiveShadow name="debug_tower_case">
          <boxGeometry args={[0.32, 0.64, 0.44]} />
          <meshStandardMaterial color="#39424e" roughness={0.55} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0.48, 0.225]} name="debug_tower_led">
          <boxGeometry args={[0.2, 0.04, 0.01]} />
          <meshStandardMaterial
            color={ACCENT_COLORS.teal}
            emissive={ACCENT_COLORS.teal}
            emissiveIntensity={1.1}
          />
        </mesh>
      </group>
    </group>
  );
}

function CentralTableProps() {
  return (
    <group position={[0, 0.82, 0]} name="central_table_props">
      <mesh position={[0.45, 0.06, 0.18]} castShadow name="central_mug_a">
        <cylinderGeometry args={[0.055, 0.045, 0.12, 10]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.45} />
      </mesh>
      <mesh position={[-0.15, 0.06, -0.22]} castShadow name="central_mug_b">
        <cylinderGeometry args={[0.055, 0.045, 0.12, 10]} />
        <meshStandardMaterial color={ACCENT_COLORS.teal} roughness={0.45} />
      </mesh>
      <mesh position={[0.85, 0.015, -0.14]} rotation={[0, 0.28, 0]} castShadow name="central_notebook">
        <boxGeometry args={[0.28, 0.03, 0.2]} />
        <meshStandardMaterial color="#334155" roughness={0.7} />
      </mesh>
      <mesh position={[0.85, 0.032, -0.14]} rotation={[0, 0.28, 0]} name="central_notebook_page">
        <boxGeometry args={[0.24, 0.008, 0.17]} />
        <meshStandardMaterial color="#f1f5f9" roughness={0.8} />
      </mesh>
      <mesh position={[-0.98, 0.11, -0.22]} castShadow name="central_bottle">
        <cylinderGeometry args={[0.045, 0.05, 0.22, 10]} />
        <meshStandardMaterial color="#64748b" roughness={0.35} metalness={0.3} />
      </mesh>
    </group>
  );
}

export default function Decor({ band = 'day' }) {
  const showHelpers = useQueryFlag('debug');

  return (
    <group name="decor">
      <ScreenFlicker />
      <CentralTableProps />
      <CreativeAndEngineeringPersonality />
      <AiLabHolo />
      <StationPhotoFrames />
      {DECOR_ITEMS.map((item) => (
        <DecorProp key={item.id} item={item} band={band} />
      ))}
      {stations.map((station) => (
        <StationFurniture key={station.id} station={station} showHelpers={showHelpers} />
      ))}
    </group>
  );
}

BoxProp.propTypes = {
  item: PropTypes.object.isRequired,
  band: PropTypes.string,
};

SignProp.propTypes = {
  item: PropTypes.object.isRequired,
};

WelcomeMatProp.propTypes = {
  item: PropTypes.object.isRequired,
};

ServerRackProp.propTypes = {
  item: PropTypes.object.isRequired,
};

CoolingUnitProp.propTypes = {
  item: PropTypes.object.isRequired,
};

DecorProp.propTypes = {
  item: PropTypes.object.isRequired,
  band: PropTypes.string,
};

StationFurniture.propTypes = {
  station: PropTypes.object.isRequired,
  showHelpers: PropTypes.bool,
};

Decor.propTypes = {
  band: PropTypes.string,
};
