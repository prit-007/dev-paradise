import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Color, Object3D } from 'three';
import { ACCENT_COLORS, NEUTRAL_COLORS } from '../data/palette';
import { ENTRANCE_PATH, POND, ROAD, campusHeight } from '../data/campus';
import { bandFor } from '../data/timeOfDay';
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
  [18, 13, 1.1],
  [-18, 13, 1.05],
  [-34, 18, 1.2],
  [34, 18, 1.15],
  [-32, -22, 1.3],
  [32, -22, 1.25],
  [0, 26, 1.1],
];

const PARKED_CARS = [
  { x: 2.2, z: 13.1, rot: 0.03, color: '#3b82f6' },
  { x: 6.2, z: 13.1, rot: -0.02, color: '#e11d48' },
];

const PASSING_CARS = [
  { laneZ: ROAD.z - 1.45, dir: 1, startX: -48, speed: 7.5, color: '#14b8a6' },
  { laneZ: ROAD.z - 1.45, dir: 1, startX: 12, speed: 7.5, color: '#f59e0b' },
  { laneZ: ROAD.z + 1.45, dir: -1, startX: 44, speed: 7.0, color: '#6366f1' },
  { laneZ: ROAD.z + 1.45, dir: -1, startX: -18, speed: 7.0, color: '#ec4899' },
];

const TRAFFIC_LIGHTS = [
  { x: ENTRANCE_PATH.to.x + 2.8, z: ROAD.z - ROAD.depth / 2 - 0.45, rot: 0 },
  { x: ENTRANCE_PATH.to.x - 2.8, z: ROAD.z + ROAD.depth / 2 + 0.45, rot: Math.PI },
];

const VISITORS_AND_PEDESTRIANS = [
  { id: 'office_visitor_1', x: -5.4, z: 3.4, rot: -0.8, shirt: '#38bdf8', mode: 'idle' },
  { id: 'office_visitor_2', x: 0.4, z: 6.1, rot: 2.3, shirt: '#f472b6', mode: 'idle' },
  { id: 'outside_pedestrian_1', x: -6, z: 13.6, dir: 1, range: 9, speed: 1.1, shirt: '#fbbf24', mode: 'walk' },
  { id: 'outside_pedestrian_2', x: 11, z: 13.6, dir: -1, range: 7, speed: 0.95, shirt: '#34d399', mode: 'walk' },
  { id: 'outside_pedestrian_3', x: -15.2, z: 4.2, dir: 1, range: 3.2, speed: 0.7, shirt: '#a78bfa', mode: 'walk_z' },
];

const TIME_PACE = {
  morning: { traffic: 1.15, pedestrians: 1.2, animals: 1.15, headlights: 0.2 },
  day: { traffic: 1.0, pedestrians: 1.0, animals: 1.0, headlights: 0.1 },
  evening: { traffic: 0.95, pedestrians: 0.9, animals: 0.85, headlights: 1.8 },
  night: { traffic: 0.55, pedestrians: 0.35, animals: 0.25, headlights: 2.6 },
  weekend: { traffic: 0.65, pedestrians: 0.75, animals: 1.1, headlights: 0.15 },
};

function getSignalPhase(elapsed) {
  const cycle = elapsed % 20;
  if (cycle < 11) return 'green';
  if (cycle < 13) return 'amber';
  return 'red';
}

