import { zones } from './zones';
import { stations } from './stations';
import { rosterByStation } from '../characters/roster';

export const LABEL_MODE = 'hover';

const HEIGHTS = {
  entrance: 1.9,
  pantry: 1.9,
  research_lab: 2,
  cofounder_station: 2.1,
  communications_desk: 1.9,
  leadership_bay: 2.1,
  creative_corner: 2,
  engineering_row: 2,
  server_bay: 2.1,
  circulation: 2.2,
  campfire_lounge: 2.2,
};

const stationByZone = new Map(
  stations
    .filter((station) => station.occupant)
    .map((station) => [station.zone, station])
);

export const LABEL_ANCHORS = zones.map((zone) => {
  const station = stationByZone.get(zone.id);
  const occupant = station ? rosterByStation.get(station.id)?.name ?? null : null;
  const anchorPos = station ? station.standPosition ?? station.position : zone.anchor;

  return {
    id: `label_${zone.id}`,
    zone: zone.id,
    text: zone.name,
    hoverText: occupant ? `${zone.name} · ${occupant}` : zone.name,
    anchor: { x: anchorPos.x, z: anchorPos.z },
    position: [anchorPos.x, HEIGHTS[zone.id] ?? 2, anchorPos.z],
    visibleByDefault: false,
  };
});
