import { teamMembers } from '../../data/teamMembers';
import { rosterById } from '../characters/roster';
import { useSceneState } from './sceneStore';

export default function NameCard() {
  const { hoveredCharacter, selectedCharacter } = useSceneState();

  if (!hoveredCharacter || selectedCharacter) {
    return null;
  }

  const member = teamMembers.find((entry) => entry.slug === hoveredCharacter);
  const rosterEntry = rosterById.get(hoveredCharacter);
  if (!member) {
    return null;
  }

  const accent = rosterEntry?.palette?.accent ?? '#3fb8ad';

  return (
    <div
      data-testid="character-name-card"
      role="status"
      style={{ borderColor: accent }}
      className="pointer-events-none fixed bottom-20 left-6 z-20 max-w-xs rounded-2xl border bg-slate-950/85 px-4 py-3 text-slate-100 shadow-2xl backdrop-blur-md sm:left-10"
    >
      <p className="text-[10px] font-semibold uppercase tracking-[0.22em]" style={{ color: accent }}>
        {member.specialty}
      </p>
      <p className="mt-0.5 font-heading text-base font-bold text-white">{member.name}</p>
      <p className="text-xs text-slate-300">{member.title}</p>
    </div>
  );
}