export default function CampusLife({ day = null }) {
  const { paused, reducedMotion, fastCycle, bandOverride, virtualNow } = useSceneState();

  const trunksRef = useRef(null);
  const canopiesRef = useRef(null);
  const carBodiesRef = useRef(null);
  const carCabinsRef = useRef(null);
  const carWheelsRef = useRef(null);
  const carHeadlightsRef = useRef(null);
  const headlightMatRef = useRef(null);
  const trafficPolesRef = useRef(null);
  const trafficHousingsRef = useRef(null);
  const trafficRedRef = useRef(null);
  const trafficAmberRef = useRef(null);
  const trafficGreenRef = useRef(null);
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
  const simTimeRef = useRef(0);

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

        if (trafficHousingsRef.current) {
          dummy.position.set(tl.x, y + 3.45, tl.z);
          dummy.updateMatrix();
          trafficHousingsRef.current.setMatrixAt(i, dummy.matrix);
        }
        const cos = Math.cos(tl.rot);
        const sin = Math.sin(tl.rot);
        const lz = 0.15;
        if (trafficRedRef.current) {
          dummy.position.set(tl.x + lz * sin, y + 3.71, tl.z + lz * cos);
          dummy.updateMatrix();
          trafficRedRef.current.setMatrixAt(i, dummy.matrix);
        }
        if (trafficAmberRef.current) {
          dummy.position.set(tl.x + lz * sin, y + 3.45, tl.z + lz * cos);
          dummy.updateMatrix();
          trafficAmberRef.current.setMatrixAt(i, dummy.matrix);
        }
        if (trafficGreenRef.current) {
          dummy.position.set(tl.x + lz * sin, y + 3.19, tl.z + lz * cos);
          dummy.updateMatrix();
          trafficGreenRef.current.setMatrixAt(i, dummy.matrix);
        }
      });
      trafficPolesRef.current.instanceMatrix.needsUpdate = true;
      if (trafficHousingsRef.current) trafficHousingsRef.current.instanceMatrix.needsUpdate = true;
      if (trafficRedRef.current) trafficRedRef.current.instanceMatrix.needsUpdate = true;
      if (trafficAmberRef.current) trafficAmberRef.current.instanceMatrix.needsUpdate = true;
      if (trafficGreenRef.current) trafficGreenRef.current.instanceMatrix.needsUpdate = true;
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

  useFrame((_, delta) => {
    const speedMult = fastCycle ? 3 : 1;
    const dt = paused || reducedMotion ? 0 : Math.min(delta, 0.08) * speedMult;
    simTimeRef.current += dt;
    const t = simTimeRef.current;

    const band = bandOverride ?? bandFor(new Date(virtualNow));
    const pace = TIME_PACE[band] ?? TIME_PACE.day;
    const isNightOrDark = (day?.lamps ?? 0) > 0.25 || band === 'night' || band === 'evening';
    const signal = getSignalPhase(t);

    if (redLightMatRef.current && amberLightMatRef.current && greenLightMatRef.current) {
      redLightMatRef.current.emissiveIntensity = signal === 'red' ? 2.6 : 0.18;
      amberLightMatRef.current.emissiveIntensity = signal === 'amber' ? 2.6 : 0.18;
      greenLightMatRef.current.emissiveIntensity = signal === 'green' ? 2.4 : 0.18;
    }

    if (headlightMatRef.current) {
      headlightMatRef.current.emissiveIntensity = isNightOrDark ? pace.headlights : 0.15;
    }

    // Update parked + passing traffic cars
    if (carBodiesRef.current && carCabinsRef.current && carWheelsRef.current && carHeadlightsRef.current) {
      const allCars = [
        ...PARKED_CARS.map((c) => ({ x: c.x, z: c.z, rot: c.rot, moving: false })),
        ...PASSING_CARS.map((car, idx) => {
          let x = carXsRef.current[idx];
          const stopLine = car.dir > 0 ? ENTRANCE_PATH.to.x - 4.2 : ENTRANCE_PATH.to.x + 4.2;
          const approachingStop =
            signal !== 'green' &&
            ((car.dir > 0 && x < stopLine && x > stopLine - 8) ||
              (car.dir < 0 && x > stopLine && x < stopLine + 8));

          if (!approachingStop) {
            x += car.dir * car.speed * pace.traffic * dt;
            if (x > 95) x = -95;
            if (x < -95) x = 95;
            carXsRef.current[idx] = x;
          }

          return {
            x,
            z: car.laneZ,
            rot: car.dir > 0 ? 0 : Math.PI,
            moving: true,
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

        const cos = Math.cos(car.rot);
        const sin = Math.sin(car.rot);

        // Front headlights
        const hlScale = car.moving ? 1 : 0.01;
        [
          [1.61, 0.44, -0.52],
          [1.61, 0.44, 0.52],
        ].forEach(([hx, hy, hz], hIdx) => {
          dummy.position.set(car.x + hx * cos - hz * sin, hy, car.z + hx * sin + hz * cos);
          dummy.rotation.set(0, car.rot, 0);
          dummy.scale.set(hlScale, hlScale, hlScale);
          dummy.updateMatrix();
          carHeadlightsRef.current.setMatrixAt(i * 2 + hIdx, dummy.matrix);
        });

        const wheelOffsets = [
          [-0.95, 0.24, -0.78],
          [0.95, 0.24, -0.78],
          [-0.95, 0.24, 0.78],
          [0.95, 0.24, 0.78],
        ];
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
      carHeadlightsRef.current.instanceMatrix.needsUpdate = true;
    }

    // Update office visitors & outside pedestrians scaled by time of day
    if (peopleTorsosRef.current && peopleHeadsRef.current) {
      VISITORS_AND_PEDESTRIANS.forEach((person, i) => {
        let px = person.x;
        let pz = person.z;
        let rot = person.rot ?? 0;
        let bob = 0;

        if (!paused && !reducedMotion && person.mode !== 'idle') {
          const pedT = t * person.speed * pace.pedestrians;
          const swing = Math.sin(pedT * 0.28 + i * 1.9);
          const dirSign = Math.cos(pedT * 0.28 + i * 1.9) >= 0 ? 1 : -1;
          bob = Math.abs(Math.sin(pedT * 5.2 + i)) * 0.04;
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

    // Pond duck swimming in figure-8 (calms down at night)
    if (duckRef.current) {
      const a = (paused || reducedMotion ? 0 : t) * 0.42 * pace.animals;
      const dx = POND.center.x + Math.sin(a) * 1.75;
      const dz = POND.center.z + Math.sin(a * 2) * 1.05;
      const vx = Math.cos(a) * 1.75;
      const vz = Math.cos(a * 2) * 2.1;
      duckRef.current.position.set(dx, 0.08 + Math.sin(t * 3.1 * pace.animals) * 0.015, dz);
      duckRef.current.rotation.y = Math.atan2(vx, vz);
    }

    // Campus dog trotting near lawn/campfire edge
    if (dogRef.current) {
      const a = (paused || reducedMotion ? 0 : t) * 0.35 * pace.animals;
      const dx = 14.5 + Math.cos(a) * 2.2;
      const dz = -4.5 + Math.sin(a) * 2.4;
      const vx = -Math.sin(a);
      const vz = Math.cos(a);
      const hop = paused || reducedMotion ? 0 : Math.abs(Math.sin(t * 6.5 * pace.animals)) * 0.05;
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
        const bt = t * pace.animals;
        const hop = paused || reducedMotion ? 0 : Math.abs(Math.sin(bt * 4.5 + i * 2.1)) * 0.12;
        const swayX = paused || reducedMotion ? 0 : Math.sin(bt * 0.9 + i) * 0.35;
        dummy.position.set(bx + swayX, 0.14 + hop, bz);
        dummy.rotation.set(0, bt * 0.5 + i * 2, 0);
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
      <instancedMesh ref={trunksRef} args={[null, null, GROVE_TREES.length]} name="grove_trunks">
        <cylinderGeometry args={[0.14, 0.22, 1.7, 7]} />
        <meshStandardMaterial color={NEUTRAL_COLORS.timberDark} roughness={0.95} />
      </instancedMesh>
      <instancedMesh ref={canopiesRef} args={[null, null, GROVE_TREES.length]} castShadow name="grove_canopies">
        <coneGeometry args={[1.15, 2.5, 8]} />
        <meshStandardMaterial roughness={0.9} />
      </instancedMesh>

      <instancedMesh ref={trafficPolesRef} args={[null, null, TRAFFIC_LIGHTS.length]} name="traffic_poles">
        <cylinderGeometry args={[0.07, 0.09, 3.8, 8]} />
        <meshStandardMaterial color="#334155" roughness={0.6} metalness={0.35} />
      </instancedMesh>
      <instancedMesh ref={trafficHousingsRef} args={[null, null, TRAFFIC_LIGHTS.length]} name="traffic_housings">
        <boxGeometry args={[0.32, 0.88, 0.28]} />
        <meshStandardMaterial color="#334155" roughness={0.5} />
      </instancedMesh>
      <instancedMesh ref={trafficRedRef} args={[null, null, TRAFFIC_LIGHTS.length]} name="traffic_red_lenses">
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial ref={redLightMatRef} color="#ef4444" emissive="#ef4444" emissiveIntensity={0.2} />
      </instancedMesh>
      <instancedMesh ref={trafficAmberRef} args={[null, null, TRAFFIC_LIGHTS.length]} name="traffic_amber_lenses">
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial ref={amberLightMatRef} color="#f59e0b" emissive="#f59e0b" emissiveIntensity={0.2} />
      </instancedMesh>
      <instancedMesh ref={trafficGreenRef} args={[null, null, TRAFFIC_LIGHTS.length]} name="traffic_green_lenses">
        <sphereGeometry args={[0.08, 8, 8]} />
        <meshStandardMaterial ref={greenLightMatRef} color="#22c55e" emissive="#22c55e" emissiveIntensity={2.0} />
      </instancedMesh>

      <instancedMesh ref={carBodiesRef} args={[null, null, totalCars]} castShadow name="traffic_car_bodies">
        <boxGeometry args={[3.2, 0.68, 1.56]} />
        <meshStandardMaterial roughness={0.45} metalness={0.25} />
      </instancedMesh>
      <instancedMesh ref={carCabinsRef} args={[null, null, totalCars]} name="traffic_car_cabins">
        <boxGeometry args={[1.75, 0.56, 1.32]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={carWheelsRef} args={[null, null, totalCars * 4]} name="traffic_car_wheels">
        <cylinderGeometry args={[0.24, 0.24, 0.18, 10]} />
        <meshStandardMaterial color="#334155" roughness={0.85} />
      </instancedMesh>
      <instancedMesh ref={carHeadlightsRef} args={[null, null, totalCars * 2]} name="traffic_car_headlights">
        <boxGeometry args={[0.08, 0.14, 0.24]} />
        <meshStandardMaterial ref={headlightMatRef} color="#fef08a" emissive="#fef08a" emissiveIntensity={0.2} />
      </instancedMesh>

      <instancedMesh ref={peopleTorsosRef} args={[null, null, VISITORS_AND_PEDESTRIANS.length]} castShadow name="ambient_people_torsos">
        <capsuleGeometry args={[0.19, 0.56, 4, 8]} />
        <meshStandardMaterial roughness={0.78} />
      </instancedMesh>
      <instancedMesh ref={peopleHeadsRef} args={[null, null, VISITORS_AND_PEDESTRIANS.length]} name="ambient_people_heads">
        <sphereGeometry args={[0.16, 10, 10]} />
        <meshStandardMaterial color="#f1c29b" roughness={0.75} />
      </instancedMesh>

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

      <instancedMesh ref={birdsRef} args={[null, null, 3]} castShadow name="animal_campus_birds">
        <sphereGeometry args={[0.09, 8, 6]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.65} />
      </instancedMesh>
    </group>
  );
}

CampusLife.propTypes = {
  day: PropTypes.object,
};
