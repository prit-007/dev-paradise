import PropTypes from 'prop-types';
import { useSceneState, updateScene } from './sceneStore';

const Icon = ({ children }) => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.8">
    {children}
  </svg>
);

Icon.propTypes = {
  children: PropTypes.node,
};

const MOOD_CYCLE = [null, 'day', 'night'];
const MOOD_LABELS = {
  null: 'Live IST',
  day: 'Day',
  night: 'Night',
};

export default function WorldControls() {
  const { fastCycle, paused, bandOverride, reducedMotion, staticView, webglAvailable } =
    useSceneState();

  const cycleMood = () => {
    const idx = MOOD_CYCLE.indexOf(bandOverride);
    const next = MOOD_CYCLE[(idx + 1) % MOOD_CYCLE.length];
    updateScene({ bandOverride: next });
  };

  const resetCamera = () => {
    updateScene({ selectedCharacter: null, activeModal: null });
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div
      data-testid="world-controls"
      className="pointer-events-auto fixed bottom-4 right-4 z-20 flex items-center gap-1 rounded-full border border-white/10 bg-slate-950/70 p-1 text-slate-200 shadow-lg backdrop-blur"
    >
      {webglAvailable ? (
        <button
          type="button"
          aria-label={staticView ? 'Switch to 3D scene' : 'Switch to static view'}
          aria-pressed={staticView}
          data-testid="toggle-static-view"
          onClick={() => updateScene({ staticView: !staticView })}
          className={`rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
            staticView ? 'bg-teal-400/20 text-teal-200' : 'text-slate-300 hover:bg-white/10'
          }`}
        >
          {staticView ? '3D' : 'Static'}
        </button>
      ) : null}
      <button
        type="button"
        aria-label={`Mood and time: ${MOOD_LABELS[String(bandOverride)]}`}
        data-testid="toggle-mood"
        onClick={cycleMood}
        className={`rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
          bandOverride ? 'bg-amber-400/20 text-amber-200' : 'text-slate-300 hover:bg-white/10'
        }`}
      >
        {MOOD_LABELS[String(bandOverride)]}
      </button>
      <button
        type="button"
        aria-label="Reset camera view"
        data-testid="reset-camera"
        onClick={resetCamera}
        className="rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-slate-300 transition hover:bg-white/10"
      >
        <Icon>
          <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
          <path d="M3 3v5h5" />
        </Icon>
      </button>
      <button
        type="button"
        aria-label="Speed up the day cycle"
        aria-pressed={fastCycle}
        data-testid="toggle-fast-cycle"
        onClick={() => updateScene({ fastCycle: !fastCycle })}
        className={`rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
          fastCycle ? 'bg-teal-400/20 text-teal-200' : 'text-slate-300 hover:bg-white/10'
        }`}
      >
        <Icon>
          <circle cx="12" cy="12" r="8" />
          <path d="M12 7v5l3 2" />
        </Icon>
      </button>
      <button
        type="button"
        aria-label={paused ? 'Resume the scene' : 'Pause the scene'}
        aria-pressed={paused}
        data-testid="toggle-pause"
        onClick={() => updateScene({ paused: !paused })}
        className={`rounded-full px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] transition ${
          paused ? 'bg-amber-400/20 text-amber-200' : 'text-slate-300 hover:bg-white/10'
        }`}
      >
        {paused ? (
          <Icon>
            <path d="M8 5l11 7-11 7z" />
          </Icon>
        ) : (
          <Icon>
            <path d="M9 5v14M15 5v14" />
          </Icon>
        )}
      </button>
    </div>
  );
}
