import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D } from 'three';
import { ACCENT_COLORS, NEUTRAL_COLORS } from '../data/palette';
import { POND, ROAD, campusHeight } from '../data/campus';
import { useSceneState } from '../ui/sceneStore';

const GROVE_TREES = [
  [-28, -14, 1.15],
  [-26, -6, 0.95],
  [-29, 4, 1.25],
  [-27, 13, 1.05],
  [-22, -16, 1.1],
  [-15, -18, 1.0],
  [-8, -19, 1.2],
  [2, -19, 0.95],
  [20, -16, 1.15],
  [25, -10, 1.25],
  [27, -2, 1.0],
  [26, 7, 1.15],
  [24, 15, 0.95],
  [18, 17, 1.1],
  [-18, 17, 1.05],
  [-34, 18, 1.2],
  [34, 18, 1.15],
  [-32, -22, 1.3],
  [32, -22, 1.25],
  [0, 32, 1.1],
];

const PARKED_CARS = [
  { x: -11.8, z: 20.9, rot: 0.04, color: '#3b82f6' },
  { x: -15.4, z: 20.9, rot: -0.03, color: '#e11d48' },
];

const PASSING_CARS = [
  { laneZ: 23.0, dir: 1, startX: -70, speed: 7.5, color: '#14b8a6' },
  { laneZ: 23.0, dir: 1, startX: 10, speed: 7.5, color: '#f59e0b' },
  { laneZ: 26.2, dir: -1, startX: 65, speed: 7.0, color: '#6366f1' },
  { laneZ: 26.2, dir: -1, startX: -15, speed: 7.0, color: '#ec4899' },
];

const TRAFFIC_LIGHTS = [
  { x: -13.5, z: ROAD.z - ROAD.depth / 2 - 0.55, rot: 0 },
  { x: 13.5, z: ROAD.z + ROAD.depth / 2 + 0.55, rot: Math.PI },
];

const VISITORS_AND_PEDESTRIANS = [
  { id: 'office_visitor_1', x: -5.4, z: 3.4, rot: -0.8, shirt: '#38bdf8', mode: 'idle' },
  { id: 'office_visitor_2', x: 0.4, z: 6.1, rot: 2.3, shirt: '#f472b6', mode: 'idle' },
  { id: 'outside_pedestrian_1', x: -8, z: 19.6, dir: 1, range: 12, speed: 1.1, shirt: '#fbbf24', mode: 'walk' },
  { id: 'outside_pedestrian_2', x: 12, z: 19.8, dir: -1, range: 10, speed: 0.95, shirt: '#34d399', mode: 'walk' },
  { id: 'outside_pedestrian_3', x: -15.2, z: 4.2, dir: 1, range: 3.2, speed: 0.7, shirt: '#a78bfa', mode: 'walk_z' },
];

function getSignalPhase(elapsed) {
  const cycle = elapsed % 20;
  if (cycle < 11) return 'green';
  if (cycle < 13) return 'amber';
  return 'red';
}

