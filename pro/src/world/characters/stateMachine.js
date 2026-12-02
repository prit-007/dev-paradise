export const STATES = [
  'idle_stand',
  'idle_sit',
  'work_stand',
  'work_sit',
  'walk',
  'break_sit',
  'break_stand',
];

export const STATE_TABLE = {
  idle_stand: {
    minDuration: 3,
    next: ['work_stand', 'break_stand', 'walk'],
  },
  idle_sit: {
    minDuration: 4,
    next: ['work_sit', 'break_sit'],
  },
  work_stand: {
    minDuration: 5,
    next: ['idle_stand', 'break_stand', 'walk'],
  },
  work_sit: {
    minDuration: 8,
    next: ['idle_sit', 'break_sit'],
  },
  walk: {
    minDuration: 0.5,
    next: ['idle_stand', 'idle_sit', 'work_stand', 'work_sit', 'break_sit', 'break_stand'],
  },
  break_sit: {
    minDuration: 5,
    next: ['idle_sit', 'walk'],
  },
  break_stand: {
    minDuration: 4,
    next: ['idle_stand', 'walk'],
  },
};

export const CROSS_FADE_SECONDS = 0.4;

export const minimumDuration = (state) => STATE_TABLE[state]?.minDuration ?? 0;

export const isTransitionAllowed = (from, to) =>
  Boolean(STATE_TABLE[from]?.next.includes(to));

const pathLength = (path) => {
  if (!path?.points?.length) {
    return 0;
  }

  let total = 0;
  for (let i = 1; i < path.points.length; i += 1) {
    const from = path.points[i - 1];
    const to = path.points[i];
    total += Math.hypot(to.x - from.x, to.z - from.z);
  }

  return total;
};

const interpolatePath = (path, progress) => {
  const points = path?.points;
  if (!points?.length) {
    return null;
  }

  if (points.length === 1 || progress <= 0) {
    return { x: points[0].x, z: points[0].z };
  }

  if (progress >= 1) {
    const last = points[points.length - 1];
    return { x: last.x, z: last.z };
  }

  const total = pathLength(path);
  if (total <= 0) {
    return { x: points[0].x, z: points[0].z };
  }

  let remaining = progress * total;
  for (let i = 1; i < points.length; i += 1) {
    const from = points[i - 1];
    const to = points[i];
    const segLen = Math.hypot(to.x - from.x, to.z - from.z);
    if (segLen > 0 && remaining <= segLen) {
      const t = remaining / segLen;
      return {
        x: from.x + (to.x - from.x) * t,
        z: from.z + (to.z - from.z) * t,
      };
    }
    remaining -= segLen;
  }

  const last = points[points.length - 1];
  return { x: last.x, z: last.z };
};

export function createStateMachine({
  initial = 'idle_stand',
  random = Math.random,
  pathProvider = null,
} = {}) {
  let state = initial;
  let elapsed = 0;
  let pending = null;
  let activePath = null;
  let pathProgress = 0;
  let dwellElapsed = 0;
  let dwellDone = false;

  const enter = (next, config = {}) => {
    state = next;
    elapsed = 0;
    pending = null;
    dwellElapsed = 0;
    dwellDone = false;

    if (next === 'walk') {
      activePath = config.path ?? null;
      pathProgress = 0;
    } else {
      activePath = null;
    }
  };

  const pickNext = () => {
    const options = STATE_TABLE[state].next.filter((option) => {
      if (option !== 'walk') {
        return true;
      }
      return Boolean(pathProvider?.(state));
    });

    if (options.length === 0) {
      return null;
    }

    const index = Math.min(options.length - 1, Math.floor(random() * options.length));
    const chosen = options[index];

    if (chosen === 'walk') {
      return { next: chosen, config: { path: pathProvider(state) } };
    }

    return { next: chosen, config: {} };
  };

  return {
    get state() {
      return state;
    },
    get elapsed() {
      return elapsed;
    },
    get path() {
      return activePath;
    },
    get pathProgress() {
      return pathProgress;
    },
    get isDwelling() {
      if (state !== 'walk' || !activePath?.dwellSeconds || dwellDone) {
        return false;
      }
      const dwellAt = activePath.dwellAt ?? 0.5;
      return pathProgress >= dwellAt && dwellElapsed < activePath.dwellSeconds;
    },
    get position() {
      return state === 'walk' ? interpolatePath(activePath, pathProgress) : null;
    },
    request(next, config = {}) {
      if (!STATES.includes(next)) {
        return false;
      }

      if (next === 'walk' && !config.path?.points?.length) {
        return false;
      }

      if (!isTransitionAllowed(state, next)) {
        return false;
      }

      pending = { next, config };
      return true;
    },
    force(next, config = {}) {
      if (!STATES.includes(next)) {
        return false;
      }

      if (next === 'walk' && !config.path?.points?.length) {
        return false;
      }

      enter(next, config);
      return true;
    },
    update(dt) {
      const step = Math.max(0, dt);
      elapsed += step;

      if (state === 'walk') {
        if (activePath) {
          const dwellSeconds = activePath.dwellSeconds ?? 0;
          const dwellAt = activePath.dwellAt ?? 0.5;
          const total = pathLength(activePath);
          const speed = activePath.speed ?? 1.2;
          const nextProgress =
            total > 0 ? Math.min(1, pathProgress + (step * speed) / total) : 1;

          if (dwellSeconds > 0 && !dwellDone && nextProgress >= dwellAt) {
            pathProgress = dwellAt;
            dwellElapsed += step;
            if (dwellElapsed >= dwellSeconds) {
              dwellDone = true;
            }
            return state;
          }

          pathProgress = nextProgress;

          if (pathProgress >= 1) {
            const arrival = activePath.arrivalState ?? 'idle_stand';
            enter(arrival, {});
          }
        }

        return state;
      }

      if (elapsed < minimumDuration(state)) {
        return state;
      }

      const transition = pending ?? pickNext();

      if (!transition) {
        return state;
      }

      if (!isTransitionAllowed(state, transition.next)) {
        pending = null;
        return state;
      }

      if (transition.next === 'walk' && !transition.config.path?.points?.length) {
        pending = null;
        return state;
      }

      enter(transition.next, transition.config);
      return state;
    },
  };
}
