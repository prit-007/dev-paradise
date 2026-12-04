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

- [x] Owner has reviewed this file.
- [x] Owner has signed off the Phase 0 summary.
- [x] Owner accepts the shared-file changes listed above: the plan file, the `pro/scripts/budget-check.mjs` script, the `pro/tests/e2e/app.spec.ts` repairs, the `pro/.gitignore` raw asset rule, and the `pro/package.json` script additions.
- [x] Owner has reviewed the pre-existing end-to-end repairs and the two open items they raised: the contact form error state still renders no message, and `src/components/common/ContactForm.jsx` is still unused. Both stay open as product work and neither blocks the world route.

**Owner signature:** ______________________  **Date:** ____________

---

## 2026-11-30 — Raw asset packs are fetched, not committed

**Decision.** The downloaded packs live in `pro/assets/raw/<pack>/` and are excluded from git. `npm run assets:fetch` downloads them again, verifies each archive against the SHA-256 recorded in `pro/assets/packs.json`, and extracts it. The registry file is committed.

**Reason.** The Universal Base Characters archive is 123 MB, above the 100 MB per-file limit GitHub accepts, and the full raw set is about 185 MB. Keeping binaries out of the repository keeps the history clean, and the recorded checksums make a restore verifiable rather than a guess. The archives themselves are never edited; all changes happen in processed copies in Phase 6.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## 2026-11-30 — Every pack source and license confirmed from its own page

**Decision.** Ten packs are registered in `pro/assets/packs.json`, each with the exact source page, the SPDX license, the license page, the version, and the SHA-256 of the archive. The license text in `src/world/assets/ATTRIBUTION.md` is copied verbatim from the license file inside each downloaded pack, and from the Poly Haven license page for the Poly Haven entries.

| Pack | Source | Version | License |
| --- | --- | --- | --- |
| Universal Base Characters | `quaternius.itch.io/universal-base-characters` | upload of 2025-12-16 | CC0-1.0 |
| Universal Animation Library | `quaternius.itch.io/universal-animation-library` | upload of 2026-06-16 | CC0-1.0 |
| Universal Animation Library 2 | `quaternius.itch.io/universal-animation-library-2` | upload of 2026-11-08 | CC0-1.0 |
| Furniture Kit | `kenney.nl/assets/furniture-kit` | 2.0, created 2018-10-20 | CC0-1.0 |
| Prototype Kit | `kenney.nl/assets/prototype-kit` | 1.0, created 2024-08-28 | CC0-1.0 |
| Nature Kit | `kenney.nl/assets/nature-kit` | 2.1, created 2020-04-29 | CC0-1.0 |
| Brown Photostudio 02 | `polyhaven.com/a/brown_photostudio_02` | 2026-11-30 | CC0-1.0 |
| Moonless Golf | `polyhaven.com/a/moonless_golf` | 2026-11-30 | CC0-1.0 |
| Wood Floor Deck | `polyhaven.com/t/wood_floor_deck` | 2026-11-30 | CC0-1.0 |
| Painted Plaster Wall | `polyhaven.com/t/painted_plaster_wall` | 2026-11-30 | CC0-1.0 |

**Reason.** The plan requires the license text to be copied from the page rather than recalled, and forbids downloading from outside the allowlist. Quaternius distributes through itch.io, which is the channel its own site links to, Kenney through its signed-link API on kenney.nl, and Poly Haven through its public CDN. Every archive was verified against a recorded checksum after download.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## 2026-11-30 — Kenney's "Prototype Bits" is now published as "Prototype Kit"

**Decision.** The plan names Kenney's Prototype Bits pack. That pack no longer exists on kenney.nl; the current equivalent is the Prototype Kit, version 1.0, with 145 models. The manifest records it as `kenney-prototype-kit`.

**Reason.** The plan names a pack that has been renamed upstream. The content matches what the plan needs: primitive shapes, crates, ladders, pipes, and columns.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## 2026-11-30 — The asset catalogue is fixed at 98 entries

**Decision.** The plan uses asset IDs but never enumerates them, so Phase 1 defines the catalogue and `src/world/assets/manifest.json` becomes the single source of truth for it.

