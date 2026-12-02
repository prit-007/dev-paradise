export const CLIP_REGISTRY = {
  Idle_Loop: { role: 'idle', posture: 'standing', loop: true, duration: 2.5 },
  Sitting_Idle_Loop: { role: 'sit', posture: 'seated', loop: true, duration: 2.5 },
  Idle_Talking_Loop: { role: 'talk', posture: 'standing', loop: true, duration: 2.93 },
  Sitting_Talking_Loop: { role: 'talk', posture: 'seated', loop: true, duration: 2.93 },
  Walk_Loop: { role: 'walk', posture: 'standing', loop: true, duration: 1.0 },
  Walk_Formal_Loop: { role: 'walk', posture: 'standing', loop: true, duration: 1.2 },
  Walk_Carry_Loop: { role: 'carry', posture: 'standing', loop: true, duration: 1.0 },
  Idle_FoldArms_Loop: { role: 'idle', posture: 'standing', loop: true, duration: 2.5 },
  Idle_TalkingPhone_Loop: { role: 'talk', posture: 'standing', loop: true, duration: 2.5 },
  Idle_Torch_Loop: { role: 'idle', posture: 'standing', loop: true, duration: 2.5 },
  Dance_Loop: { role: 'celebrate', posture: 'standing', loop: true, duration: 2.5 },
  Chest_Open: { role: 'work', posture: 'standing', loop: false, duration: 1.4 },
  Yes: { role: 'celebrate', posture: 'standing', loop: false, duration: 1.1 },
  Interact: { role: 'work', posture: 'standing', loop: false, duration: 1.3 },
  PickUp_Table: { role: 'carry', posture: 'standing', loop: false, duration: 1.2 },
  Consume: { role: 'drink', posture: 'standing', loop: false, duration: 1.8 },
};

export const BAKED_CLIP_NAMES = Object.keys(CLIP_REGISTRY);
