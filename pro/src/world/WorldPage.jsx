import { Link } from 'react-router-dom';
import WorldCanvas from './scene/WorldCanvas';

export default function WorldPage() {
  return (
    <main
      data-testid="world-page"
      className="relative min-h-screen w-full bg-slate-950 text-slate-100"
    >
      <div className="fixed inset-0 z-0">
        <WorldCanvas />
      </div>

      <div className="relative z-10 h-[900vh]" aria-hidden="true" />

      <div className="pointer-events-none fixed inset-0 z-20 flex flex-col justify-between p-6 sm:p-10">
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-cyan-300">
              Developers Paradise
            </p>
            <h1 className="font-heading text-2xl font-black sm:text-3xl">The office</h1>
          </div>
          <Link
            to="/"
            className="pointer-events-auto rounded-full border border-slate-600 px-4 py-2 text-sm font-medium text-slate-200 transition-colors duration-200 hover:border-cyan-300 hover:text-cyan-200"
          >
            Back to the site
          </Link>
        </header>

        <p className="max-w-xs text-sm leading-relaxed text-slate-300">
          Scroll to walk through the office. Every station belongs to one of the seven people on
          the team.
        </p>
      </div>
    </main>
  );
}