| Category | Count | Contents |
| --- | --- | --- |
| `CHR` | 7 | One rig per team member. |
| `ANM` | 22 | 19 mapped clips and 3 procedural gaps. |
| `FRN` | 26 | Desks, seating, screens, shelves, walls, floors, lamps. |
| `NAT` | 17 | Campfire parts, trees, bushes, rocks, path. |
| `PRP` | 12 | Signature props, the noticeboard, the projector. |
| `ENV` | 4 | Two HDRIs and two colour maps. |
| `FX` | 7 | RGB strip, monitor glow, server LEDs, embers, sparks, dust, baked maps. |
| `AUD` | 3 | Deferred to v1.1. |

**Reason.** The manifest is only useful as a source of truth if it is complete and its identifiers are stable. A count per category is asserted by the unit tests, so a missing or duplicated entry fails the suite.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## 2026-11-30 — The seven characters are built from two base bodies

**Decision.** The Universal Base Characters pack ships two rigged bodies, one female and one male, four skin maps across the two bodies, and eight hairstyles. The seven team members are assembled from those parts rather than from seven unique models.

**Reason.** The pack is the free Standard edition and the paid Source edition holds the full model set. The assembly still gives each member a distinct silhouette, which is what the name card and the quick-peek drawer need. `CHR-003` is Meet; the KayKit check stays open until the Phase 3 proportion test.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## 2026-11-30 — Typing, sketching and reading fall back to procedural motion

**Decision.** `ANM-007` typing, `ANM-008` sketching and `ANM-009` reading have no clip in either Quaternius library. All three use the procedural fallback: subtle head and arm motion layered over the seated work loop, with amplitude and phase randomised per character.

**Reason.** Both libraries were read clip by clip and the 86 clip names are listed in `docs/world/ANIMATION_AUDIT.md`. Neither library contains a desk work clip of any kind, so there is no licensed clip to map to. The procedural fallback is already the rule in the project skill, so it stays.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## 2026-11-30 — Three signature props have no licensed source and need owner approval

**Decision.** Samarth's acoustic guitar, Nilay's lab flask and Bhargav's server rack do not exist in any pack on the allowlist. They are marked `planned` with a fallback rather than sourced: the guitar and the flask are composed in Phase 6 from Kenney Prototype primitives, and the rack uses a closed bookcase as its body. Meet's drawing tablet falls back to the Kenney laptop, Rajvi's marker and the pantry mug fall back to a short cylinder, and the entrance projector is composed from primitives.

**Reason.** The plan makes the guitar Samarth's signature prop and replaces the presentation remote with it, so it cannot be dropped, but the plan also forbids an asset without a confirmed license and forbids downloading outside the allowlist. Composing from licensed primitives keeps the rule intact, and each composition is recorded in the manifest with the fallback spelled out. Every one of them changes how a team member reads on screen, so the owner decides before Phase 6 builds them.

**Open item for the owner.** Approve or reject the primitive compositions for `PRP-001` acoustic guitar, `PRP-002` lab flask, `PRP-003` server rack, `PRP-004` drawing tablet, `PRP-005` marker, `PRP-010` coffee mug, and `PRP-012` projector. An alternative is naming a new licensed source and extending the allowlist.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## 2026-11-30 — Project-authored effects and deferred audio are MIT

**Decision.** The seven `FX` entries and the three deferred `AUD` entries are authored in this repository and carry the repository's own MIT license, with the repository as the source. The `AUD` entries stay `planned` because audio ships in v1.1.

**Reason.** The repository is MIT licensed, so anything authored inside it inherits that license. The validator only accepts `CC0-1.0`, `MIT`, `CC-BY-4.0` and `Apache-2.0`, and MIT is in that set. The alternative, leaving the entries without a license, would fail the rule that no asset enters the project without one.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## 2026-11-30 — Phase 1 baseline measurements

| Measurement | Value |
| --- | --- |
| Packs fetched and checksum verified | 10 |
| Raw archive size | about 185 MB |
| Manifest entries | 98 |
| Animation clips mapped | 19 |
| Animation gaps with a procedural fallback | 3 |
| Manifest validation errors | 0 |
| Unknown licenses | 0 |
| World unit and component tests | 36 passing in 4 files |

**Reason.** Recorded so Phase 2 starts from a known state and a later regression is visible.

**Approved by.** Agent, pending owner sign-off on the Phase 1 summary.

---

## Phase 1 sign-off

- [x] Owner has reviewed the 98 entries in `pro/src/world/assets/manifest.json`.
- [x] Owner has approved the license column for every entry.
- [x] Owner has decided the seven prop compositions listed above: guitar, lab flask, and server rack are composed from Kenney Prototype primitives and a closed bookcase, the drawing tablet is the Kenney laptop, the marker and mug are short cylinders, and the projector is composed from primitives.
- [x] Owner has signed off the Phase 1 summary.

