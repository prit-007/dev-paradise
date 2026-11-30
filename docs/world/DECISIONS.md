# World Route: Decisions

Every entry is dated. Each records what was decided, why, and who approved it.
New decisions are appended, never rewritten; superseded entries get a "Superseded by" line.

Owner: Developer's Paradise Team (Prit Vasani)

---

## 2026-11-30 — Scope fixed to Option B

**Decision.** Option B office with a campfire lounge, a separate `/world` route, generic characters, and IST time-of-day.

**Reason.** Confirmed with the owner before Phase 0 began. Every later phase inherits this scope.

**Approved by.** Owner.

---

## 2026-11-30 — Time-of-day follows the real IST clock, with a visitor toggle

**Decision.** The scene band is derived from the real IST clock (UTC+5:30, no daylight saving). A visitor-facing mood toggle (Live IST, Day, Night Campfire) is added inside `SceneControls.tsx` in Phase 5. Live IST is the default.

**Reason.** The owner confirmed the real clock. The toggle exists so daytime visitors can preview the night campfire without waiting for night; the debug query flag used by the owner and the tests reads the same override state, so there is one source of truth.

**Approved by.** Owner.

---

## 2026-11-30 — Audio is out of v1

**Decision.** No audio in the first release. Audio is deferred to v1.1 and is not part of the v1 load order.

**Reason.** The owner confirmed it. The v1 load order is shell, stations, characters, ambient props and particles.

**Approved by.** Owner.

---

## 2026-11-30 — Cast locked to seven team members, zero background visitors

**Decision.** The scene contains exactly the seven team members. No background visitors on any device tier. The mobile tier mounts at most five of them.

**Reason.** The owner confirmed it, and the Phase 6 budget table previously said "7 team members plus about 4 ambient", which contradicted the open question. The tier system reduces the cast, it never expands it.

**Approved by.** Owner.

---

## 2026-11-30 — Accessibility and launch walkthroughs confirmed

**Decision.** The owner performs the Phase 5 screen-reader walkthrough and the Phase 7 desktop and mobile launch walkthrough, and signs off in this file.

**Reason.** The owner confirmed it. Walkthrough results are logged here with issues fixed.

**Approved by.** Owner.

---

## 2026-11-30 — `/world` sits outside the site Layout

**Decision.** `/world` is a top-level route rendered without the shared `Layout`, so it is a full-bleed scene with its own HTML overlay and a "Back to the site" link. The main-site footer link to `/world` stays behind a feature flag until Phase 7 sign-off.

**Reason.** A scroll-driven 3D scene should not inherit the site navbar, footer, or page transition chrome. It also keeps the shared layout files untouched during Phase 0.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — `/world` is lazy-loaded

**Decision.** `React.lazy` loads `src/world/WorldPage.jsx` on demand. No existing route imports Three.js.

**Reason.** The Phase 0 requirement that existing pages must not load Three.js. Measured result: initial download 0.81 MB against a 3 MB budget; the world chunk is 827 kB (222 kB gzip) and loads only on `/world`.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — 3D dependency versions pinned

**Decision.**

| Package | Version |
| --- | --- |
| `three` | 0.173.0 |
| `@react-three/fiber` | 8.18.0 |
| `@react-three/drei` | 9.122.0 |
| `@react-three/postprocessing` | 2.19.1 |
| `postprocessing` | 6.36.7 |

**Reason.** The site runs React 18.3.1. React Three Fiber v9 and Drei v10 require React 19, so the v8 / v9 line is the newest compatible set. `@react-three/fiber@8.18.0` and `@react-three/drei@9.122.0` were both published on 2025-02-19, and `three@0.173.0` (2025-01-31) is the release current at that moment, which avoids running a two-year-old Drei against a 2026 Three.js. All five are pinned to exact versions in the lockfile.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — One test command for every layer

**Decision.** `npm test` runs unit and component tests, then the production build, then the budget check, then the Playwright end-to-end layer. GitHub Actions runs exactly `npm test` in the `test` job.

**Reason.** The plan requires one wired command covering unit, component, scene smoke, end-to-end, visual regression, accessibility, and budget. Splitting them across jobs would let one layer silently rot, which is how the Playwright layer rotted in the first place.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — CI installs Chromium only

**Decision.** The CI `test` job installs and runs Chromium plus the dedicated `world-chromium` project. Firefox, WebKit, and the mobile profiles remain available through `npm run test:e2e:all` for local runs.

**Reason.** The plan asks for Playwright with Chromium for end-to-end, smoke, and visual tests, and for the whole command to finish in under five minutes on CI. Installing five browser engines would blow that budget for no extra Phase 0 coverage.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — Scene tests run in a dedicated SwiftShader project

**Decision.** `tests/world/**` runs under the `world-chromium` Playwright project: headless, software WebGL through SwiftShader, fixed 1280x720 viewport, `deviceScaleFactor` 1.

