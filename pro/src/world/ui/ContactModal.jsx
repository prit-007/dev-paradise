import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { updateScene, useSceneState } from './sceneStore';

export default function ContactModal() {
  const { activeModal } = useSceneState();

  useEffect(() => {
    if (activeModal !== 'contact') {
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

  if (activeModal !== 'contact') {
    return null;
  }

  return (
    <aside
      data-testid="contact-modal"
      role="dialog"
      aria-label="Developers Paradise HQ contact details"
      className="pointer-events-auto fixed bottom-20 right-6 z-30 w-80 max-w-[calc(100vw-3rem)] rounded-2xl border border-[#f0a44a]/40 bg-slate-950/90 p-5 text-slate-100 shadow-2xl backdrop-blur-xl sm:right-10"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-heading text-lg font-bold text-white">Developers Paradise HQ</h2>
        <button
          type="button"
          aria-label="Close contact modal"
          onClick={() => updateScene({ activeModal: null })}
          className="rounded-full px-2 py-1 text-xs text-slate-400 hover:bg-white/10 hover:text-white"
        >
          ✕
        </button>
      </div>
      <p className="mt-2 text-xs text-slate-300">
        Engineering, creative systems, and product craft — operating on IST from Darshan
        University, Rajkot.
      </p>
      <div className="mt-3 space-y-1.5 text-xs text-slate-300">
        <p>
          Email:{' '}
          <a
            href="mailto:tech.developersteam.service@gmail.com"
            className="font-mono font-semibold text-white hover:text-[#f0a44a] hover:underline"
          >
            tech.developersteam.service@gmail.com
          </a>
        </p>
        <p>
          Location: <span className="font-semibold text-white">Rajkot, Gujarat, India</span>
        </p>
        <p>
          Hours: <span className="font-semibold text-white">09:00 – 20:00 IST</span>
        </p>
      </div>
      <div className="mt-4">
        <Link
          to="/contact"
          className="inline-flex items-center rounded-full bg-[#f0a44a] px-4 py-1.5 text-xs font-bold text-slate-950 transition hover:bg-[#f5b86e]"
        >
          Open Contact Page →
        </Link>
      </div>
    </aside>
  );
}