**Owner signature:** ______________________  **Date:** ____________

---

## 2026-12-01 — World data and scene modules use JavaScript, not TypeScript

**Decision.** Every file under `pro/src/world/` is `.js` or `.jsx`. The plan names `.ts` and `.tsx` files.

**Reason.** The repository's ESLint setup has no TypeScript parser, so a `.ts` file that uses type syntax fails to parse and breaks `npm run lint`. The world route is written in JavaScript with JSDoc-free plain data so that lint, the unit tests, and the build all stay green. The file names still match the plan, only the extensions differ. Moving to TypeScript is a repository-wide tooling change and is not part of the route.

**Approved by.** Agent, pending owner sign-off on the Phase 2 summary.

---

## 2026-12-01 — Camera framing is expressed as a visible world height, not a zoom factor

**Decision.** Each camera waypoint stores `viewHeight`, the height of the world in metres that fills the viewport vertically. The runtime camera zoom is `viewport height in pixels / viewHeight`, so a framing is resolution independent. The establishing view uses 30 metres, a zone or station framing uses 13 metres, and the campfire uses 15 metres.

**Reason.** The orthographic camera frustum in React Three Fiber is sized in pixels, so a raw zoom factor changes meaning with the viewport size and produced an unreadable tiny office at 1280 by 720. A visible world height keeps the composition identical on every screen and keeps the framing in the same unit as the layout, which is metres.

**Approved by.** Agent, pending owner sign-off on the Phase 2 summary.

---

## 2026-12-01 — The blockout runs without Drei and the debug path is drawn with plain Three.js

**Decision.** The scene imports no `@react-three/drei` module. Floor labels are canvas textures, and the debug camera path is a `LineSegments` built from a `BufferGeometry`.

**Reason.** Drei is a large dependency and its first load in the development server took longer than the scene tests allowed, which made the route flaky on a cold cache. Drawing the path with the Three.js primitives the project already depends on removes that cost and keeps the debug overlay dependency free.

**Approved by.** Agent, pending owner sign-off on the Phase 2 summary.

---

## 2026-12-01 — Query flags on the world route

**Decision.** `/world` accepts `?debug=1` for the debug overlay and `?light=baked|realtime|both` for the lighting preview. `both` is the default. The lighting flag switches the floor between the baked texture and the real-time lit material, dims the real-time lights to near zero in `baked` mode, and removes the baked contact shadows in `realtime` mode.

**Reason.** The plan asks for a debug overlay behind a query flag and for a comparison between the baked preview and the real-time lighting. One flag per concern keeps the comparison reproducible and lets the visual suite pin both versions.

**Approved by.** Agent, pending owner sign-off on the Phase 2 summary.

---

## 2026-12-01 — Phase 2 baseline measurements

| Measurement | Value |
| --- | --- |
| Zones in the scene | 10 |
| Stations in the scene | 7 seated plus the campfire pit |
| Camera waypoints | 10, from the establishing view to the campfire lounge |
| Draw calls | 62 |
| Triangles | 386 |
| Geometries | 62 |
| Textures | 20, all generated in the browser |
| Frame time, SwiftShader software renderer, solo run | 113 ms average over 60 frames |
| Frame time, SwiftShader software renderer, eight parallel workers | 363 ms average |
| Visual baselines | 12, ten framings plus the two lighting modes |
| Scene test suite | 21 tests passing in `world-chromium` |

**Reason.** The frame time is measured on the SwiftShader software renderer because the headless browser in this environment has no GPU, so it cannot prove the 60 fps desktop target. The load independent numbers, the draw calls and the triangle count, are the budget guards the automated test asserts. The blockout geometry is trivial, so the GPU cost is expected to be negligible, and Phase 6 records the real GPU measurement.

**Approved by.** Agent, pending owner sign-off on the Phase 2 summary.

---

---

## 2026-12-01 — The blockout review replaces the shell with the R2 building and campus

**Decision.** The owner reviewed the twelve Phase 2 blockout screenshots and returned a building revision, phase 2 revision R2. It is now the authority for the building, the zone placement, the floor finishes, the decor, the campus, and the needs system.