**Reason.** The plan requires headless software WebGL in CI. A fixed viewport and device scale are what make the visual baseline reproducible across machines.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — Budgets measured on uncompressed bytes, source maps excluded

**Decision.** The budget script measures raw bytes on disk and excludes `.map` files. Gzip sizes are printed for information only.

**Reason.** Raw bytes are the conservative reading of "under 3 MB" and "under 12 MB". Source maps are not downloaded by visitors, so counting them would have failed the full-scene budget at 13.23 MB against a real shipped size of 1.60 MB.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — Pre-existing end-to-end defects repaired

**Decision.** The site end-to-end suite was repaired during Phase 0. The application code was not changed to make the tests pass.

| Defect | Repair |
| --- | --- |
| `@playwright/test` was never installed, although `playwright.config.ts` imported it | Installed at 1.65.1. The Playwright layer had never executed. |
| 21 of 26 site tests failed on strict-mode locator collisions once the layer ran | Locators now scope to the region they assert: main navigation, `#main-content`, `section.services-section`, `.team-card`, `.portfolio-card`, `section[aria-label="Client testimonials"]`. |
| Four contact tests called `page.getByLabelText`, which is not a Playwright API | Changed to `page.getByLabel`. |
| The contact submit test expected a success message from a `/api/contact` endpoint the site does not ship | The request is now intercepted with `page.route`, so the success path is exercised without a backend. |
| Three team tests expected a member modal; the cards have been links to `/team/:slug` for some time | The tests now assert the shipped behaviour: the card navigates to the member profile and the grid returns. |
| The contact test asserted "Gift City, Gandhinagar", which the site no longer ships | Asserts the current "Rajkot, Gujarat, India". |
| The testimonials test asserted a "Rotation paused" string that does not exist | Asserts `aria-pressed` on the pause control instead. |

**Reason.** The Phase 0 exit gate requires the test suite to pass with no new failures and the harness to run red and green. Leaving 21 known failures in place would have made the exit gate meaningless. Every repair changed the test only.

**Open item for the owner.** The contact page sets `submitStatus` to `error` when the endpoint fails but renders no error message, and `src/components/common/ContactForm.jsx` is unused because the contact page has its own inline form. Both were left alone because fixing them changes existing site behaviour.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — Phase 0 visual baseline is provisional

**Decision.** The recorded baseline is the Phase 0 stub canvas only. Phase 2 records the approved establishing-view baseline and the per-station framings.

**Reason.** The plan places visual baselines in Phase 2, once the blockout is approved. The Phase 0 baseline exists to prove the visual-regression layer works and that it is reproducible.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — `/world` works on hard refresh without new infrastructure

**Decision.** No new SPA fallback is needed for `/world` on GitHub Pages.

**Reason.** `pro/public/404.html` already redirects any unknown path to the site root with `?path=`, and `PathHandler` in `src/App.jsx` routes that query parameter back to the requested path. Phase 7 still verifies `/world/credits` the same way.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — Shared files changed in Phase 0

**Decision.** Phase 0 touched these shared files, each because a Phase 0 deliverable requires it:

| File | Why |
| --- | --- |
| `pro/src/App.jsx` | Registers the lazy `/world` route. |
| `pro/vite.config.js` | Emits the build manifest for the budget script, includes the component test folder, pre-bundles the 3D dependencies. |
| `pro/vite.config.test.ts` | Kept in sync with the Vitest include list. |
| `pro/package.json` | 3D dependencies, `@playwright/test`, `@axe-core/playwright`, and the layered test scripts. |
| `pro/playwright.config.ts` | Adds the `world-chromium` project and scopes each project to its test folder. |
| `.github/workflows/ci-cd.yml` | The `test` job now runs the full harness. |
| `pro/tests/e2e/app.spec.ts` | Harness repair, application behaviour unchanged. |

**Reason.** The plan lists the route, the harness, and the single test command as Phase 0 deliverables, so these edits are unavoidable. No navbar, footer, global stylesheet, or existing route content was changed.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## 2026-11-30 — Phase 0 baseline measurements

| Measurement | Value | Budget |
| --- | --- | --- |
| Initial download | 0.81 MB | 3 MB |
| Full scene after lazy load | 1.60 MB | 12 MB |
| Unit and component tests | 64 passing in 14 files | — |
| Playwright tests | 30 passing (26 site, 4 world) | — |
| Full `npm test` wall clock, WSL on a mounted Windows volume | 3 min 33 s | under 5 min on CI |
| Lint | 0 errors, 0 warnings | 0 |
| Production build | succeeds | — |

**Reason.** Recorded so Phase 2 has a starting point and so a later regression is visible.

**Approved by.** Agent, pending owner sign-off on the Phase 0 summary.

---

## Phase 0 sign-off

- [ ] Owner has reviewed this file.
- [ ] Owner has signed off the Phase 0 summary.
- [ ] Owner accepts the shared-file changes listed above.
- [ ] Owner has reviewed the pre-existing end-to-end repairs and the two open items they raised.

**Owner signature:** ______________________  **Date:** ____________
