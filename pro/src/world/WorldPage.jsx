import { Link } from 'react-router-dom';
import WorldCanvas from './scene/WorldCanvas';
import ZoneLabels from './ui/ZoneLabels';
import WorldControls from './ui/WorldControls';

export default function WorldPage() {
  return (
    <main
      data-testid="world-page"
      className="relative min-h-screen w-full bg-slate-950 text-slate-100"
    >
      <div className="fixed inset-0 z-0">
        <WorldCanvas />
      </div>

      <ZoneLabels />
      <WorldControls />

      <div className="pointer-events-none relative z-10 h-[900vh]" aria-hidden="true" />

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
          <Link
            to="/"
            className="pointer-events-auto rounded-full border border-white/10 bg-slate-950/65 px-4 py-2 text-sm font-medium text-slate-200 shadow-lg backdrop-blur-md transition-colors duration-200 hover:border-[#3fb8ad]/60 hover:text-[#3fb8ad]"
          >
            Back to the site
          </Link>
        </header>
      </div>
    </main>
  );
}