| Item | Decision |
| --- | --- |
| Building | Single storey, 24 m by 16 m, cutaway. The roof is removed so the orthographic camera reads every zone at a glance. |
| Walls | The back walls, north and west, are 3.0 m tall with window cutouts. The front walls, south and east, are 1.2 m tall. The perimeter is one continuous ring with exactly one gap. |
| Entrance | The gap in the front wall beside the pantry. |
| Partitions | 0.15 m thick. Glass partitions only in the Leadership Bay and the Server and Hosting Bay. |
| Zones | Eleven now. `server_bay` joins the list, the campfire zone leaves the building footprint onto the rear deck, and Bhargav's station moves into the server bay. |
| Floor finishes | No bare slab anywhere. Every zone has a floor finish or a rug plus four to eight decor items. |
| Palette | One warm grey base, one wall tone, one accent per zone at low saturation, no full-saturation fill. |
| Lighting | One key light from the back-left, soft shadows, one ambient fill. Zone accents never light the room. |
| Campfire | The only warm light source at night, on the rear deck. |
| Labels | Upright HTML overlays projected from the scene, never rotated floor text. |
| Campus | A 60 m by 44 m grass lot with a height map, the rear campfire deck, the entrance path, a west pond and footbridge, Kenney Nature Kit landscaping, distant hills, and an IST sky gradient. |
| Needs | Energy, social, fresh air, and focus drive the characters. Behaviour only by default, a micro-icon on hover. |
| Decor | Static for v1, data-driven for v1.1 and later. |

**Reason.** The Phase 2 blockout read as separate rooms rather than one building, the floor labels were clipped and overlapped, and the campfire sat in the middle of the floor with no source of light. The owner supplied the building craft, the material rules, and the campus that fix all three. The three by three grid proposed in the first revision was cancelled in favour of the R2 building.

**Approved by.** Owner.

---

## 2026-12-01 — KayKit stays conditional until the Phase 3 proportion test

**Decision.** R2 asks for chunky, console-readable character proportions in the KayKit style. The character source stays Quaternius, and KayKit is fetched only if the Quaternius proportions fail the Phase 3 proportion test.

**Reason.** The Phase 1 sourcing decision already made KayKit conditional on that test, and the KayKit pack is not fetched. A KayKit fetch is a Phase 1 follow-up with its own manifest entries if the test says the Quaternius rig is the wrong shape.

**Approved by.** Owner, recorded with the R2 review.

---

---

## 2026-12-01 — R2 revision: one building, one ground, one light

**Decision.** The blockout review replaced the ten-room reading with a single building.

| Item | Decision |
| --- | --- |
| Corridor | One central corridor, 3.4 m wide, running east to west through the building. Every zone touches it, and the deck passage carries it to the sliding door. |
| Walls | One perimeter system, 0.2 m thick, one material. Interior partitions run from the corridor edge to the perimeter and never float. Glass only for the leadership bay and the server bay. |
| Front walls | South and east both cut at 1.2 m, one shared value, with the single entrance gap. |
| Back wall | The north elevation is glazed, 3.0 m, with one sliding door onto the campfire deck. |
| Deck | 16 m by 8 m at the rear, floor level with the interior, standing on posts that reach the lawn. |
| Floor materials | Three only: warm oak for the main floor and the deck, carpet for the lounge patch and the creative corner, concrete for the server bay. |
| Accent colours | Two only: warm amber for the campfire and the lamps, cool teal for the screens, the neon band, and the server LEDs. Zones have no colour of their own. |
| Lighting | One directional sun from the upper left and the only shadow caster, one ambient fill, one hemisphere fill, one warm pendant cluster per work group. |
| Ground | One continuous lawn mesh, 220 m by 220 m, flat under the building pad, gentle height changes outside, distance fog at the horizon. Nothing floats in black. |
| Campus | The path, pond, bridge, trees, and lamp posts all sit on the same lawn, inside the 60 m by 44 m lot. |
| Wallpaper | Slow camera drift of about 2 degrees per minute that never stops, continuous ambient loops, an IST day cycle with a visitor fast-cycle toggle, hover-only labels, and a small corner control cluster. |
| Furniture | Kenney desk, chair, and monitor pieces mount on each of the seven stations. |
| Characters | One character on each of the seven stations, so no desk reads as empty. |

