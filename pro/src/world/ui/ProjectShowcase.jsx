import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { projects } from '../../data/projects';
import { updateScene, useSceneState } from './sceneStore';

export default function ProjectShowcase() {
  const { activeModal } = useSceneState();

  useEffect(() => {
    if (activeModal !== 'projects') {
      return undefined;
    }

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        updateScene({ activeModal: null });
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeModal]);

  if (activeModal !== 'projects') {
    return null;
  }

  return (
    <aside
      data-testid="project-showcase-modal"
      role="dialog"
      aria-label="Featured studio projects"
      className="pointer-events-auto fixed bottom-20 right-6 z-30 w-96 max-w-[calc(100vw-3rem)] rounded-2xl border border-[#3fb8ad]/40 bg-slate-950/90 p-5 text-slate-100 shadow-2xl backdrop-blur-xl sm:right-10"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold text-white">Studio Projects</h2>
        <button
          type="button"
          aria-label="Close projects drawer"
          onClick={() => updateScene({ activeModal: null })}
          className="rounded-full px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>
      <ul className="mt-3 space-y-2.5">
        {projects.slice(0, 4).map((project) => (
          <li
            key={project.id}
            className="rounded-xl border border-white/10 bg-white/5 p-3 text-xs"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-white">{project.title}</span>
              <span className="text-[10px] uppercase tracking-wider text-[#3fb8ad]">
                {project.category}
              </span>
            </div>
            <p className="mt-1 line-clamp-2 text-slate-300">{project.description}</p>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <Link
          to="/portfolio"
          className="inline-flex items-center rounded-full bg-[#3fb8ad] px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-[#5cd2c7]"
        >
          Explore All Projects →
        </Link>
      </div>
    </aside>
  );
}
