import { useEffect, useRef, useState } from 'react';
import { getCharacterHead, subscribeBubbles } from '../ambient/bubbles';

const ICONS = {
  music_note: '🎵',
  rhythm_ring: '🥁',
  camera: '📸',
  sound_wave: '🎶',
  tablet: '🎧',
  sweat: '💧',
  coffee: '☕',
  code: '💻',
  lightbulb: '💡',
  flask: '🧪',
  check: '✅',
  bolt: '⚡',
  heart: '❤️',
  wave: '👋',
  sparkle: '✨',
  laugh: '😄',
  fire: '🔥',
};

export default function BubbleOverlay() {
  const [bubbles, setBubbles] = useState([]);
  const nodeRefs = useRef(new Map());

  useEffect(() => subscribeBubbles(setBubbles), []);

  useEffect(() => {
    if (bubbles.length === 0) {
      return undefined;
    }

    let rafId = 0;
    const syncPositions = () => {
      for (const bubble of bubbles) {
        const el = nodeRefs.current.get(bubble.id);
        const head = getCharacterHead(bubble.characterId);
        if (!el || !head?.screenPos?.visible) {
          if (el) {
            el.style.opacity = '0';
          }
          continue;
        }
        const { x, y } = head.screenPos;
        el.style.opacity = '1';
        el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`;
      }
      rafId = requestAnimationFrame(syncPositions);
    };

    rafId = requestAnimationFrame(syncPositions);
    return () => cancelAnimationFrame(rafId);
  }, [bubbles]);

  if (bubbles.length === 0) {
    return null;
  }

  return (
    <div
      data-testid="bubble-overlay"
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {bubbles.map((bubble) => {
        const head = getCharacterHead(bubble.characterId);
        if (!head?.screenPos?.visible) {
          return null;
        }

        const { x, y } = head.screenPos;
        const iconGlyph = bubble.icon ? ICONS[bubble.icon] ?? '' : '';
        const isThought = bubble.kind === 'thought';
        const isShout = bubble.kind === 'shout';
        const isEmote = bubble.kind === 'emote';

        return (
          <div
            key={bubble.id}
            ref={(el) => {
              if (el) {
                nodeRefs.current.set(bubble.id, el);
              } else {
                nodeRefs.current.delete(bubble.id);
              }
            }}
            style={{
              left: 0,
              top: 0,
              transform: `translate3d(${x}px, ${y}px, 0) translate(-50%, -100%)`,
            }}
            className="absolute will-change-transform"
          >
            <div
              style={{ borderColor: bubble.accent }}
              className={`relative border-2 bg-amber-50/95 text-slate-900 shadow-lg ${
                isThought
                  ? 'rounded-full px-3 py-1 text-xs font-semibold italic'
                  : isShout
                  ? 'rotate-[-1.5deg] rounded-md px-3 py-1 text-xs font-black uppercase tracking-wide'
                  : isEmote
                  ? 'rounded-full px-2.5 py-1 text-sm'
                  : 'rounded-2xl px-3 py-1 text-xs font-bold'
              }`}
            >
              <span className="flex items-center gap-1.5 whitespace-nowrap">
                {iconGlyph ? <span>{iconGlyph}</span> : null}
                {bubble.text ? <span>{bubble.text}</span> : null}
              </span>
              {isThought ? (
                <div className="mt-1 flex flex-col items-center gap-0.5">
                  <span
                    style={{ borderColor: bubble.accent }}
                    className="h-1.5 w-1.5 rounded-full border bg-amber-50"
                  />
                  <span
                    style={{ borderColor: bubble.accent }}
                    className="h-1 w-1 rounded-full border bg-amber-50"
                  />
                </div>
              ) : (
                <span
                  style={{ borderBottomColor: bubble.accent, borderRightColor: bubble.accent }}
                  className="absolute -bottom-1.5 left-1/2 h-2.5 w-2.5 -translate-x-1/2 rotate-45 border-b-2 border-r-2 bg-amber-50"
                />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