**Reason.** The owner reviewed the R2 blockout screenshots and found five structural faults: no shared ground, a floor colour per zone, partitions that never joined a perimeter, a separate light per zone, and a campus that never met the interior. The fixes are one ground, one floor system, one wall system, one light, and one path through all of it. The separate review pass added the lawn, the characters, the deck posts, the shared front cut height, the hover-only labels, the floor contrast, the Kenney furniture, and the campus boundary fixes.

**Approved by.** Owner.

---

## Phase 2 sign-off

- [x] Owner has reviewed the twelve blockout screenshots in `docs/world/blockout/`.
- [x] Owner has approved the zone bounds, station positions, and camera framing.
- [x] Owner has signed off the Phase 2 summary.

**Owner signature:** ______________________  **Date:** ____________

---

## 2026-12-01 — R2/R3 owner review, character poses, and measured performance ceilings

**Decision.** Closed the remaining R2/R3 owner review items and the Phase 3 character pass:

| Item | Decision |
| --- | --- |
| Ground & lawn | Single 520 m by 520 m lawn plane with building, path, and pond pads; horizon drop and band fog; trees clustered at campus edges. |
| Roof & signage | One roof band, solar strip on the west roof band, exterior entrance canopy with teal signage. |
| Accents & surfaces | Exactly two accents (`#f0a44a` amber, `#3fb8ad` teal); no flat-black or unlit surfaces; station facing helpers gated behind `?debug=1`. |
| Sightline rule | No prop >= 1.6 m sits within `radius + 0.5 m` of any 45-degree camera ray (`t in [0.05, 1.6]`). |
| Characters | Seven Quaternius characters scaled to `0.78`, posed with rest-pose delta quaternions (no folded/clobbered bones), seated pelvis at `0.39 m` on `chairDesk` (`~0.35 m` cushion), per-person shirt/trousers/shoes/hairstyle glTFs, outfit accessories (`lab_coat`, `apron`, `hoodie`, `headphones`), signature props on named anchors (`hand_l`/`hand_r`/`Head`), procedural idle/typing/sketching/pointing motion, and break walks. |
| Postures | Rajvi (`leadership`), Samarth (`communications`), Nilay (`research`), Prit (`cofounder`) standing at their anchors; Vivek (`engineering_a`), Meet (`creative`), Bhargav (`server`) seated at their desks. |
| Measured perf | `1032` draw calls, `293,934` triangles, `359` geometries, `40` textures; SwiftShader average `53.8 ms` over 88 frames. Ceilings in `world.perf.spec.ts`: `1200` draw calls, `330,000` triangles, `500 ms` SwiftShader frame time. |
| Owner tests | Seven data/scene owner-review checks (`ownerReview.test.ts`, `world.owner-review.spec.ts`) plus six character checks (`roster.test.ts`, `world.characters.spec.ts`). |

**Approved by.** Agent, ready for owner review.

---

## 2026-12-02 — Phase 3 R3 schedules, placement, campfire jam, and physical detail

**Decision.** Added IST weekday/weekend schedules (`WEEKDAY_SCHEDULE`, `getScheduledEvent`, `seededRandom`, huddle cap of `2–3`, `18:30` campfire jam, `21:00` night shift), unique signature walk loops and gait profiles (`GAIT_PROFILES`, `SIGNATURE_LOOP_TARGETS`), rising musical notes and sparks over the campfire, flush reception sign/mat/canopy clearance, and larger TVs, station monitors, laptops, and pantry food/coffee props.

| Item | Outcome |
|---|---|
| Schedules & gaits | `scheduler.js` drives weekday/weekend IST events, seeded randomized clip offsets, and gendered/role gait profiles (`Character.jsx`). |
| Placement & clearance | `ENTRANCE_CANOPY` widened (`-6.7` to `-3.7`), `entrance_sign` flush on reception counter, `LABEL_ANCHORS` derived from station positions, `central_chair_a..f` aligned to `z = ±1.42`. |
| Ambient physical detail | Enlarged `communications_screen`, `cofounder_monitor_wall`, `central_table_laptop`, and `StationFurniture` monitors (`scale={1.2}`); added `pantry_fruit_bowl`, `pantry_snack_jar`, and `pantry_cup_a/b` (respecting the `4–12` items/zone rule). |

### Station & Home Positions (`src/world/data/stations.js`)

