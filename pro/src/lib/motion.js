/**
 * Developer's Paradise — Motion Language Specification
 * Personality: Premium Studio Craft (confident, tactile, zero-jank 60/120fps)
 *
 * Hierarchy:
 * - Hero (focal): Choreographed entrances, 0.4s–0.8s, expo/power3 ease-out
 * - Support (UI feedback, cards, route transitions): 0.18s–0.4s
 * - Texture (ambient blobs, constellation particles): slow seamless loops (20s–30s), low contrast
 *
 * Restraint:
 * - Compositor-only properties (`transform`, `opacity`) — never animate `filter: blur`, `width`, `height`, `top/left`
 * - Tiered `prefers-reduced-motion`: strip displacement/3D/parallax, preserve 150ms opacity/color transitions
 */
export const MOTION = {
  personality: 'premium',
  baseDuration: 0.4,
  fastDuration: 0.18,
  slowDuration: 0.7,
  reducedDuration: 0.15,
  stagger: 0.06,
  holdMinSeconds: 0.3,
  ease: {
    standard: [0.4, 0, 0.2, 1],
    enter: [0.16, 1, 0.3, 1],
    exit: [0.4, 0, 1, 1],
    gsapEnter: 'power3.out',
    gsapHero: 'expo.out',
  },
};
