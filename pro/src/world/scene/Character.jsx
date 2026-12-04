import PropTypes from 'prop-types';
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useLoader } from '@react-three/fiber';
import {
  AnimationMixer,
  BoxGeometry,
  CylinderGeometry,
  Euler,
  Group,
  Mesh,
  MeshStandardMaterial,
  Quaternion,
  TorusGeometry,
  Vector3,
} from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as cloneWithSkeleton } from 'three/examples/jsm/utils/SkeletonUtils.js';
import characters from '../assets/characters.json';
import { rosterByStation } from '../characters/roster';
import { createActivityAssigner } from '../characters/activities';
import { createStateMachine, CROSS_FADE_SECONDS } from '../characters/stateMachine';
import {
  createProceduralMotion,
  proceduralTargets,
} from '../characters/fallbacks/proceduralMotion';
import {
  advanceCampfireSetup,
  buildCorridorBreakPath,
  campfireArrivalDelay,
  findPartnerInZone,
  GAIT_PROFILES,
  getNearbyWalker,
  getScheduledEvent,
  isCampfireSetupReady,
  isMeetupActive,
  meetupPathFor,
  releaseWalkSlot,
  requestWalkSlot,
  seededRandom,
  setCampfireSetupReady,
  setCharacterPresence,
  shouldKeepCampfireMess,
} from '../ambient/scheduler';
import { useQueryFlag } from './useScrollProgress';
import { getSceneState, updateScene, useSceneState } from '../ui/sceneStore';
import { tickBubbles, tryShowBubble, updateCharacterHead } from '../ambient/bubbles';

const CHARACTER_SCALE = 0.78;

const SIT_POSE = {
  thigh: -1.45,
  calf: 1.45,
  upperArmX: 0.7,
  upperArmZ: 0.95,
  lowerArmX: 0.9,
  lowerArmZ: 0.4,
  spine: 0.06,
  drop: 0.35,
};

const STAND_POSE = {
  thigh: 0,
  calf: 0,
  upperArmX: 0.12,
  upperArmZ: 1.25,
  lowerArmX: 0.35,
  lowerArmZ: 0.1,
  spine: 0.02,
  drop: 0,
};

const tempEuler = new Euler();
const tempQuat = new Quaternion();
const tempVec = new Vector3();
const tempUp = new Vector3();

const findBone = (root, name) => {
  let found = null;

  root.traverse((node) => {
    if (!found && node.name === name) {
      found = node;
    }
  });

  return found;
};

const setBoneDelta = (bone, rx = 0, ry = 0, rz = 0) => {
  if (!bone) {
    return;
  }

  if (!bone.userData.restQuat) {
    bone.userData.restQuat = bone.quaternion.clone();
  }

  tempEuler.set(rx, ry, rz, 'XYZ');
  tempQuat.setFromEuler(tempEuler);
  bone.quaternion.copy(bone.userData.restQuat).multiply(tempQuat);
};

function applyOutfitMaterials(mesh, character) {
  const geometry = mesh.geometry.clone();
  const pos = geometry.attributes.position;
  const index = geometry.index;
  const isFemale = character.body === 'female';
  const headY = isFemale ? 1.48 : 1.54;
  const torsoY = isFemale ? 0.9 : 0.93;
  const shoeY = isFemale ? 0.12 : 0.13;
  const handX = isFemale ? 0.68 : 0.75;

  const buckets = [[], [], [], [], []];

  const classify = (a, b, c) => {
    const cx = (pos.getX(a) + pos.getX(b) + pos.getX(c)) / 3;
    const cy = (pos.getY(a) + pos.getY(b) + pos.getY(c)) / 3;
    const cz = (pos.getZ(a) + pos.getZ(b) + pos.getZ(c)) / 3;

    if ((cy > headY && Math.abs(cx) < 0.11) || Math.abs(cx) > handX) {
      return 0;
    }
    if (cy > torsoY) {
      if (character.outfit === 'lab_coat') {
        const innerCollar = Math.abs(cx) < 0.085 && cz > 0.04 && cy > 1.24;
        return innerCollar ? 1 : 4;
      }
      if (character.outfit === 'apron') {
        const apronFront = cz > 0.03 && Math.abs(cx) < 0.16 && cy < 1.38;
        return apronFront ? 4 : 1;
      }
      return 1;
    }
    if (cy > shoeY) {
      return 2;
    }
    return 3;
  };

  if (index) {
    for (let i = 0; i < index.count; i += 3) {
      const a = index.getX(i);
      const b = index.getX(i + 1);
      const c = index.getX(i + 2);
      buckets[classify(a, b, c)].push(a, b, c);
    }

    const reordered = new index.array.constructor(index.count);
    let offset = 0;
    geometry.clearGroups();

    for (let groupIndex = 0; groupIndex < buckets.length; groupIndex += 1) {
      const tris = buckets[groupIndex];
      if (tris.length === 0) {
        continue;
      }
      reordered.set(tris, offset);
      geometry.addGroup(offset, tris.length, groupIndex);
      offset += tris.length;
    }

    index.array.set(reordered);
    index.needsUpdate = true;
  }

  mesh.geometry = geometry;

  const skinMat = mesh.material.clone();
  skinMat.metalness = 0;
  skinMat.roughness = 0.85;

  const shirtMat = new MeshStandardMaterial({
    color: character.palette.shirt,
    roughness: 0.78,
    metalness: 0,
  });

  const trouserMat = new MeshStandardMaterial({
    color: character.palette.trousers,
    roughness: 0.84,
    metalness: 0,
  });

  const shoeMat = new MeshStandardMaterial({
    color: character.palette.shoes,
    roughness: 0.65,
    metalness: 0.05,
  });

  const overlayMat = new MeshStandardMaterial({
    color: character.outfit === 'lab_coat' ? '#f1f5f9' : '#e7e5e4',
    roughness: 0.8,
    metalness: 0,
  });

  mesh.material = [skinMat, shirtMat, trouserMat, shoeMat, overlayMat];
}