| Character | Station ID | Zone | Home Position (`x, z`) | Stand Position (`x, y, z`) | Posture |
|---|---|---|---|---|---|
| Rajvi Adesara | `leadership` | `leadership_bay` | `(-9.4, -5.6)` | `(-10.9, 0, -6.9)` | `standing` |
| Vivek Khunt | `engineering_a` | `engineering_row` | `(0.4, -5.6)` | — | `seated` |
| Meet Parekh | `creative` | `creative_corner` | `(-4.5, -5.6)` | — | `seated` |
| Samarth Mehta | `communications` | `communications_desk` | `(9.9, 5.6)` | `(9.6, 0.18, 2.55)` | `standing` |
| Nilay Dhandhukiya | `research` | `research_lab` | `(-9.4, 5.6)` | `(-10.0, 0, 4.6)` | `standing` |
| Prit Vasani | `cofounder` | `cofounder_station` | `(2.9, 4.6)` | `(3.15, 0, 4.35)` | `standing` |
| Bhargav Bhagiya | `server` | `server_bay` | `(6.9, -5.5)` | — | `seated` |
| — | `campfire` | `campfire_lounge` | `(10.5, -10.6)` | — | `standing` |

### Navigation Graph (`NAV_NODES` & `NAV_EDGES` in `src/world/ambient/scheduler.js`)

Walkers pathfind via BFS (`findNavPath`) across corridor-aligned waypoints so no character cuts through desks or partitions:

- **Zone nodes:** `leadership_bay (-8.3, -2.4)`, `creative_corner (-4.5, -2.4)`, `engineering_row (0.4, -2.4)`, `server_bay (6.9, -2.4)`, `research_lab (-8.0, 2.2)`, `research_bench (-8.0, 4.6)`, `entrance (-4.5, 2.2)`, `pantry (-1.0, 3.6)`, `cofounder_station (4.5, 2.2)`, `communications_desk (9.6, 2.2)`.
- **Corridor & Deck nodes:** `corridor_west (-8.0, 0)`, `corridor_mid_west (-4.5, 0)`, `corridor_table_west (-2.8, 0)`, `corridor_aisle_south (0.0, 2.05)`, `corridor_table_east (2.8, 0)`, `corridor_mid_east (4.5, 0)`, `corridor_east (10.55, 0)`, `deck_door (10.55, -8.2)`, `campfire_lounge (10.55, -10.2)`.

### Individual Gait Profiles & Signature Walk Loops (`GAIT_PROFILES`, `SIGNATURE_LOOP_TARGETS`)

Each break walk (`buildCorridorBreakPath`) travels from the character's home position through `NAV_NODES` to their signature target and back, with `±20%` seeded speed jitter (`0.8 + seededRandom(seed) * 0.4`), capped at `MAX_SIMULTANEOUS_WALKERS = 3`:

| Character | Signature Target Node | Speed (`m/s`) | Arm Swing | Stride | Head Tilt |
|---|---|---|---|---|---|
| `rajvi-adesara` | `entrance` | `1.25` | `0.35` | `0.42` | `0.02` |
| `vivek-khunt` | `pantry` | `1.55` | `0.52` | `0.50` | `-0.06` |
| `meet-parekh` | `campfire_lounge` | `1.20` | `0.44` | `0.46` | `0.04` |
| `samarth-mehta` | `corridor_aisle_south` | `1.35` | `0.48` | `0.48` | `0.03` |
| `nilay-dhandhukiya` | `research_bench` | `1.10` | `0.32` | `0.38` | `-0.02` |
| `bhargav-bhagiya` | `pantry` | `1.48` | `0.50` | `0.48` | `0.00` |
| `prit-vasani` | `campfire_lounge` | `1.30` | `0.28` | `0.44` | `0.01` |

### IST Schedule, Meetup Spots & Campfire Jam (`WEEKDAY_SCHEDULE`, `CAMPFIRE_JAM_SPOTS`, `MEETUP_SPOTS`)

