import { Link } from 'react-router-dom';
import { teamMembers } from '../../data/teamMembers';
import { rosterById } from '../characters/roster';
import { updateScene, useSceneState } from './sceneStore';

export default function StaticPoster() {
  const { webglAvailable } = useSceneState();

  return (
    <section
      data-testid="static-poster"
      aria-label="Static office overview"
      className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 pb-24 pt-28 sm:px-10"
    >
      <div className="overflow-hidden rounded-3xl border border-white/10 bg-slate-900/80 shadow-2xl backdrop-blur-md">
        <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-950">
          <img
            src="/assets/world/poster-establishing.png"
            alt="Developers Paradise 3D office establishing view"
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 via-slate-950/40 to-transparent p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#3fb8ad]">
              {webglAvailable ? 'Static View' : 'WebGL Unavailable — Static Fallback'}
            </p>
            <h2 className="mt-1 font-heading text-2xl font-bold text-white">
              Meet the Developers Paradise Studio
            </h2>
          </div>
        </div>

        <div className="p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-300">
              Seven team stations around the central table and outdoor campfire deck.
            </p>
            {webglAvailable ? (
              <button
                type="button"
                data-testid="resume-3d-view"
                onClick={() => updateScene({ staticView: false })}
                className="rounded-full bg-[#3fb8ad] px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-[#5cd2c7]"
              >
                Switch to 3D View
              </button>
            ) : null}
          </div>

          <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {teamMembers.map((member) => {
              const entry = rosterById.get(member.slug);
              const accent = entry?.palette?.accent ?? '#3fb8ad';
              return (
                <li
                  key={member.slug}
                  style={{ borderColor: `${accent}44` }}
                  className="rounded-2xl border bg-slate-950/70 p-4 transition hover:bg-slate-900"
                >
                  <p
                    className="text-[10px] font-semibold uppercase tracking-[0.2em]"
                    style={{ color: accent }}
                  >
                    {member.specialty}
                  </p>
                  <h3 className="mt-1 font-heading text-base font-bold text-white">
                    {member.name}
                  </h3>
                  <p className="text-xs text-slate-400">{member.title}</p>
                  <Link
                    to={`/team/${member.slug}`}
                    className="mt-3 inline-block text-xs font-semibold text-[#3fb8ad] hover:underline"
                  >
                    View Full Profile →
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
