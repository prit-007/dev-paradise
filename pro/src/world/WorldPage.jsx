import { Link } from 'react-router-dom';
import WorldCanvas from './scene/WorldCanvas';

export default function WorldPage() {
  return (
    <main
      data-testid="world-page"
      className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-slate-100"
    >
      <div className="absolute inset-0 bg-[#0b1220]">
        <WorldCanvas />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col justify-end gap-4 p-8 sm:p-12">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
          Phase 0 stub
        </p>
        <h1 className="font-heading text-4xl font-black sm:text-5xl">World Route</h1>
        <p className="max-w-md text-sm leading-relaxed text-slate-300">
          The office scene is not built yet. This placeholder reserves the route, the test
          harness and the asset manifest pipeline.
        </p>
        <Link
          to="/"
          className="w-fit rounded-full border border-slate-600 px-5 py-2 text-sm font-medium text-slate-200 transition-colors duration-200 hover:border-cyan-300 hover:text-cyan-200"
        >
          Back to the site
        </Link>
      </div>
    </main>
  );
}