function buildEyewear(kind) {
  const group = new Group();
  group.name = `accessory_${kind}`;
  const isSunglasses = kind === 'sunglasses';
  const frameMat = new MeshStandardMaterial({ color: '#39424e', roughness: 0.4, metalness: 0.4 });
  const lensMat = new MeshStandardMaterial({
    color: isSunglasses ? '#334155' : '#93c5fd',
    transparent: !isSunglasses,
    opacity: isSunglasses ? 0.95 : 0.35,
    roughness: 0.15,
    metalness: 0.2,
  });

  for (const side of [-1, 1]) {
    const lens = new Mesh(new BoxGeometry(0.044, 0.028, 0.01), lensMat);
    lens.position.set(side * 0.032, 0.072, 0.105);
    const rim = new Mesh(new BoxGeometry(0.05, 0.034, 0.008), frameMat);
    rim.position.set(side * 0.032, 0.072, 0.102);
    group.add(rim, lens);
  }

  const bridge = new Mesh(new BoxGeometry(0.024, 0.008, 0.008), frameMat);
  bridge.position.set(0, 0.076, 0.105);
  group.add(bridge);

  return group;
}

function buildHeadphones(color) {
  const group = new Group();
  group.name = 'accessory_headphones';
  const bandMat = new MeshStandardMaterial({ color: '#39424e', roughness: 0.5 });
  const cupMat = new MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: 0.35,
    roughness: 0.4,
  });

  const band = new Mesh(new TorusGeometry(0.115, 0.016, 8, 18, Math.PI), bandMat);
  band.position.set(0, 0.12, 0.01);
  group.add(band);

  for (const side of [-1, 1]) {
    const cup = new Mesh(new CylinderGeometry(0.042, 0.042, 0.032, 12), cupMat);
    cup.rotation.z = Math.PI / 2;
    cup.position.set(side * 0.115, 0.075, 0.01);
    group.add(cup);
  }

  return group;
}

function buildSignatureProp(propType, color, anchorName) {
  const anchor = new Group();
  anchor.name = anchorName;

  if (propType === 'tablet') {
    const body = new Mesh(
      new BoxGeometry(0.24, 0.02, 0.18),
      new MeshStandardMaterial({ color: '#39424e', roughness: 0.45 })
    );
    const screen = new Mesh(
      new BoxGeometry(0.2, 0.01, 0.14),
      new MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.5,
        roughness: 0.3,
      })
    );
    screen.position.y = 0.012;
    anchor.add(body, screen);
  } else if (propType === 'pen' || propType === 'marker') {
    const barrel = new Mesh(
      new CylinderGeometry(0.012, 0.012, 0.18, 8),
      new MeshStandardMaterial({ color, roughness: 0.5 })
    );
    barrel.rotation.x = Math.PI / 2;
    anchor.add(barrel);
  } else if (propType === 'remote') {
    const remote = new Mesh(
      new BoxGeometry(0.045, 0.024, 0.16),
      new MeshStandardMaterial({ color: '#39424e', roughness: 0.5 })
    );
    const tip = new Mesh(
      new BoxGeometry(0.02, 0.02, 0.02),
      new MeshStandardMaterial({ color: '#f0a44a', emissive: '#f0a44a', emissiveIntensity: 0.9 })
    );
    tip.position.z = 0.085;
    anchor.add(remote, tip);
  } else if (propType === 'lab_flask') {
    const base = new Mesh(
      new CylinderGeometry(0.045, 0.085, 0.14, 12),
      new MeshStandardMaterial({
        color,
        emissive: color,
        emissiveIntensity: 0.45,
        roughness: 0.25,
      })
    );
    const neck = new Mesh(
      new CylinderGeometry(0.024, 0.032, 0.09, 10),
      new MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.25 })
    );
    neck.position.y = 0.11;
    anchor.add(base, neck);
  } else if (propType === 'coffee_cup') {
    const cup = new Mesh(
      new CylinderGeometry(0.042, 0.034, 0.095, 10),
      new MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4 })
    );
    const coffee = new Mesh(
      new CylinderGeometry(0.036, 0.036, 0.01, 10),
      new MeshStandardMaterial({ color: '#6b4428', roughness: 0.35 })
    );
    coffee.position.y = 0.044;
    anchor.add(cup, coffee);
  } else if (propType === 'guitar') {
    const body = new Mesh(
      new CylinderGeometry(0.14, 0.16, 0.07, 12),
      new MeshStandardMaterial({ color: '#b46936', roughness: 0.6 })
    );
    body.rotation.x = Math.PI / 2;
    const neck = new Mesh(
      new BoxGeometry(0.045, 0.42, 0.03),
      new MeshStandardMaterial({ color: '#6b4428', roughness: 0.65 })
    );
    neck.position.set(0, 0.3, 0);
    anchor.add(body, neck);
  } else if (propType === 'electric_guitar') {
    const body = new Mesh(
      new BoxGeometry(0.24, 0.3, 0.06),
      new MeshStandardMaterial({ color: '#0284c7', roughness: 0.35, metalness: 0.25 })
    );
    const neck = new Mesh(
      new BoxGeometry(0.042, 0.44, 0.025),
      new MeshStandardMaterial({ color: '#d4a359', roughness: 0.55 })
    );
    neck.position.set(0, 0.32, 0);
    anchor.add(body, neck);
  } else if (propType === 'flute') {
    const tube = new Mesh(
      new CylinderGeometry(0.016, 0.016, 0.46, 10),
      new MeshStandardMaterial({ color: '#dfb064', roughness: 0.5 })
    );
    tube.rotation.z = Math.PI / 2;
    anchor.add(tube);
  } else if (propType === 'phone') {
    const body = new Mesh(
      new BoxGeometry(0.07, 0.13, 0.014),
      new MeshStandardMaterial({ color: '#39424e', roughness: 0.4 })
    );
    const screen = new Mesh(
      new BoxGeometry(0.058, 0.105, 0.006),
      new MeshStandardMaterial({ color: '#3fb8ad', emissive: '#3fb8ad', emissiveIntensity: 0.6 })
    );
    screen.position.z = 0.008;
    anchor.add(body, screen);
  }

  return anchor;
}

