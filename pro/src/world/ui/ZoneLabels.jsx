import { useEffect, useRef } from 'react';
import { subscribeLabels } from './labelStore';

export default function ZoneLabels() {
  const containerRef = useRef(null);
  const nodesRef = useRef(new Map());

  useEffect(() => {
    const unsubscribe = subscribeLabels(({ labels, hovered, mode }) => {
      const container = containerRef.current;
      if (!container) {
        return;
      }

      const seen = new Set();

      for (const label of labels) {
        const show = mode === 'all' || label.zone === hovered;

        if (!show) {
          continue;
        }

        seen.add(label.id);
        let node = nodesRef.current.get(label.id);

        if (!node) {
          node = document.createElement('div');
          node.dataset.testid = `zone-label-${label.zone}`;
          node.className =
            'pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-full border border-white/15 bg-slate-950/80 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-100 shadow-lg backdrop-blur-md';
          container.appendChild(node);
          nodesRef.current.set(label.id, node);
        }

        node.textContent = mode === 'hover' ? label.hoverText ?? label.text : label.text;

        if (label.visible) {
          node.style.display = 'block';
          node.style.transform = `translate(-50%, -100%) translate(${label.x}px, ${label.y}px)`;
          node.style.opacity = String(label.opacity ?? 1);
        } else {
          node.style.display = 'none';
        }
      }

      for (const [id, node] of nodesRef.current) {
        if (!seen.has(id)) {
          node.remove();
          nodesRef.current.delete(id);
        }
      }
    });

    return unsubscribe;
  }, []);

  return (
    <div
      ref={containerRef}
      data-testid="zone-labels"
      className="pointer-events-none fixed inset-0 z-10 overflow-hidden"
      aria-hidden="true"
    />
  );
}
