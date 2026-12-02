import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { teamMembers } from '../../data/teamMembers';
import { rosterById } from '../characters/roster';
import { updateScene, useSceneState } from './sceneStore';

export default function ProfilePrompt() {
  const { selectedCharacter } = useSceneState();

  useEffect(() => {
    if (!selectedCharacter) {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        updateScene({ selectedCharacter: null });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedCharacter]);

  if (!selectedCharacter) {
    return null;
  }

  const member = teamMembers.find((entry) => entry.slug === selectedCharacter);
  const rosterEntry = rosterById.get(selectedCharacter);
  if (!member) {
    return null;
  }

  const accent = rosterEntry?.palette?.accent ?? '#3fb8ad';

  return (
    <aside
      data-testid="profile-prompt"
      role="dialog"
      aria-label={`${member.name} quick peek`}
      style={{ borderColor: `${accent}66` }}
      className="pointer-events-auto fixed bottom-20 left-6 z-30 w-80 max-w-[calc(100vw-3rem)] rounded-2xl border bg-slate-950/90 p-5 text-slate-100 shadow-2xl backdrop-blur-xl sm:left-10"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {member.thumbnail ? (
            <img
              src={member.thumbnail}
              alt={member.name}
              className="h-11 w-11 rounded-full object-cover ring-2 ring-white/15"
            />
          ) : null}
          <div>
            <h2 className="font-heading text-lg font-bold leading-tight text-white">
              {member.name}
            </h2>
            <p className="text-xs text-slate-300">{member.title}</p>
          </div>
        </div>
        <button
          type="button"
          aria-label="Close profile drawer"
          onClick={() => updateScene({ selectedCharacter: null })}
          className="rounded-full px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-300">{member.description}</p>

      {member.projects?.[0] ? (
        <p className="mt-3 text-[11px] text-slate-400">
          Top project: <span className="font-semibold text-slate-200">{member.projects[0]}</span>
        </p>
      ) : null}

      <div className="mt-4 flex items-center justify-between">
        <Link
          to={`/team/${member.slug}`}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#3fb8ad] px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-[#5cd2c7]"
        >
          View Full Profile →
        </Link>
      </div>
    </aside>
  );
}