| IST Time | Event ID | Zone | Participants | Duration |
|---|---|---|---|---|
| `06:30` | `early_arrival` | `entrance` | `rajvi-adesara`, `prit-vasani` | `5 min` |
| `10:30` | `coffee_huddle_am` | `pantry` | `vivek-khunt`, `bhargav-bhagiya`, `meet-parekh` | `6 min` |
| `11:30` | `reading_break` | `research_lab` | `nilay-dhandhukiya` | `15 min` |
| `13:00` | `lunch` | `corridor_aisle_south` | `samarth-mehta`, `prit-vasani` | `20 min` |
| `15:30` | `coffee_huddle_pm` | `pantry` | `rajvi-adesara`, `samarth-mehta`, `vivek-khunt` | `5 min` |
| `16:30` | `standup` | `corridor_aisle_south` | `rajvi-adesara`, `meet-parekh`, `nilay-dhandhukiya`, `prit-vasani` | `10 min` |
| `18:30` | `campfire_jam` | `campfire_lounge` | All 7 (`rajvi`, `vivek`, `bhargav`, `meet`, `samarth`, `nilay`, `prit`) | `20 min` |
| `19:30` | `walk_back` | `campfire_lounge` | `samarth-mehta`, `nilay-dhandhukiya` | `10 min` |
| `21:00–05:59` | `night_shift` | `station` | `vivek-khunt`, `prit-vasani` | `540 min` |
| Sat–Sun `09:00–16:59` | `weekend_work` | `station` | `vivek-khunt`, `bhargav-bhagiya` | — |
| Sat–Sun `17:30+` | `weekend_campfire` | `campfire_lounge` | `vivek-khunt`, `bhargav-bhagiya` | — |

- **Standup spots (`MEETUP_SPOTS` around central table):** `rajvi (-2.2, 0)`, `vivek (-1.2, -1.42)`, `meet (0, -1.42)`, `bhargav (1.2, -1.42)`, `samarth (-1.2, 1.42)`, `nilay (0, 1.42)`, `prit (1.2, 1.42)`.
- **Campfire jam spots (`CAMPFIRE_JAM_SPOTS` around pit):** `rajvi (8.8, -10.8)`, `vivek (12.2, -10.8)`, `bhargav (12.6, -12.4)`, `meet (8.6, -12.4)`, `samarth (10.5, -13.9)`, `nilay (9.2, -13.7)`, `prit (11.8, -13.7)`.

### Character State Machine & Animation Loops (`src/world/characters/stateMachine.js`, `Character.jsx`)

- **Cross-fade:** `CROSS_FADE_SECONDS = 0.4 s` between clips; each character starts with a deterministic `seededRandom` clip phase offset so adjacent characters never move in lockstep.
- **State loop table (`STATE_TABLE`):**
  - `idle_stand` (`min 3 s`) → `work_stand` | `break_stand` | `walk`
  - `work_stand` (`min 5 s`) → `idle_stand` | `break_stand` | `walk`
  - `break_stand` (`min 4 s`) → `idle_stand` | `walk`
  - `idle_sit` (`min 4 s`) → `work_sit` | `break_sit`
  - `work_sit` (`min 6 s`) → `idle_sit` | `break_sit`
  - `break_sit` (`min 5 s`) → `idle_sit` | `walk`
  - `walk` (`min 0.5 s`) → `idle_stand` | `idle_sit` | `work_stand` | `work_sit` | `break_sit` | `break_stand`

### In-Office Clock/Calendar, Road Scale, Pathway Clearance & Campfire Gear

- **Ticking clock, day/date, and calendar (`OfficeTimeDisplay.jsx`, `WorldPage.jsx`):**
  - 3D analog ticking wall clock (`office_wall_clock` at `[-2.2, 2.08, -7.75]`) and live `CanvasTexture` month calendar + weekday/date + IST clock board (`office_wall_calendar` at `[2.2, 2.08, -7.75]`) on the north back wall, plus a live IST day/date/time badge in the `<header>`.
- **Full-screen approach road (`campus.js`, `Campus.jsx`):**
  - `ROAD` widened to `width: 180, depth: 7.6` (`z: 24.5`) with north/south curbs and dashes spanning `-82` to `+82`.
- **Object-free station exits & detours (`scheduler.js`, `Character.jsx`):**
  - `STATION_EXIT_WAYPOINTS` route every character cleanly around their own desk/chair before entering `NAV_NODES`, `corridor_south_west (-2.8, 2.05)` / `corridor_south_east (2.8, 2.05)` keep corridor walkers clear of the central table and chairs, `campfireDetourFor` routes south-side campfire walkers around the fire pit, and walking resets `body.current.position.z = 0`.
- **Campfire band gear (`Campus.jsx`):**
  - Added `campfire_band_gear` at the campfire deck: `campfire_acoustic_guitar`, `campfire_flutes` (`campfire_flute_a`, `campfire_flute_b`), `campfire_mic_stand`, and `campfire_speaker` with a glowing `#3fb8ad` woofer ring.

### 2026-12-04 — v1.1 Opt-In Zone Audio & Mute Control