let activityPickSeq = 1;
const sharedActivityAssigner = createActivityAssigner({
  random: () => seededRandom(activityPickSeq++),
});

export default function Character({ station }) {
  const character = rosterByStation.get(station.id);
  const asset = characters[character?.body ?? 'male'];
  const hairAsset = characters.hairstyles?.[character?.hair ?? 'simple_parted'];
  const gltf = useLoader(GLTFLoader, asset.url);
  const hairGltf = useLoader(GLTFLoader, hairAsset?.url ?? '/assets/characters/hair/Hair_SimpleParted.gltf');
  const animGltf = useLoader(
    GLTFLoader,
    characters.animations ?? '/assets/characters/animations/clips.gltf'
  );
  const meetupFlag = useQueryFlag('meetup');
  const { paused, fastCycle } = useSceneState();
  const rootGroup = useRef(null);
  const body = useRef(null);
  const activeClipRef = useRef(null);
  const transitionBounceRef = useRef(0);
  const coffeeCarryRef = useRef(0);
  const meetupDoneIdRef = useRef(null);
  const meetupWaitRef = useRef(0);
  const yieldTimerRef = useRef(0);
  const avoidOffsetRef = useRef({ x: 0, z: 0 });
  const activityRef = useRef({ key: '', activity: null });

  const isSeated = station.posture === 'seated';
  const basePos = useMemo(() => {
    if (!isSeated && station.standPosition) {
      return station.standPosition;
    }
    return { x: station.position.x, y: 0, z: station.position.z };
  }, [isSeated, station]);

  const baseFacing = useMemo(() => {
    if (!isSeated && station.standFacing) {
      return station.standFacing;
    }
    return { x: -station.facing.x, z: -station.facing.z };
  }, [isSeated, station]);

  const baseAngle = Math.atan2(baseFacing.x, baseFacing.z);

  const { object, bones, anchorName, coffeeCupObj, guitarObj, jamPropObj } = useMemo(() => {
    const clone = cloneWithSkeleton(gltf.scene);
    const boneMap = {};

    clone.traverse((node) => {
      if (node.isBone || node.name) {
        boneMap[node.name] = node;
        node.userData.restQuat = node.quaternion.clone();
      }

      if (!node.isMesh) {
        return;
      }

      node.castShadow = true;
      node.receiveShadow = true;

      if (
        node.isSkinnedMesh &&
        (node.name.toLowerCase().includes('superhero') ||
          node.material?.name?.toLowerCase().includes('superhero'))
      ) {
        applyOutfitMaterials(node, character);
      } else if (node.material?.color) {
        node.material = node.material.clone();
        node.material.metalness = 0;
        node.material.roughness = Math.min(node.material.roughness ?? 0.9, 0.85);
        if (node.material.name?.includes('Hair')) {
          node.material.color.set(character.palette.hair);
        }
        node.material.needsUpdate = true;
      }
    });

    const headBone = boneMap.Head ?? findBone(clone, 'Head');
    if (headBone && hairGltf?.scene) {
      const hairClone = hairGltf.scene.clone(true);
      const headOffsetY = character.body === 'female' ? 1.55 : 1.6;
      hairClone.position.set(0, -headOffsetY, 0.017);
      hairClone.traverse((node) => {
        if (!node.isMesh) {
          return;
        }
        node.castShadow = true;
        node.receiveShadow = true;
        node.material = new MeshStandardMaterial({
          color: character.palette.hair,
          roughness: 0.78,
          metalness: 0,
        });
      });
      headBone.add(hairClone);

      if (character.accessory === 'headphones') {
        headBone.add(buildHeadphones(character.prop.color));
      }

      if (character.eyewear) {
        headBone.add(buildEyewear(character.eyewear));
      }
    }

    const primaryProp = character.heldProp ?? character.prop;
    const targetAnchorName = `anchor_${character.id}_${primaryProp.type}`;
    const anchorBone =
      boneMap[primaryProp.anchor] ?? findBone(clone, primaryProp.anchor) ?? headBone;

    if (anchorBone) {
      if (character.accessory === 'headphones' && primaryProp.type === 'headphones') {
        const marker = new Group();
        marker.name = targetAnchorName;
        anchorBone.add(marker);
      } else {
        const propGroup = buildSignatureProp(primaryProp.type, primaryProp.color, targetAnchorName);
        propGroup.position.set(0, 0.08, 0.04);
        anchorBone.add(propGroup);
      }
    }

    if (character.secondaryProp) {
      const secBone =
        boneMap[character.secondaryProp.anchor] ?? findBone(clone, character.secondaryProp.anchor);
      if (secBone) {
        const secGroup = buildSignatureProp(
          character.secondaryProp.type,
          character.secondaryProp.color,
          `anchor_${character.id}_${character.secondaryProp.type}`
        );
        secGroup.position.set(0, 0.08, 0.04);
        secBone.add(secGroup);
      }
    }

    let coffeeCupObj = null;
    const cupHandName = character.heldProp?.anchor === 'hand_l' ? 'hand_r' : 'hand_l';
    const cupBone = boneMap[cupHandName] ?? findBone(clone, cupHandName);
    if (cupBone) {
      coffeeCupObj = buildSignatureProp('coffee_cup', '#e2e8f0', `anchor_${character.id}_coffee_cup`);
      coffeeCupObj.position.set(0, 0.07, 0.04);
      coffeeCupObj.visible = false;
      cupBone.add(coffeeCupObj);
    }

    let guitarObj = null;
    if (character.quirks?.includes('guitar')) {
      const gBone = boneMap.hand_l ?? findBone(clone, 'hand_l');
      if (gBone) {
        guitarObj = buildSignatureProp('guitar', '#b46936', `anchor_${character.id}_guitar_hand`);
        guitarObj.position.set(0.06, 0.12, 0.16);
        guitarObj.rotation.set(0.15, 0.2, -0.8);
        guitarObj.visible = true;
        gBone.add(guitarObj);
      }
    }

    let jamPropObj = null;
    const jamKind =
      character.id === 'rajvi-adesara'
        ? 'flute'
        : character.id === 'meet-parekh'
        ? 'electric_guitar'
        : character.id === 'vivek-khunt' ||
          character.id === 'prit-vasani' ||
          character.id === 'nilay-dhandhukiya'
        ? 'phone'
        : null;
    if (jamKind) {
      const jBone = boneMap.hand_r ?? findBone(clone, 'hand_r');
      if (jBone) {
        jamPropObj = buildSignatureProp(jamKind, '#dfb064', `anchor_${character.id}_${jamKind}`);
        jamPropObj.position.set(0.04, 0.08, 0.1);
        jamPropObj.visible = false;
        jBone.add(jamPropObj);
      }
    }

    return {
      object: clone,
      bones: boneMap,
      anchorName: targetAnchorName,
      coffeeCupObj,
      guitarObj,
      jamPropObj,
    };
  }, [gltf, hairGltf, character]);

  const machine = useMemo(() => {
    const initial = isSeated ? 'work_sit' : 'work_stand';
    const nextMachine = createStateMachine({
      initial,
      pathProvider: (from) => {
        const sceneState = getSceneState();
        if (sceneState.reducedMotion) {
          return null;
        }
        const virtualDate = new Date(sceneState.virtualNow);
        if (meetupFlag || isMeetupActive(virtualDate)) {
          const event = meetupPathFor(character?.id, station, basePos, virtualDate);
          if (event.targetZone === 'campfire_lounge') {
            const delay = campfireArrivalDelay(character?.id, virtualDate.getMinutes());
            if (performance.now() / 1000 < delay) {
              return null;
            }
          }
          return event;
        }
        if (from !== 'idle_stand' && from !== 'break_stand' && from !== 'break_sit') {
          return null;
        }
        if (!requestWalkSlot(character?.id)) {
          return null;
        }
        return buildCorridorBreakPath(station, basePos);
      },
    });
    const stagger = seededRandom((station.position.x + 17) * 11 + station.position.z * 5) * 1.5;
    nextMachine.update(stagger);
    return nextMachine;
  }, [isSeated, station, basePos, character, meetupFlag]);

  const { mixer, actions } = useMemo(() => {
    const nextMixer = new AnimationMixer(object);
    const nextActions = {};

    for (const clip of animGltf?.animations ?? []) {
      nextActions[clip.name] = nextMixer.clipAction(clip);
    }

    return { mixer: nextMixer, actions: nextActions };
  }, [object, animGltf]);

  useEffect(() => {
    const initialClip =
      character?.loops?.[machine.state] ?? Object.values(character?.loops ?? {})[0];
    const initialAction = actions[initialClip];

    if (initialAction) {
      const clipDuration = initialAction.getClip()?.duration ?? 1;
      const startOffset = seededRandom(station.position.x * 13 + station.position.z * 7) * clipDuration;
      initialAction.reset();
      initialAction.time = startOffset;
      initialAction.play();
      activeClipRef.current = initialClip;
      mixer.update(0.016);
    }

    return () => {
      mixer.stopAllAction();
      releaseWalkSlot(character?.id);
    };
  }, [mixer, actions, character, machine, station.position.x, station.position.z]);

  const motion = useMemo(
    () => createProceduralMotion(character?.procedural ?? 'typing', { seed: station.position.x * 7 + station.position.z }),
    [character, station]
  );

  useEffect(() => {
    const applyBasePose = (seatedPose) => {
      const pose = seatedPose ? SIT_POSE : STAND_POSE;
      setBoneDelta(bones.thigh_l, pose.thigh, 0, 0);
      setBoneDelta(bones.thigh_r, pose.thigh, 0, 0);
      setBoneDelta(bones.calf_l, pose.calf, 0, 0);
      setBoneDelta(bones.calf_r, pose.calf, 0, 0);
      setBoneDelta(bones.spine_01, pose.spine, 0, 0);
      setBoneDelta(bones.spine_02, pose.spine * 0.5, 0, 0);
      setBoneDelta(bones.upperarm_l, pose.upperArmX, 0, -pose.upperArmZ);
      setBoneDelta(bones.upperarm_r, pose.upperArmX, 0, pose.upperArmZ);
      setBoneDelta(bones.lowerarm_l, pose.lowerArmX, 0, pose.lowerArmZ);
      setBoneDelta(bones.lowerarm_r, pose.lowerArmX, 0, -pose.lowerArmZ);

      if (!seatedPose && character?.pose === 'pointing') {
        setBoneDelta(bones.upperarm_l, 0.55, 0, -1.05);
        setBoneDelta(bones.lowerarm_l, 0.95, 0, 0.2);
        setBoneDelta(bones.upperarm_r, 1.15, 0, 0.35);
        setBoneDelta(bones.lowerarm_r, 0.15, 0, 0);
      } else if (!seatedPose && character?.pose === 'rack_reach') {
        setBoneDelta(bones.upperarm_l, 0.85, 0, -0.45);
        setBoneDelta(bones.lowerarm_l, 0.25, 0, 0.15);
        setBoneDelta(bones.upperarm_r, 0.55, 0, 1.05);
        setBoneDelta(bones.lowerarm_r, 0.85, 0, -0.2);
      } else if (!seatedPose && (character?.id === 'samarth-mehta' || character?.id === 'nilay-dhandhukiya')) {
        setBoneDelta(bones.upperarm_r, 0.55, 0, 1.05);
        setBoneDelta(bones.lowerarm_r, 0.85, 0, -0.2);
      }
    };

    applyBasePose(isSeated);
  }, [bones, isSeated, character]);

  useFrame((state, delta) => {
    if (!body.current || !rootGroup.current || !character) {
      return;
    }

    const speedMult = fastCycle ? 3 : 1;
    let dt = paused ? 0 : Math.min(delta, 0.1) * speedMult;
    const prevState = machine.state;
    const virtualDate = new Date(getSceneState().virtualNow);
    const activeEvent = getScheduledEvent(virtualDate);
    const meetupId = meetupFlag ? 'debug_meetup' : isMeetupActive(virtualDate) ? activeEvent?.id : null;

    if (
      meetupId &&
      !getSceneState().reducedMotion &&
      meetupDoneIdRef.current !== meetupId &&
      prevState !== 'walk' &&
      (meetupFlag || !activeEvent?.who || activeEvent.who.includes(character.id))
    ) {
      const path = meetupPathFor(character.id, station, basePos, virtualDate);
      const delay =
        path.targetZone === 'campfire_lounge'
          ? campfireArrivalDelay(character.id, virtualDate.getMinutes())
          : 0;
      meetupWaitRef.current += dt;
      if (meetupWaitRef.current >= delay) {
        meetupDoneIdRef.current = meetupId;
        meetupWaitRef.current = 0;
        machine.force('walk', { path });
      }
    } else if (!meetupId) {
      meetupDoneIdRef.current = null;
      meetupWaitRef.current = 0;
    }

    const animDt = dt;
    let walkDt = dt;
    let yielding = false;

    if (prevState === 'walk' && !machine.isDwelling && machine.position && dt > 0) {
      const nearbyWalker = getNearbyWalker(
        character.id,
        machine.position.x,
        machine.position.z,
        0.9,
        { walkersOnly: true }
      );
      if (nearbyWalker && character.id > nearbyWalker.id && yieldTimerRef.current < 1.5) {
        yielding = true;
        yieldTimerRef.current += dt;
        walkDt = 0;
      } else if (!nearbyWalker) {
        yieldTimerRef.current = 0;
      }
    } else {
      yieldTimerRef.current = 0;
    }

    machine.update(prevState === 'walk' && !machine.isDwelling ? walkDt : dt);
    const currentState = machine.state;

    if (prevState === 'walk' && currentState !== 'walk') {
      releaseWalkSlot(character.id);
      transitionBounceRef.current = 0.25;
    } else if (prevState !== currentState) {
      transitionBounceRef.current = 0.2;
    }

    if (transitionBounceRef.current > 0) {
      transitionBounceRef.current = Math.max(0, transitionBounceRef.current - dt);
      const bounce = Math.sin((transitionBounceRef.current / 0.25) * Math.PI) * 0.04;
      body.current.scale.set(
        CHARACTER_SCALE * (1 + bounce),
        CHARACTER_SCALE * (1 - bounce * 0.8),
        CHARACTER_SCALE * (1 + bounce)
      );
    } else {
      body.current.scale.setScalar(CHARACTER_SCALE);
    }

    const gait = GAIT_PROFILES[character.id] ?? { armSwing: 0.45, strideLength: 0.45, headTilt: 0 };
    const dwelling = Boolean(machine.isDwelling);

    if (currentState === 'walk' && machine.path?.targetZone === 'pantry' && (dwelling || machine.pathProgress >= 0.5)) {
      coffeeCarryRef.current = 14;
    } else if (coffeeCarryRef.current > 0) {
      coffeeCarryRef.current = Math.max(0, coffeeCarryRef.current - dt);
    }

    if (coffeeCupObj) {
      coffeeCupObj.visible = coffeeCarryRef.current > 0;
    }

    if (guitarObj) {
      const atJam = currentState === 'walk' && machine.path?.targetZone === 'campfire_lounge';
      guitarObj.visible = atJam && dwelling && isCampfireSetupReady();
    }

    if (jamPropObj) {
      const atJam = currentState === 'walk' && machine.path?.targetZone === 'campfire_lounge';
      jamPropObj.visible = atJam && dwelling && isCampfireSetupReady();
    }

    const activeZone = dwelling ? machine.path?.targetZone ?? station.zone : station.zone;
    const activityKey = `${currentState}:${dwelling ? activeZone : station.zone}`;
    if (activityRef.current.key !== activityKey) {
      const picked = sharedActivityAssigner.pick(character.id, activeZone, {
        frameId: Math.floor(state.clock.elapsedTime * 60),
      });
      activityRef.current = {
        key: activityKey,
        activity: picked,
      };
      const sceneNow = getSceneState();
      if (
        picked?.id &&
        (sceneNow.selectedCharacter === character.id ||
          sceneNow.hoveredCharacter === character.id ||
          sceneNow.cameraZone === activeZone)
      ) {
        updateScene({ activeActivity: picked.id });
      }
    }
    const pickedClip = activityRef.current.activity?.clip;

    const carryingCup = coffeeCarryRef.current > 0;
    const baseWalkClip = character.body === 'female' ? 'Walk_Formal_Loop' : 'Walk_Loop';
    const walkClip = carryingCup && actions.Walk_Carry_Loop ? 'Walk_Carry_Loop' : baseWalkClip;
    const baseStateClip = currentState.endsWith('_sit')
      ? currentState === 'idle_sit' && actions.Sitting_Talking_Loop
        ? 'Sitting_Talking_Loop'
        : 'Sitting_Idle_Loop'
      : pickedClip && actions[pickedClip] && !pickedClip.startsWith('Walk_')
      ? pickedClip
      : character.loops[currentState] ?? Object.values(character.loops)[0];

    let dwellClip = 'Idle_Talking_Loop';
    if (dwelling) {
      const zone = machine.path?.targetZone;
      if (zone === 'pantry') {
        dwellClip = pickedClip && actions[pickedClip] ? pickedClip : actions.Consume ? 'Consume' : 'Idle_Talking_Loop';
      } else if (zone === 'campfire_lounge') {
        if (character.id === 'prit-vasani' && !isCampfireSetupReady() && actions.Chest_Open) {
          dwellClip = 'Chest_Open';
        } else if (pickedClip && actions[pickedClip]) {
          dwellClip = pickedClip;
        } else if (actions.Dance_Loop) {
          dwellClip = 'Dance_Loop';
        }
      }
    }

    const desiredClip =
      currentState === 'walk'
        ? dwelling
          ? dwellClip
          : yielding
          ? actions.Idle_Loop
            ? 'Idle_Loop'
            : baseStateClip
          : walkClip
        : baseStateClip;

    if (desiredClip && desiredClip !== activeClipRef.current && actions[desiredClip]) {
      const prevAction = actions[activeClipRef.current];
      const nextAction = actions[desiredClip];
      const postureChanged =
        Boolean(activeClipRef.current?.startsWith('Sitting_')) !==
        Boolean(desiredClip.startsWith('Sitting_'));
      const fadeSeconds = postureChanged ? 0.12 : CROSS_FADE_SECONDS;
      nextAction.reset().fadeIn(fadeSeconds).play();
      if (prevAction && prevAction !== nextAction) {
        prevAction.fadeOut(fadeSeconds);
      }
      activeClipRef.current = desiredClip;
    }

    const hasMixerClip = Boolean(actions[activeClipRef.current]);
    if (hasMixerClip) {
      mixer.update(animDt);
    }

    const time = state.clock.elapsedTime;
    const targets = proceduralTargets(motion, time);
    const seatedNow = currentState.endsWith('_sit');

    setCharacterPresence(character.id, {
      zone: currentState === 'walk' ? machine.path?.targetZone ?? station.zone : station.zone,
      x: machine.position?.x ?? basePos.x,
      z: machine.position?.z ?? basePos.z,
      dwelling,
      walking: currentState === 'walk' && !dwelling,
    });

    if (currentState === 'walk' && machine.position) {
      if (dwelling) {
        const partner = findPartnerInZone(character.id, machine.path?.targetZone);
        const lookAt = partner ?? machine.path?.dwellFacing;
        if (lookAt) {
          const lx = lookAt.x - machine.position.x;
          const lz = lookAt.z - machine.position.z;
          if (Math.hypot(lx, lz) > 0.01) {
            rootGroup.current.rotation.set(0, Math.atan2(lx, lz), 0);
          }
        }
      } else {
        const dx = machine.position.x - rootGroup.current.position.x;
        const dz = machine.position.z - rootGroup.current.position.z;
        if (Math.hypot(dx, dz) > 0.0005) {
          rootGroup.current.rotation.set(0, Math.atan2(dx, dz), 0);
        }
      }
      if (dwelling && machine.path?.targetZone === 'campfire_lounge') {
        if (character.id === 'prit-vasani') {
          setCampfireSetupReady(true);
          advanceCampfireSetup(dt);
        }
      } else if (
        currentState === 'walk' &&
        !dwelling &&
        machine.path?.targetZone === 'campfire_lounge' &&
        machine.pathProgress > 0.7 &&
        character.id === 'prit-vasani'
      ) {
        if (!shouldKeepCampfireMess(Math.floor(time / 60))) {
          setCampfireSetupReady(false);
        }
      }
      let targetAvoidX = 0;
      let targetAvoidZ = 0;
      if (!dwelling) {
        const avoid = getNearbyWalker(character.id, machine.position.x, machine.position.z, 0.95);
        if (avoid) {
          const awayX = machine.position.x - avoid.x;
          const awayZ = machine.position.z - avoid.z;
          const dist = Math.hypot(awayX, awayZ) || 0.01;
          const push = Math.min(0.48, (0.95 - dist) * 0.65);
          targetAvoidX = (awayX / dist) * push;
          targetAvoidZ = (awayZ / dist) * push;
        }
      }
      const steerLerp = Math.min(1, animDt * 6);
      avoidOffsetRef.current.x += (targetAvoidX - avoidOffsetRef.current.x) * steerLerp;
      avoidOffsetRef.current.z += (targetAvoidZ - avoidOffsetRef.current.z) * steerLerp;
      const walkX = machine.position.x + avoidOffsetRef.current.x;
      const walkZ = machine.position.z + avoidOffsetRef.current.z;
      rootGroup.current.position.set(walkX, 0, walkZ);
      if (!hasMixerClip) {
        const stride = dwelling ? 0 : Math.sin(time * 6.5) * 0.45;
        setBoneDelta(bones.thigh_l, stride, 0, 0);
        setBoneDelta(bones.thigh_r, -stride, 0, 0);
        setBoneDelta(bones.calf_l, Math.max(0, -stride * 0.7), 0, 0);
        setBoneDelta(bones.calf_r, Math.max(0, stride * 0.7), 0, 0);
        setBoneDelta(bones.upperarm_l, -stride * 0.5, 0, -1.2);
        setBoneDelta(bones.upperarm_r, stride * 0.5, 0, 1.2);
      }
      body.current.position.set(
        0,
        hasMixerClip || dwelling ? 0 : Math.abs(Math.sin(time * 6.5)) * 0.025,
        0
      );
    } else {
      rootGroup.current.position.set(basePos.x, basePos.y ?? 0, basePos.z);
      rootGroup.current.rotation.set(0, baseAngle, 0);

      const breathing = Math.sin(time * 1.3 + motion.phase) * 0.006;
      const pose = seatedNow ? SIT_POSE : STAND_POSE;

      if (hasMixerClip) {
        body.current.position.set(0, (seatedNow ? 0.05 : 0) + breathing, seatedNow ? 0.14 : 0);
        // Subtle additive head/nod motion on top of real baked UAL1/UAL2 clips (no raw T-pose arm overrides)
        if (bones.Head) {
          bones.Head.rotation.x += targets.head[0] * 0.4 + gait.headTilt;
          bones.Head.rotation.y += targets.head[1] * 0.4;
        }
      } else {
        setBoneDelta(bones.thigh_l, pose.thigh, 0, 0);
        setBoneDelta(bones.thigh_r, pose.thigh, 0, 0);
        setBoneDelta(bones.calf_l, pose.calf, 0, 0);
        setBoneDelta(bones.calf_r, pose.calf, 0, 0);

        body.current.position.set(0, -pose.drop + breathing, 0);
        setBoneDelta(bones.Head, targets.head[0], targets.head[1], 0);

        if (currentState === 'work_sit') {
          setBoneDelta(bones.lowerarm_r, pose.lowerArmX + targets.arm[0], 0, -pose.lowerArmZ);
          setBoneDelta(bones.lowerarm_l, pose.lowerArmX + targets.arm[1], 0, pose.lowerArmZ);
        } else if (character.pose === 'pointing') {
          setBoneDelta(bones.upperarm_r, 1.15 + targets.arm[0] * 0.4, 0, 0.35);
        }
      }
    }

    if (bones.Head) {
      bones.Head.getWorldPosition(tempVec);
      tempVec.y += 0.48;
    } else {
      tempVec.set(rootGroup.current.position.x, 1.95, rootGroup.current.position.z);
    }
    tempVec.project(state.camera);
    const visibleOnScreen = tempVec.z >= -1 && tempVec.z <= 1;
    updateCharacterHead(character.id, null, {
      x: (tempVec.x * 0.5 + 0.5) * state.size.width,
      y: (-tempVec.y * 0.5 + 0.5) * state.size.height,
      visible: visibleOnScreen,
    });

    const nearbyWalker =
      currentState === 'walk' && machine.position
        ? getNearbyWalker(character.id, machine.position.x, machine.position.z, 0.9)
        : null;

    tickBubbles(time);
    if (!paused && time > 6) {
      let activity = station.zone;
      if (currentState === 'walk') {
        if (machine.path?.targetZone === 'pantry') {
          activity = 'pantry';
        } else if (machine.path?.targetZone === 'campfire_lounge') {
          activity = character.quirks?.includes('guitar')
            ? 'campfire_guitar'
            : character.id === 'rajvi-adesara'
            ? 'campfire_flute'
            : character.id === 'bhargav-bhagiya'
            ? 'campfire_drum'
            : character.id === 'prit-vasani'
            ? seededRandom(Math.floor(time / 8) + 7) > 0.5
              ? 'campfire_beat'
              : 'campfire_photo'
            : character.id === 'nilay-dhandhukiya'
            ? 'campfire_photo'
            : character.id === 'vivek-khunt'
            ? seededRandom(Math.floor(time / 8) + 3) > 0.5
              ? 'campfire_photo'
              : 'campfire_laugh'
            : 'campfire_sing';
        } else if (nearbyWalker) {
          activity = 'passing_heart';
        } else {
          activity = 'wave_entry';
        }
      } else if (seededRandom(Math.floor(time / 7) * 19 + station.position.x) < 0.3) {
        activity = 'random_ambient';
      }
      tryShowBubble({
        characterId: character.id,
        activity,
        nowSec: time,
        seed: Math.floor(time / 5) * 13 + station.position.x * 7,
      });
    }

    if (window.__world) {
      if (!Array.isArray(window.__world.characters)) {
        window.__world.characters = [];
      }

      let pelvisY = 0;
      if (bones.pelvis) {
        bones.pelvis.getWorldPosition(tempVec);
        pelvisY = tempVec.y;
      }

      let rootTiltDeg = 0;
      if (bones.root) {
        bones.root.getWorldQuaternion(tempQuat);
        tempUp.set(0, 0, 1).applyQuaternion(tempQuat);
        rootTiltDeg = (Math.acos(Math.min(1, Math.max(-1, tempUp.y))) * 180) / Math.PI;
      }

      const clip = character.loops[currentState] ?? Object.values(character.loops)[0];
      const record = {
        id: character.id,
        station: station.id,
        state: currentState,
        clip,
        position: [
          rootGroup.current.position.x,
          rootGroup.current.position.y,
          rootGroup.current.position.z,
        ],
        pelvisY,
        rootTiltDeg,
        hair: `${character.hair}:${character.palette.hair}`,
        shirt: character.palette.shirt,
        trousers: character.palette.trousers,
        anchorName,
      };

      const idx = window.__world.characters.findIndex((entry) => entry.id === character.id);
      if (idx >= 0) {
        window.__world.characters[idx] = record;
      } else {
        window.__world.characters.push(record);
      }
    }
  });

  if (!character) {
    return null;
  }

  const handleTap = (event) => {
    event.stopPropagation();
    const nowSec = performance.now() / 1000;
    updateScene({ selectedCharacter: character.id, activeModal: null });
    tryShowBubble({
      characterId: character.id,
      activity: 'random_ambient',
      nowSec,
      seed: Math.floor(nowSec * 10) + station.position.x * 13,
      force: true,
    });
  };

  return (
    <group
      ref={rootGroup}
      position={[basePos.x, basePos.y ?? 0, basePos.z]}
      rotation={[0, baseAngle, 0]}
      onPointerOver={(event) => {
        event.stopPropagation();
        document.body.style.cursor = 'pointer';
        updateScene({ hoveredCharacter: character.id });
      }}
      onPointerOut={() => {
        document.body.style.cursor = '';
        updateScene({ hoveredCharacter: null });
      }}
      onClick={handleTap}
      name={`character_${character.id}`}
    >
      <group ref={body} scale={CHARACTER_SCALE}>
        <primitive object={object} />
      </group>
    </group>
  );
}

Character.propTypes = {
  station: PropTypes.object.isRequired,
};
