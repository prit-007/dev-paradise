import { useSceneState } from './sceneStore';

export default function WorldLoadingScreen() {
  const { loadProgress, loadLoaded, loadTotal, sceneReady } = useSceneState();

  if (sceneReady) {
    return null;
  }

  const clampedProgress = Math.min(100, Math.max(4, loadProgress));

  return (
    <div
      data-testid="world-loading-screen"
      aria-live="polite"
      className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/95 p-6 backdrop-blur-md"
    >
      <div className="flex w-full max-w-sm flex-col items-center rounded-2xl border border-white/10 bg-slate-900/80 p-6 text-center shadow-2xl">
        <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-[#3fb8ad]">
          Developers Paradise
        </p>
        <h2 className="mt-2 font-heading text-xl font-bold text-slate-100">
          Loading the office
        </h2>
        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-[#3fb8ad] transition-all duration-150"
            style={{ width: `${clampedProgress}%` }}
          />
        </div>
        <div className="mt-3 flex w-full items-center justify-between text-xs text-slate-400">
          <span>
            {loadTotal > 0 ? `Loaded ${loadLoaded} / ${loadTotal} assets` : 'Preparing scene…'}
          </span>
          <span className="font-mono font-semibold tabular-nums text-slate-200">
            {loadProgress}%
          </span>
        </div>
      </div>
    </div>
  );
}
