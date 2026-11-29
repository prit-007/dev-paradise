import PropTypes from "prop-types";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import HeroShell from "./HeroShell";
import { Split, Counter } from "./heroKit";
import SafeLink from "@/components/common/SafeLink";
import { projects } from "@/data/projects";

const WORK = [
  ["DS Visualizer", "Web", "#ec4899"], ["Bio-Folio", "Web", "#f472b6"],
  ["Employee PRO", "Mobile", "#34d399"], ["DocGrabber", "Enterprise", "#22d3ee"],
  ["GST Ledger Pro", "Enterprise", "#38bdf8"], ["PaperParty", "Web", "#ef4444"],
  ["Locus", "Mobile", "#8b5cf6"], ["Click Calc", "Web", "#6366f1"],
];
const ROWS = [WORK, [...WORK].reverse()];

export default function PortfolioHero({ onExplore = () => {} }) {
  return (
    <HeroShell
      eyebrow="Curated Production Artifacts"
      title={<Split text="Our Work" grad />}
      sub="Production web, mobile and enterprise applications — shipped, deployed, and proven in use."
      actions={
        <>
          <button type="button" className="hero-btn primary" onClick={onExplore}>Browse The Work ↓</button>
          <SafeLink to="/contact" className="hero-btn">Start a Project</SafeLink>
        </>
      }
      stageClassName="pf-stage"
      build={({ root, q, intro, gsap }) => {
        if (intro) {
          intro.fromTo(
            q(".pf-meta > *"),
            { y: 20, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.7, stagger: 0.08, ease: "power3.out" },
            0.95
          );
          intro.fromTo(
            q(".pf-row"),
            { y: 28, autoAlpha: 0 },
            { y: 0, autoAlpha: 1, duration: 0.85, stagger: 0.14, ease: "power3.out" },
            1.1
          );
        }

        // infinite rows whose speed + skew react to scroll velocity
        const rows = q(".pf-row");
        const tweens = rows.map((row, i) =>
          gsap.fromTo(row, { xPercent: i % 2 ? -50 : 0 }, { xPercent: i % 2 ? 0 : -50, duration: 46 + i * 10, ease: "none", repeat: -1 })
        );
        const skewTo = gsap.quickTo(rows, "skewX", { duration: 0.6, ease: "power2.out" });
        let isScrubbing = false;
        const st = ScrollTrigger.create({
          trigger: root, start: "top top", end: "bottom top",
          onUpdate: (self) => {
            const v = self.getVelocity();
            const s = gsap.utils.clamp(-6, 6, v / -350);
            skewTo(s);
            if (!isScrubbing && Math.abs(v) > 120) {
              isScrubbing = true;
              gsap.to(tweens, { timeScale: 1.35, duration: 0.3, overwrite: "auto" });
            } else if (isScrubbing && Math.abs(v) < 40) {
              isScrubbing = false;
              gsap.to(tweens, { timeScale: 1, duration: 0.6, overwrite: "auto" });
            }
          },
          onScrubComplete: () => {
            skewTo(0);
          }
        });
        return () => {
          st.kill();
          tweens.forEach((t) => t.kill());
        };
      }}
    >
      <div className="pf-meta">
        <b className="pf-big"><Counter to={projects.length} delay={1.05} duration={1.4} /></b>
        <span>Certified Deployed Solutions</span>
        <em>Web Platforms · Flutter Mobile · Go, Python & .NET Enterprise</em>
      </div>
      <div className="pf-rows" aria-hidden="true">
        {ROWS.map((r, ri) => (
          <div key={ri} className="pf-row">
            {[...r, ...r].map(([n, c, col], i) => (
              <div key={i} className="pf-tile" style={{ "--c": col }}><small>{c}</small><b>{n}</b></div>
            ))}
          </div>
        ))}
      </div>
    </HeroShell>
  );
}

PortfolioHero.propTypes = {
  onExplore: PropTypes.func,
};
