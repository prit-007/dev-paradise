import { Link } from 'react-router-dom';
import manifest from './assets/manifest.json';

const assets = manifest.assets ?? [];

export default function WorldCreditsPage() {
  const ccByCount = assets.filter((item) => item.license && item.license.startsWith('CC-BY')).length;
  const cc0Count = assets.filter((item) => item.license === 'CC0-1.0').length;

  return (
    <main
      data-testid="world-credits-page"
      className="min-h-screen bg-slate-950 px-6 py-12 text-slate-100 sm:px-10"
    >
      <div className="mx-auto max-w-5xl">
        <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-[#3fb8ad]">
              Developers Paradise · 3D Office Attribution
            </p>
            <h1 className="mt-1 font-heading text-3xl font-black text-white">
              World Asset Credits
            </h1>
            <p className="mt-2 text-sm text-slate-300">
              {assets.length} manifest assets ({cc0Count} CC0-1.0, {ccByCount} CC-BY).
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              to="/world"
              className="rounded-full bg-[#3fb8ad] px-4 py-2 text-xs font-bold text-slate-950 transition hover:bg-[#5cd2c7]"
            >
              Back to /world
            </Link>
            <Link
              to="/"
              className="rounded-full border border-white/15 px-4 py-2 text-xs font-semibold text-slate-200 transition hover:border-[#3fb8ad]"
            >
              Home
            </Link>
          </div>
        </header>

        <div className="mt-8 overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/60">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-slate-400">
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Asset</th>
                <th className="px-4 py-3">Author</th>
                <th className="px-4 py-3">License</th>
                <th className="px-4 py-3">Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {assets.map((asset) => (
                <tr key={asset.id} data-testid={`credit-row-${asset.id}`} className="hover:bg-white/5">
                  <td className="px-4 py-2.5 font-mono font-semibold text-[#3fb8ad]">{asset.id}</td>
                  <td className="px-4 py-2.5 text-slate-100">{asset.name}</td>
                  <td className="px-4 py-2.5 text-slate-300">{asset.author}</td>
                  <td className="px-4 py-2.5">
                    <a
                      href={asset.license_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-amber-300 hover:underline"
                    >
                      {asset.license}
                    </a>
                  </td>
                  <td className="px-4 py-2.5">
                    <a
                      href={asset.source_url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-slate-300 underline hover:text-white"
                    >
                      Source
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
