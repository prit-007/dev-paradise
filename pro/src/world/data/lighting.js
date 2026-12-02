import { ACCENT_COLORS } from './palette';

export const LIGHT_RIG = {
  sun: {
    id: 'sun',
    color: '#fff6e8',
    intensity: 2.4,
    position: [-18, 20, -12],
    castShadow: true,
  },
  ambient: {
    id: 'ambient_fill',
    color: '#cdd6e0',
    intensity: 0.55,
  },
  hemisphere: {
    id: 'hemisphere_fill',
    sky: '#cfe4ff',
    ground: '#5a5548',
    intensity: 0.55,
  },
  pendants: [
    { id: 'pendant_leadership', position: [-8.2, 2.95, -4.4], intensity: 2.4, distance: 8 },
    { id: 'pendant_engineering', position: [0.4, 2.95, -5.6], intensity: 2.4, distance: 8 },
    { id: 'pendant_creative', position: [-4.5, 2.95, -5.6], intensity: 2.4, distance: 8 },
    { id: 'pendant_communications', position: [10.6, 2.95, 4.8], intensity: 2.4, distance: 8 },
    { id: 'pendant_research', position: [-8.0, 2.95, 4.4], intensity: 2.4, distance: 8 },
    { id: 'pendant_cofounder', position: [4.8, 2.95, 4.4], intensity: 2.4, distance: 8 },
    { id: 'pendant_server', position: [6.9, 2.95, -5.5], intensity: 2.2, distance: 7 },
    { id: 'pendant_central_table', position: [0, 2.95, 0], intensity: 2.6, distance: 9 },
  ].map((pendant) => ({ ...pendant, color: ACCENT_COLORS.amber })),
  zoneLights: [],
};

export const WARM_LIGHTS = [
  {
    id: 'campfire',
    warm: true,
    color: ACCENT_COLORS.amber,
    intensity: 11,
    position: [10.5, 1.1, -12],
    distance: 16,
  },
];

export const NIGHT_BANDS = ['evening', 'night'];