export default function CampusLife() {
  const { paused, reducedMotion } = useSceneState();

  const trunksRef = useRef(null);
  const canopiesRef = useRef(null);
  const carBodiesRef = useRef(null);
  const carCabinsRef = useRef(null);
  const carWheelsRef = useRef(null);
  const trafficPolesRef = useRef(null);
  const redLightMatRef = useRef(null);
  const amberLightMatRef = useRef(null);
  const greenLightMatRef = useRef(null);
  const peopleTorsosRef = useRef(null);
  const peopleHeadsRef = useRef(null);
  const duckRef = useRef(null);
  const dogRef = useRef(null);
  const birdsRef = useRef(null);

  const dummy = useMemo(() => new Object3D(), []);
  const carXsRef = useRef(PASSING_CARS.map((c) => c.startX));

  useEffect(() => {
    const color = new Color();

    if (trunksRef.current && canopiesRef.current) {
      GROVE_TREES.forEach(([x, z, scale], i) => {
        const y = campusHeight(x, z);
        dummy.position.set(x, y + 0.85 * scale, z);
        dummy.rotation.set(0, (i * 0.9) % (Math.PI * 2), 0);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        trunksRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(x, y + 2.35 * scale, z);
        dummy.scale.set(scale, scale, scale);
        dummy.updateMatrix();
        canopiesRef.current.setMatrixAt(i, dummy.matrix);
        canopiesRef.current.setColorAt(
          i,
          color.set(i % 2 === 0 ? ACCENT_COLORS.foliage : '#6f9c74')
        );
      });
      trunksRef.current.instanceMatrix.needsUpdate = true;
      canopiesRef.current.instanceMatrix.needsUpdate = true;
      if (canopiesRef.current.instanceColor) {
        canopiesRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (trafficPolesRef.current) {
      TRAFFIC_LIGHTS.forEach((tl, i) => {
        const y = campusHeight(tl.x, tl.z);
        dummy.position.set(tl.x, y + 1.9, tl.z);
        dummy.rotation.set(0, tl.rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        trafficPolesRef.current.setMatrixAt(i, dummy.matrix);
      });
      trafficPolesRef.current.instanceMatrix.needsUpdate = true;
    }

    if (carBodiesRef.current) {
      const allCars = [...PARKED_CARS, ...PASSING_CARS];
      allCars.forEach((car, i) => {
        carBodiesRef.current.setColorAt(i, color.set(car.color));
      });
      if (carBodiesRef.current.instanceColor) {
        carBodiesRef.current.instanceColor.needsUpdate = true;
      }
    }

    if (peopleTorsosRef.current) {
      VISITORS_AND_PEDESTRIANS.forEach((person, i) => {
        peopleTorsosRef.current.setColorAt(i, color.set(person.shirt));
      });
      if (peopleTorsosRef.current.instanceColor) {
        peopleTorsosRef.current.instanceColor.needsUpdate = true;
      }
    }
  }, [dummy]);

  useFrame((state, delta) => {
    const dt = paused || reducedMotion ? 0 : Math.min(delta, 0.08);
    const t = state.clock.elapsedTime;
    const signal = getSignalPhase(t);

    if (redLightMatRef.current && amberLightMatRef.current && greenLightMatRef.current) {
      redLightMatRef.current.emissiveIntensity = signal === 'red' ? 2.4 : 0.15;
      amberLightMatRef.current.emissiveIntensity = signal === 'amber' ? 2.4 : 0.15;
      greenLightMatRef.current.emissiveIntensity = signal === 'green' ? 2.2 : 0.15;
    }

    // Update parked + passing traffic cars
    if (carBodiesRef.current && carCabinsRef.current && carWheelsRef.current) {
      const allCars = [
        ...PARKED_CARS.map((c) => ({ ...c, x: c.x, z: c.z, rot: c.rot })),
        ...PASSING_CARS.map((car, idx) => {
          let x = carXsRef.current[idx];
          const stopLine = car.dir > 0 ? -16.5 : 16.5;
          const approachingStop =
            signal !== 'green' &&
            ((car.dir > 0 && x < stopLine && x > stopLine - 10) ||
              (car.dir < 0 && x > stopLine && x < stopLine + 10));

          if (!approachingStop) {
            x += car.dir * car.speed * dt;
            if (x > 95) x = -95;
            if (x < -95) x = 95;
            carXsRef.current[idx] = x;
          }

          return {
            x,
            z: car.laneZ,
            rot: car.dir > 0 ? 0 : Math.PI,
          };
        }),
      ];

      allCars.forEach((car, i) => {
        dummy.position.set(car.x, 0.42, car.z);
        dummy.rotation.set(0, car.rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        carBodiesRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(car.x, 0.9, car.z);
        dummy.rotation.set(0, car.rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        carCabinsRef.current.setMatrixAt(i, dummy.matrix);

        const wheelOffsets = [
          [-0.95, 0.24, -0.78],
          [0.95, 0.24, -0.78],
          [-0.95, 0.24, 0.78],
          [0.95, 0.24, 0.78],
        ];
        const cos = Math.cos(car.rot);
        const sin = Math.sin(car.rot);
        wheelOffsets.forEach(([wx, wy, wz], wIdx) => {
          dummy.position.set(car.x + wx * cos - wz * sin, wy, car.z + wx * sin + wz * cos);
          dummy.rotation.set(Math.PI / 2, 0, -car.rot);
          dummy.scale.set(1, 1, 1);
          dummy.updateMatrix();
          carWheelsRef.current.setMatrixAt(i * 4 + wIdx, dummy.matrix);
        });
      });

      carBodiesRef.current.instanceMatrix.needsUpdate = true;
      carCabinsRef.current.instanceMatrix.needsUpdate = true;
      carWheelsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update office visitors & outside pedestrians
    if (peopleTorsosRef.current && peopleHeadsRef.current) {
      VISITORS_AND_PEDESTRIANS.forEach((person, i) => {
        let px = person.x;
        let pz = person.z;
        let rot = person.rot ?? 0;
        let bob = 0;

        if (!paused && !reducedMotion && person.mode !== 'idle') {
          const swing = Math.sin(t * person.speed * 0.28 + i * 1.9);
          const dirSign = Math.cos(t * person.speed * 0.28 + i * 1.9) >= 0 ? 1 : -1;
          bob = Math.abs(Math.sin(t * 5.2 + i)) * 0.04;
          if (person.mode === 'walk') {
            px += swing * person.range;
            rot = dirSign > 0 ? Math.PI / 2 : -Math.PI / 2;
          } else if (person.mode === 'walk_z') {
            pz += swing * person.range;
            rot = dirSign > 0 ? 0 : Math.PI;
          }
        } else if (!paused && !reducedMotion) {
          bob = Math.sin(t * 1.8 + i) * 0.015;
          rot += Math.sin(t * 0.6 + i) * 0.12;
        }

        const groundY = Math.max(0, campusHeight(px, pz));
        dummy.position.set(px, groundY + 0.72 + bob, pz);
        dummy.rotation.set(0, rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        peopleTorsosRef.current.setMatrixAt(i, dummy.matrix);

        dummy.position.set(px, groundY + 1.38 + bob, pz);
        dummy.rotation.set(0, rot, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        peopleHeadsRef.current.setMatrixAt(i, dummy.matrix);
      });
      peopleTorsosRef.current.instanceMatrix.needsUpdate = true;
      peopleHeadsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Pond duck swimming in figure-8
    if (duckRef.current) {
      const a = (paused || reducedMotion ? 0 : t) * 0.42;
      const dx = POND.center.x + Math.sin(a) * 1.75;
      const dz = POND.center.z + Math.sin(a * 2) * 1.05;
      const vx = Math.cos(a) * 1.75;
      const vz = Math.cos(a * 2) * 2.1;
      duckRef.current.position.set(dx, 0.08 + Math.sin(t * 3.1) * 0.015, dz);
      duckRef.current.rotation.y = Math.atan2(vx, vz);
    }

    // Campus dog trotting near lawn/campfire edge
    if (dogRef.current) {
      const a = (paused || reducedMotion ? 0 : t) * 0.35;
      const dx = 14.5 + Math.cos(a) * 2.2;
      const dz = -4.5 + Math.sin(a) * 2.4;
      const vx = -Math.sin(a);
      const vz = Math.cos(a);
      const hop = paused || reducedMotion ? 0 : Math.abs(Math.sin(t * 6.5)) * 0.05;
      dogRef.current.position.set(dx, 0.24 + hop, dz);
      dogRef.current.rotation.y = Math.atan2(vx, vz);
    }

    // 3 birds hopping near the pond & trees
    if (birdsRef.current) {
      const anchors = [
        [-17.2, 6.2],
        [-14.8, 12.4],
        [16.8, 8.5],
      ];
      anchors.forEach(([bx, bz], i) => {
        const hop = paused || reducedMotion ? 0 : Math.abs(Math.sin(t * 4.5 + i * 2.1)) * 0.12;
        const swayX = paused || reducedMotion ? 0 : Math.sin(t * 0.9 + i) * 0.35;
        dummy.position.set(bx + swayX, 0.14 + hop, bz);
        dummy.rotation.set(0, t * 0.5 + i * 2, 0);
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        birdsRef.current.setMatrixAt(i, dummy.matrix);
      });
      birdsRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  const totalCars = PARKED_CARS.length + PASSING_CARS.length;

  return (
    <group name="campus_life">
      {/* Extra instanced campus trees */}
      <instancedMesh ref={trunksRef} args={[null, null, GROVE_TREES.length]} castShadow name="grove_trunks">
        <cylinderGeometry args={[0.14, 0.22, 1.7, 7]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={canopiesRef} args={[null, null, GROVE_TREES.length]} castShadow name="grove_canopies">
        <coneGeometry args={[1.15, 2.5, 8]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>

      {/* Traffic lights */}
      <instancedMesh ref={trafficPolesRef} args={[null, null, TRAFFIC_LIGHTS.length]} castShadow name="traffic_poles">
        <cylinderGeometry args={[0.07, 0.09, 3.8, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.35} />
      </instancedMesh>
      {TRAFFIC_LIGHTS.map((tl, i) => (
        <group
          key={`tl_head_${i}`}
          position={[tl.x, campusHeight(tl.x, tl.z) + 3.45, tl.z]}
          rotation={[0, tl.rot, 0]}
          name={`traffic_light_${i}`}
        >
          <mesh castShadow>
            <boxGeometry args={[0.32, 0.88, 0.28]} />
            <meshStandardMaterial color="#334155" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0.26, 0.15]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial
              ref={i === 0 ? redLightMatRef : undefined}
              color="#ef4444"
              emissive="#ef4444"
              emissiveIntensity={0.2}
            />
          </mesh>
          <mesh position={[0, 0, 0.15]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial
              ref={i === 0 ? amberLightMatRef : undefined}
              color="#f59e0b"
              emissive="#f59e0b"
              emissiveIntensity={0.2}
            />
          </mesh>
          <mesh position={[0, -0.26, 0.15]}>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial
              ref={i === 0 ? greenLightMatRef : undefined}
              color="#22c55e"
              emissive="#22c55e"
              emissiveIntensity={2.0}
            />
          </mesh>
        </group>
      ))}

      {/* Instanced parked + passing traffic cars */}
      <instancedMesh ref={carBodiesRef} args={[null, null, totalCars]} castShadow name="traffic_car_bodies">
        <boxGeometry args={[3.2, 0.68, 1.56]} />
        <meshStandardMaterial roughness={0.45} metalness={0.25} />
      </instancedMesh>
      <instancedMesh ref={carCabinsRef} args={[null, null, totalCars]} castShadow name="traffic_car_cabins">
        <boxGeometry args={[1.75, 0.56, 1.32]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={carWheelsRef} args={[null, null, totalCars * 4]} name="traffic_car_wheels">
        <cylinderGeometry args={[0.24, 0.24, 0.18, 10]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </instancedMesh>

      {/* Instanced office visitors + outside pedestrians */}
      <instancedMesh ref={peopleTorsosRef} args={[null, null, VISITORS_AND_PEDESTRIANS.length]} castShadow name="ambient_people_torsos">
        <capsuleGeometry args={[0.19, 0.56, 4, 8]} />
        <meshStandardMaterial roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={peopleHeadsRef} args={[null, null, VISITORS_AND_PEDESTRIANS.length]} castShadow name="ambient_people_heads">
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial color="#f1c29b" roughness={0.75} />
      </instancedMesh>

      {/* Pond duck */}
      <group ref={duckRef} name="animal_pond_duck">
        <mesh castShadow>
          <sphereGeometry args={[0.18, 10, 8]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.17, 0.13]} castShadow>
          <sphereGeometry args={[0.1, 8, 8]} />
          <meshStandardMaterial color="#15803d" roughness={0.65} />
        </mesh>
        <mesh position={[0, 0.16, 0.24]}>
          <boxGeometry args={[0.07, 0.04, 0.1]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.6} />
        </mesh>
      </group>

      {/* Friendly campus dog */}
      <group ref={dogRef} name="animal_campus_dog">
        <mesh castShadow>
          <boxGeometry args={[0.28, 0.24, 0.54]} />
          <meshStandardMaterial color="#d97706" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.19, 0.26]} castShadow>
          <boxGeometry args={[0.2, 0.18, 0.2]} />
          <meshStandardMaterial color="#b45309" roughness={0.85} />
        </mesh>
        <mesh position={[0, 0.14, -0.3]} rotation={[0.6, 0, 0]}>
          <cylinderGeometry args={[0.03, 0.04, 0.22, 6]} />
          <meshStandardMaterial color="#b45309" roughness={0.85} />
        </mesh>
      </group>

      {/* Instanced campus birds */}
      <instancedMesh ref={birdsRef} args={[null, null, 3]} castShadow name="animal_campus_birds">
        <sphereGeometry args={[0.09, 8, 6]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.65} />
      </instancedMesh>
    </group>
  );
}
