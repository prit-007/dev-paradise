// src/lib/useShowcase.js — 60fps compositor-only scroll-reveal / tilt / counter / magnetic engine
import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";
import { MOTION } from "@/lib/motion";

gsap.registerPlugin(ScrollTrigger, useGSAP);

/**
 * data-reveal   compositor-only rise + opacity (Tier 2 fade when reduced-motion)
 * data-stagger  children cascade in via ScrollTrigger
 * data-count    "100%", "3+ Years", "2.5x" count up from 0
 * data-tilt     3D tilt toward the pointer (fine pointer + no-preference only)
 * data-magnetic button follows the pointer (fine pointer + no-preference only)
 * data-progress fixed reading-progress bar
 * .sc-card      pointer spotlight (see showcase.css)
 */
export function useShowcase(deps = []) {
  const scope = useRef(null);

  useGSAP(() => {
    if (!scope.current) return;
    const mm = gsap.matchMedia();

    mm.add(
      {
        motionOK: "(prefers-reduced-motion: no-preference)",
        motionReduce: "(prefers-reduced-motion: reduce)",
        fine: "(hover: hover) and (pointer: fine)",
      },
      (ctx) => {
        const { motionOK, fine } = ctx.conditions;
        const q = gsap.utils.selector(scope.current);
        const once = (el, start = "top 86%") => ({ trigger: el, start, once: true });

        // Tiered Scroll Reveals: compositor-only (y + opacity), no expensive filter:blur()
        q("[data-reveal]").forEach((el) => {
          if (motionOK) {
            gsap.from(el, {
              autoAlpha: 0,
              y: 36,
              scale: 0.98,
              duration: MOTION.slowDuration,
              ease: MOTION.ease.gsapHero,
              clearProps: "transform",
              scrollTrigger: once(el),
            });
          } else {
            gsap.from(el, {
              autoAlpha: 0,
              duration: MOTION.reducedDuration,
              scrollTrigger: once(el),
            });
          }
        });

        q("[data-stagger]").forEach((g) => {
          if (motionOK) {
            gsap.from(g.children, {
              autoAlpha: 0,
              y: 22,
              scale: 0.97,
              duration: 0.65,
              ease: MOTION.ease.gsapEnter,
              stagger: MOTION.stagger,
              clearProps: "transform",
              scrollTrigger: once(g, "top 88%"),
            });
          } else {
            gsap.from(g.children, {
              autoAlpha: 0,
              duration: MOTION.reducedDuration,
              scrollTrigger: once(g, "top 88%"),
            });
          }
        });

        // Counters (essential data progression; fast-set when reduced)
        q("[data-count]").forEach((el) => {
          const m = String(el.dataset.count).match(/^(\D*)(\d+(?:\.\d+)?)(.*)$/);
          if (!m) return;
          const [, pre, num, suf] = m;
          const dec = (num.split(".")[1] || "").length;
          if (!motionOK) {
            el.textContent = pre + (+num).toFixed(dec) + suf;
            return;
          }
          const o = { v: 0 };
          el.textContent = pre + (0).toFixed(dec) + suf;
          gsap.to(o, {
            v: +num,
            duration: 1.6,
            ease: MOTION.ease.gsapEnter,
            scrollTrigger: once(el, "top 92%"),
            onUpdate: () => {
              el.textContent = pre + o.v.toFixed(dec) + suf;
            },
          });
        });

        q("[data-progress]").forEach((el) =>
          gsap.to(el, { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } })
        );

        const cleanups = [];
        if (motionOK && fine) {
          // Batch read cached rects on resize/scroll rather than thrashing layout every frame
          q("[data-tilt], .sc-card").forEach((el) => {
            const tilt = el.hasAttribute("data-tilt");
            const rx = tilt && gsap.quickTo(el, "rotationX", { duration: 0.6, ease: "power3" });
            const ry = tilt && gsap.quickTo(el, "rotationY", { duration: 0.9, ease: "power3" });
            if (tilt) gsap.set(el, { transformPerspective: 900 });

            let rect = null;
            const refreshRect = () => {
              rect = el.getBoundingClientRect();
            };
            const enter = () => refreshRect();
            const move = (e) => {
              if (!rect) refreshRect();
              if (!rect || rect.width === 0) return;
              const px = e.clientX - rect.left;
              const py = e.clientY - rect.top;
              el.style.setProperty("--px", `${px}px`);
              el.style.setProperty("--py", `${py}px`);
              if (tilt) {
                ry((px / rect.width - 0.5) * 10);
                rx(-((py / rect.height - 0.5) * 10));
              }
            };
            const leave = () => {
              rect = null;
              if (tilt) {
                rx(0);
                ry(0);
              }
            };
            el.addEventListener("pointerenter", enter, { passive: true });
            el.addEventListener("pointermove", move, { passive: true });
            el.addEventListener("pointerleave", leave, { passive: true });
            cleanups.push(() => {
              el.removeEventListener("pointerenter", enter);
              el.removeEventListener("pointermove", move);
              el.removeEventListener("pointerleave", leave);
            });
          });

          q("[data-magnetic]").forEach((el) => {
            const x = gsap.quickTo(el, "x", { duration: 0.7, ease: "elastic.out(1,.45)" });
            const y = gsap.quickTo(el, "y", { duration: 0.7, ease: "elastic.out(1,.45)" });
            let rect = null;
            const enter = () => {
              rect = el.getBoundingClientRect();
            };
            const move = (e) => {
              if (!rect) rect = el.getBoundingClientRect();
              x((e.clientX - rect.left - rect.width / 2) * 0.3);
              y((e.clientY - rect.top - rect.height / 2) * 0.3);
            };
            const leave = () => {
              rect = null;
              x(0);
              y(0);
            };
            el.addEventListener("pointerenter", enter, { passive: true });
            el.addEventListener("pointermove", move, { passive: true });
            el.addEventListener("pointerleave", leave, { passive: true });
            cleanups.push(() => {
              el.removeEventListener("pointerenter", enter);
              el.removeEventListener("pointermove", move);
              el.removeEventListener("pointerleave", leave);
            });
          });
        }

        requestAnimationFrame(() => ScrollTrigger.refresh());
        return () => cleanups.forEach((c) => c());
      }
    );

    return () => mm.revert();
  }, { scope, dependencies: deps });

  return scope;
}
