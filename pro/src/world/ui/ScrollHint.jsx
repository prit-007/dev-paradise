import { useEffect, useState } from 'react';
import { useSceneState } from './sceneStore';

export default function ScrollHint() {
  const { selectedCharacter, activeModal, sceneReady } = useSceneState();
  const [dismissed, setDismissed] = useState(() =>
    typeof window !== 'undefined' ? window.scrollY > 24 : false
  );

  useEffect(() => {
    if (dismissed || typeof window === 'undefined') {
      return undefined;
    }

    const onScroll = () => {
      if (window.scrollY > 24) {
        setDismissed(true);
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [dismissed]);

  if (!sceneReady || dismissed || selectedCharacter || activeModal) {
    return null;
  }

  return (
    <div
      data-testid="scroll-hint"
      className="pointer-events-none fixed bottom-20 left-1/2 z-20 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/15 bg-slate-950/75 px-4 py-1.5 text-[11px] font-medium tracking-wide text-slate-200 shadow-lg backdrop-blur-md transition-opacity duration-500 sm:bottom-6"
    >
      Scroll to tour the office · Click anyone for details
    </div>
  );
}