- **Decision:** Begin v1.1 audio integration as an opt-in, muted-by-default toggle (`audioEnabled: false` in `sceneStore.js`, `toggle-audio` in `WorldControls.jsx`) using `AmbientAudioEngine` (`src/world/audio/audioEngine.js`) and `audioTracks.js`.
- **Catalog:** Added `AUD-004` through `AUD-010` (`Carefree`, `lofi Compilation`, `Gymnopédie No. 1`, `Clair de Lune`, `Clean Soul`, `Sunset Plains`, `Ambient Meditation Guitar`) to `manifest.json` and `ATTRIBUTION.md`, with procedural Web Audio fallback pads until the approved `.mp3`/`.ogg` files are added to `public/assets/audio/`.

---

### 2026-12-04 — Phase 6 Asset Measurement and Meshopt Compression

- **Decision:** Add `scripts/process-assets.mjs` to measure every sourced manifest asset and record `triangles` and `texture_px`; add `scripts/compress-assets.mjs` for gltfpack/Meshopt furniture compression. Character body/hair and animation compression remain opt-in (`--characters`, `--animations`) because the default output did not preserve approved visual/pose baselines.
- **Runtime:** `WorldGLTFLoader` configures `MeshoptDecoder`, so any future compressed GLBs load through the existing R3F `useLoader` path.
- **Result:** Processed assets 39 of 105; the remaining 28 are unsourced planned entries and 38 are sourced-but-unintegrated. Full scene is **11.74 MB** against the 12 MB limit; initial download remains **0.82 MB** against 3 MB.
- **Rejected path:** Compressing character bodies/hair/clips reduced the full scene to 6.21 MB, but the seated Vivek pelvis measured **0.521** against the `<= 0.48` test bound, and `engineering_row` exceeded the 5% screenshot diff. Restoring lossless characters while keeping furniture compressed fixes both.
- **Limits:** The Node gltfpack build cannot compress the nine Kenney nature GLBs (unsupported input) and does not include WebP or BasisU support, so KTX2 remains blocked in this environment. Blender AO/shadow bake remains open.
- **Verification:** Full Vitest suite 218/218, targeted character plus `engineering_row` visual tests 2/2, `npm run lint`, production build, and `test:budget` all pass after the rollback.

---

### 2026-12-04 — Phase 7 Production Verification and Known Issues

- **Production check:** Added `build:pages`, `preview:pages`, and `test:production`. The preview server mirrors the GitHub Pages `/dev-paradise/` base and serves `404.html` for unknown paths, so the test exercises the same `?path=` fallback as deployment.
- **Result:** `npm run test:production` builds with `--base=/dev-paradise/`, runs the budget check, and passes two Chromium production tests: `/world/credits` on a direct load plus hard refresh, and `/world` direct load with zero serious or critical axe violations.
- **Scope:** This verifies the production bundle and Pages-style fallback locally. The feature branch is not deployed; the deployed `/world` and `/world/credits` check remains a post-merge release step.

| Known issue | Owner | Next step |
| --- | --- | --- |
| Phase 3 character palette, props, 60-second loop, and fallback motion need visual acceptance | Owner | Review the seven stations and record sign-off in this file |
| Phase 4 five-minute liveliness recording is missing | Owner | Record desktop session and review loop repetition |
| Phase 5 mouse, keyboard-only, and screen-reader walkthrough is missing | Owner | Run the flow with NVDA or VoiceOver and log issues |
| Phase 6 device frame-time and memory measurements are missing | Owner / performance | Test a mid-range Android phone and laptop; record results |
| KTX2 textures and Blender AO bake are not shipped | Asset owner | Run the bake and KTX2 conversion with BasisU/Blender tooling |
| Nine Kenney nature GLBs cannot be compressed by Node gltfpack | Asset owner | Keep lossless or use an approved alternate compressor |
| Character and animation Meshopt compression regresses pose/visual baselines | Asset owner | Find a visual-safe compression setting before enabling |
| 28 planned assets are unsourced and 38 sourced assets are not integrated | Asset owner | Decide per entry: source, integrate, or remove from the manifest |
| Deployed `/world` and `/world/credits` hard refresh is unverified | Release owner | Deploy from `main` and repeat the production check against Pages |
| Footer `/world` link and launch note are gated on owner sign-off | Owner | Run the launch walkthrough, then enable `WORLD_FOOTER_ENABLED` |
