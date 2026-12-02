import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { CanvasTexture, SRGBColorSpace } from 'three';
import KenneyModel, { kenneyAsset } from './KenneyModel';
import { DECOR_ITEMS } from '../data/decor';
import { stations } from '../data/stations';
import { ACCENT_COLORS } from '../data/palette';
import { registerScreen, screenMaterials } from './screenRegistry';
import { useQueryFlag } from './useScrollProgress';
import { rgbStripAccent, serverLedIntensity } from '../ambient/scheduler';

const facingAngle = (facing) => Math.atan2(facing.x, facing.z);

const makeScreenTexture = (variant) => {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 80;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(0, 0, 128, 80);

  if (variant === 0) {
    // Code editor lines
    const widths = [64, 88, 52, 96, 72, 44, 84, 60];
    widths.forEach((w, i) => {
      ctx.fillStyle = i % 3 === 0 ? ACCENT_COLORS.amber : ACCENT_COLORS.teal;
      ctx.fillRect(10 + (i % 2) * 8, 10 + i * 8, w, 4);
    });
  } else if (variant === 1) {
    // Dashboard bars
    const heights = [26, 42, 34, 54, 46, 38];
    heights.forEach((h, i) => {
      ctx.fillStyle = i % 2 === 0 ? ACCENT_COLORS.teal : ACCENT_COLORS.amber;
      ctx.fillRect(14 + i * 18, 68 - h, 10, h);
    });
  } else {
    // Analytics cards + sparkline
    ctx.fillStyle = '#1e293b';
    ctx.fillRect(10, 10, 50, 24);
    ctx.fillRect(68, 10, 50, 24);
    ctx.fillStyle = ACCENT_COLORS.teal;
    ctx.fillRect(16, 18, 34, 6);
    ctx.fillStyle = ACCENT_COLORS.amber;
    ctx.fillRect(74, 18, 28, 6);
    ctx.fillStyle = ACCENT_COLORS.teal;
    ctx.fillRect(10, 44, 108, 24);
  }

  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};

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

  return (
    <mesh
      position={[item.position.x, item.position.y + item.size[1] / 2, item.position.z]}
      rotation={[0, item.rotation, 0]}
      castShadow
      receiveShadow
      name={`prop_${item.id}`}
    >
      <boxGeometry args={item.size} />
      <meshStandardMaterial
        ref={material}
        color={item.color}
        emissive={item.emissive ?? '#000000'}
        emissiveIntensity={item.emissive ? 1.1 : 0}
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
  const screenTexture = useMemo(() => {
    const hash = station.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return makeScreenTexture(hash % 3);
  }, [station.id]);

  useEffect(() => () => screenTexture.dispose(), [screenTexture]);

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
                map={screenTexture}
                emissiveMap={screenTexture}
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
  useFrame((state) => {
    const time = state.clock.elapsedTime;

    for (const material of screenMaterials) {
      const flicker = 0.82 + Math.sin(time * 7.3 + material.id * 0.7) * 0.06 + Math.sin(time * 2.1) * 0.05;
      material.emissiveIntensity = flicker;
    }
  });

  return null;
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
