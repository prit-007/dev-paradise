import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { roster } from '../characters/roster';
import { zones } from '../data/zones';
import { subscribeLabels } from './labelStore';
import { updateScene, useSceneState } from './sceneStore';

export default function AccessibleRoster() {
  const { cameraZone } = useSceneState();
  const [hoveredZone, setHoveredZone] = useState(null);

  useEffect(
    () =>
      subscribeLabels(({ hovered }) => {
        setHoveredZone(hovered || null);
      }),
    []
  );

  const activeZoneId = hoveredZone ?? cameraZone;
  const activeZoneObj = zones.find((zone) => zone.id === activeZoneId);
  const liveZone = activeZoneObj?.name ?? activeZoneObj?.label ?? '';

  return (
    <nav
      aria-label="Office team and stations"
      data-testid="accessible-roster"
      className="group sr-only focus-within:not-sr-only focus-within:fixed focus-within:left-6 focus-within:top-24 focus-within:z-30 focus-within:rounded-xl focus-within:border focus-within:border-white/15 focus-within:bg-slate-950/95 focus-within:p-3 focus-within:text-xs focus-within:text-slate-100 focus-within:shadow-xl"
    >
      <p className="mb-2 font-semibold uppercase tracking-wider text-[#3fb8ad] opacity-0 group-focus-within:opacity-100">
        Team Roster
      </p>
      <ul className="space-y-1">
        {roster.map((character) => (
          <li key={character.id} className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() =>
                updateScene({
                  selectedCharacter: character.id,
                  hoveredCharacter: null,
                  activeModal: null,
                })
              }
              className="flex-1 rounded px-2 py-1 text-left opacity-0 hover:bg-white/10 focus:bg-white/15 focus:outline-none group-focus-within:opacity-100"
            >
              {character.name}
            </button>
            <Link
              to={`/team/${character.id}`}
              aria-label={`${character.name} profile`}
              className="rounded px-1.5 py-0.5 text-[10px] font-semibold text-[#3fb8ad] opacity-0 hover:bg-white/10 focus:bg-white/15 focus:outline-none group-focus-within:opacity-100"
            >
              Profile →
            </Link>
          </li>
        ))}
        <li className="border-t border-white/10 pt-1">
          <button
            type="button"
            onClick={() =>
              updateScene({ activeModal: 'projects', selectedCharacter: null, hoveredCharacter: null })
            }
            className="w-full rounded px-2 py-1 text-left text-[#3fb8ad] opacity-0 hover:bg-white/10 focus:bg-white/15 focus:outline-none group-focus-within:opacity-100"
          >
            Studio Projects
          </button>
        </li>
        <li>
          <button
            type="button"
            onClick={() =>
              updateScene({ activeModal: 'contact', selectedCharacter: null, hoveredCharacter: null })
            }
            className="w-full rounded px-2 py-1 text-left text-[#f0a44a] opacity-0 hover:bg-white/10 focus:bg-white/15 focus:outline-none group-focus-within:opacity-100"
          >
            Contact HQ
          </button>
        </li>
      </ul>
      <div aria-live="polite" data-testid="zone-live-region" className="sr-only">
        {liveZone ? `Zone: ${liveZone}` : ''}
      </div>
    </nav>
  );
}
