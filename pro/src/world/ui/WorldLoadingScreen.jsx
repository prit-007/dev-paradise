import { useEffect, useState } from 'react';
import { useSceneState } from './sceneStore';

export default function WorldLoadingScreen() {
  const { loadProgress, loadLoaded, loadTotal, sceneReady } = useSceneState();
  const [mounted, setMounted] = useState(true);

  useEffect(() => {
    if (!sceneReady) {
      setMounted(true);
      return undefined;
    }

    const timer = setTimeout(() => setMounted(false), 450);
    return () => clearTimeout(timer);
  }, [sceneReady]);

  if (!mounted) {
    return null;
  }

  return (
    <div
      data-testid="world-loading-screen"
      aria-live="polite"
      className={`fixed inset-0 z-30 flex items-center justify-center bg-slate-950/95 backdrop-blur-md transition-opacity duration-400 ${
        sceneReady ? 'pointer-events-none opacity-0' : 'opacity-100'
      }`}
    >
      <div className="w-full max-w-sm px-6 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#3fb8ad]">
          Developers Paradise
        </p>
        <h2 className="mt-2 font-heading text-xl font-bold text-slate-100">
          Loading the office
        </h2>
        <div className="mt-5 h-2 w-full overflow-hidden rounded-full bg-slate-800">
          <div
            className="h-full rounded-full bg-[#3fb8ad] transition-all duration-200"
            style={{ width: `${Math.max(4, loadProgress)}%` }}
          />
        </div>
        <div className="mt-2.5 flex items-center justify-between text-xs text-slate-400">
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
