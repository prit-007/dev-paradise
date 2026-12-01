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

export const FAST_CYCLE_SECONDS = 120;
export const REAL_CYCLE_SECONDS = 86400;
