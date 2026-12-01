export const TIME_BANDS = {
  morning: {
    id: 'morning',
    sun: { color: '#fff1dc', intensity: 2.1 },
    ambient: { color: '#d6e0ee', intensity: 0.62 },
    hemisphere: { sky: '#d8e8ff', ground: '#5c5647', intensity: 0.6 },
    sky: { top: '#9fc4ee', bottom: '#e8dcc6' },
    fog: { color: '#cfd9e4', near: 70, far: 240 },
    pendant: 0,
    campfire: 0.25,
    lamps: 0,
  },
  day: {
    id: 'day',
    sun: { color: '#fff6e8', intensity: 2.4 },
    ambient: { color: '#cdd6e0', intensity: 0.55 },
    hemisphere: { sky: '#cfe4ff', ground: '#5a5548', intensity: 0.55 },
    sky: { top: '#8fb8e8', bottom: '#dfe8ee' },
    fog: { color: '#c9d6e2', near: 75, far: 250 },
    pendant: 0,
    campfire: 0.1,
    lamps: 0,
  },
  evening: {
    id: 'evening',
    sun: { color: '#ffd9a8', intensity: 1.5 },
    ambient: { color: '#c9c2bd', intensity: 0.42 },
    hemisphere: { sky: '#e0b98f', ground: '#4a4438', intensity: 0.4 },
    sky: { top: '#6b7fae', bottom: '#f0b783' },
    fog: { color: '#c7b49f', near: 55, far: 210 },
    pendant: 0.85,
    campfire: 0.8,
    lamps: 1,
  },
  night: {
    id: 'night',
    sun: { color: '#9fb6d8', intensity: 0.5 },
    ambient: { color: '#3d4757', intensity: 0.3 },
    hemisphere: { sky: '#31405c', ground: '#22262e', intensity: 0.3 },
    sky: { top: '#101a2e', bottom: '#2b3550' },
    fog: { color: '#26303f', near: 45, far: 190 },
    pendant: 1,
    campfire: 1,
    lamps: 1,
  },
  weekend: {
    id: 'weekend',
    sun: { color: '#fff2df', intensity: 2.2 },
    ambient: { color: '#ccd5df', intensity: 0.55 },
    hemisphere: { sky: '#cfe4ff', ground: '#5a5548', intensity: 0.55 },
    sky: { top: '#95bce9', bottom: '#e6ecef' },
    fog: { color: '#cbd7e2', near: 72, far: 245 },
    pendant: 0,
    campfire: 0.3,
    lamps: 0,
  },
};

const IST_OFFSET_MINUTES = 330;

export function toIst(date) {
  const utc = date.getTime() + date.getTimezoneOffset() * 60000;
  return new Date(utc + IST_OFFSET_MINUTES * 60000);
}

export function bandFor(date) {
  const ist = toIst(date);
  const day = ist.getDay();
  const hour = ist.getHours();
  const minute = ist.getMinutes();
  const total = hour * 60 + minute;

  if (day === 0 || day === 6) {
    return 'weekend';
  }

  if (total >= 360 && total < 660) {
    return 'morning';
  }

  if (total >= 660 && total < 1020) {
    return 'day';
  }

  if (total >= 1020 && total < 1200) {
    return 'evening';
  }

  return 'night';
}

export function lightingForBand(bandId) {
  return TIME_BANDS[bandId] ?? TIME_BANDS.day;
}

const lerpNum = (a, b, t) => a + (b - a) * t;

const parseHex = (hex) => {
  const clean = hex.replace('#', '');
  const value = parseInt(clean, 16);
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255];
};

const lerpHex = (hexA, hexB, t) => {
  const a = parseHex(hexA);
  const b = parseHex(hexB);
  const r = Math.round(lerpNum(a[0], b[0], t));
  const g = Math.round(lerpNum(a[1], b[1], t));
  const bl = Math.round(lerpNum(a[2], b[2], t));
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
};

const blendBands = (fromId, toId, t) => {
  const a = TIME_BANDS[fromId];
  const b = TIME_BANDS[toId];
  return {
    id: t < 0.5 ? a.id : b.id,
    sun: {
      color: lerpHex(a.sun.color, b.sun.color, t),
      intensity: lerpNum(a.sun.intensity, b.sun.intensity, t),
    },
    ambient: {
      color: lerpHex(a.ambient.color, b.ambient.color, t),
      intensity: lerpNum(a.ambient.intensity, b.ambient.intensity, t),
    },
    hemisphere: {
      sky: lerpHex(a.hemisphere.sky, b.hemisphere.sky, t),
      ground: lerpHex(a.hemisphere.ground, b.hemisphere.ground, t),
      intensity: lerpNum(a.hemisphere.intensity, b.hemisphere.intensity, t),
    },
    sky: {
      top: lerpHex(a.sky.top, b.sky.top, t),
      bottom: lerpHex(a.sky.bottom, b.sky.bottom, t),
    },
    fog: {
      color: lerpHex(a.fog.color, b.fog.color, t),
      near: lerpNum(a.fog.near, b.fog.near, t),
      far: lerpNum(a.fog.far, b.fog.far, t),
    },
    pendant: lerpNum(a.pendant, b.pendant, t),
    campfire: lerpNum(a.campfire, b.campfire, t),
    lamps: lerpNum(a.lamps, b.lamps, t),
  };
};

export function lightingForTime(date) {
  const ist = toIst(date);
  const day = ist.getDay();
  if (day === 0 || day === 6) {
    return TIME_BANDS.weekend;
  }

  const total = ist.getHours() * 60 + ist.getMinutes();

  // Dawn transition: 05:30 (330) -> 07:00 (420)
  if (total >= 330 && total < 420) {
    return blendBands('night', 'morning', (total - 330) / 90);
  }
  // Morning -> Day transition: 10:00 (600) -> 11:30 (690)
  if (total >= 600 && total < 690) {
    return blendBands('morning', 'day', (total - 600) / 90);
  }
  // Dusk transition: 16:30 (990) -> 18:00 (1080)
  if (total >= 990 && total < 1080) {
    return blendBands('day', 'evening', (total - 990) / 90);
  }
  // Evening -> Night transition: 19:30 (1170) -> 20:30 (1230)
  if (total >= 1170 && total < 1230) {
    return blendBands('evening', 'night', (total - 1170) / 60);
  }

  return lightingForBand(bandFor(date));
}

export const FAST_CYCLE_SECONDS = 120;
export const REAL_CYCLE_SECONDS = 86400;
