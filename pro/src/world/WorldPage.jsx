import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import WorldCanvas from './scene/WorldCanvas';
import ZoneLabels from './ui/ZoneLabels';
import WorldControls from './ui/WorldControls';
import WorldLoadingScreen from './ui/WorldLoadingScreen';
import BubbleOverlay from './ui/BubbleOverlay';
import NameCard from './ui/NameCard';
import ProfilePrompt from './ui/ProfilePrompt';
import ProjectShowcase from './ui/ProjectShowcase';
import ContactModal from './ui/ContactModal';
import AccessibleRoster from './ui/AccessibleRoster';
import ScrollHint from './ui/ScrollHint';
import StaticPoster from './ui/StaticPoster';
import { detectWebGLSupport } from './data/deviceTier';
import { useWorldAudio } from './audio/useWorldAudio';
import { toIst } from './data/timeOfDay';
import { updateScene, useSceneState } from './ui/sceneStore';

const formatIstClock = (date) => {
  const ist = toIst(date);
  const weekday = ist.toLocaleDateString('en-US', { weekday: 'short' });
  const day = ist.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const hh = String(ist.getHours()).padStart(2, '0');
  const mm = String(ist.getMinutes()).padStart(2, '0');
  const ss = String(ist.getSeconds()).padStart(2, '0');
  return { weekday, day, time: `${hh}:${mm}:${ss} IST` };
};

export default function WorldPage() {
  const { virtualNow, fastCycle, paused, staticView, webglAvailable } = useSceneState();
  const [now, setNow] = useState(() => new Date());

  useWorldAudio();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const forcedOff = params.get('webgl') === 'off';
    const supported = !forcedOff && detectWebGLSupport();
    updateScene({ webglAvailable: supported, staticView: !supported });
  }, []);

  useEffect(() => {
    if (paused || fastCycle) {
      return undefined;
    }
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [paused, fastCycle]);

  const clock = formatIstClock(fastCycle || paused ? new Date(virtualNow) : now);

  const showStatic = !webglAvailable || staticView;

  return (
    <main
      data-testid="world-page"
      className="relative min-h-screen w-full bg-slate-950 text-slate-100"
    >
      {showStatic ? (
        <StaticPoster />
      ) : (
        <>
          <div className="fixed inset-0 z-0">
            <WorldCanvas />
          </div>

          <ZoneLabels />
          <BubbleOverlay />
          <NameCard />
          <ProfilePrompt />
          <ProjectShowcase />
          <ContactModal />
          <ScrollHint />
          <WorldLoadingScreen />

          <div className="pointer-events-none relative z-10 h-[900vh]" aria-hidden="true" />
        </>
      )}

      <AccessibleRoster />
      <WorldControls />

      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 sm:p-10">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#3fb8ad]">
              Developers Paradise
            </p>
            <h1 className="font-heading text-2xl font-black tracking-tight text-slate-100 sm:text-3xl">
              The office
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <div
              data-testid="office-clock-badge"
              className="pointer-events-auto hidden items-center gap-2.5 rounded-full border border-white/10 bg-slate-950/65 px-4 py-2 text-xs text-slate-200 shadow-lg backdrop-blur-md sm:flex"
            >
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#3fb8ad]" />
              <span className="font-semibold text-[#3fb8ad]">{clock.weekday}</span>
              <span className="text-slate-400">·</span>
              <span>{clock.day}</span>
              <span className="text-slate-400">·</span>
              <span className="font-mono font-semibold tabular-nums text-slate-100">
                {clock.time}
              </span>
            </div>
            <Link
              to="/world/credits"
              className="pointer-events-auto hidden rounded-full border border-white/10 bg-slate-950/65 px-3.5 py-2 text-xs font-medium text-slate-300 shadow-lg backdrop-blur-md transition-colors duration-200 hover:border-[#3fb8ad]/60 hover:text-[#3fb8ad] sm:inline-flex"
            >
              Credits
            </Link>
            <Link
              to="/"
              className="pointer-events-auto rounded-full border border-white/10 bg-slate-950/65 px-4 py-2 text-sm font-medium text-slate-200 shadow-lg backdrop-blur-md transition-colors duration-200 hover:border-[#3fb8ad]/60 hover:text-[#3fb8ad]"
            >
              Back to the site
            </Link>
          </div>
        </header>
      </div>
    </main>
  );
}
