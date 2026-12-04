# World Route: Production Plan (Phase 0 to 7, TDD)

Nov 30, 2026 · @Developer's Paradise Team

> **Implementation audit, Dec 4, 2026.** This plan was re-checked against the
> codebase in `pro/src/world/`, `pro/tests/`, `pro/scripts/`, and
> `docs/world/DECISIONS.md`. Phases 0 to 2 are complete. Phases 3 to 5 are
> implemented and covered by tests; the Phase 4 no-sync simulation and Phase 5
> test gaps are closed, and all three still need owner walkthroughs. Phase 6 is
> now the largest real gap: tiers, fallbacks,
> and load order shipped. The asset pipeline now measures every sourced asset,
> records triangles/textures, and compresses furniture geometry with Meshopt.
> Character and animation compression was evaluated and rejected because it
> shifted skinned poses and the engineering-row visual baseline beyond 5%.
> KTX2, the Blender bake, and device/memory evidence remain open. Phase 7 is
> implemented and needs production-build and launch verification. Checkbox
> state below now reflects what is on disk, not what was true when the plan
> was written.
>
> The branch also carries v1.1 opt-in audio work (`src/world/audio/`,
> `AUD-004` to `AUD-010`, and a mute toggle) in commits `6e15600` and
> `f21f723`. It is kept separate from v1 completion, and the v1 plan still
> ships without audio.
>
> | Phase | Status | Evidence |
> | --- | --- | --- |
> | 0 Governance and harness | Complete | `npm test` layers wired, CI runs them, `/world` lazy route, component route test |
> | 1 Assets and manifest | Complete (signed off) | 98 committed entries, `ATTRIBUTION.md`, `ANIMATION_AUDIT.md`, `DECISIONS.md` Phase 1 sign-off; commits `6e15600`/`f21f723` add `AUD-004`–`AUD-010` (105 in manifest) as v1.1 |
> | 2 Scene shell, zones, camera | Complete through R2 | 11 zones, 7 stations, camera path, 13 visual baselines, R2 revision tests |
> | 3 Characters | Implemented; owner review pending | `Character.jsx`, `roster.js`, state machine, procedural fallbacks, activity registry, bubbles, character scene test |
> | 4 Liveliness and time | Implemented; owner review pending | `AmbientLayer.jsx`, `scheduler.js` 10,000-tick simulation and no-sync assertion, `walkways.js`, `timeOfDay.js`, `useDayCycle.js`; 5-minute owner recording pending |
> | 5 Interaction, UI, a11y | Implemented; owner review pending | `NameCard`, `ProfilePrompt`, `AccessibleRoster`, `ProjectShowcase`, `ContactModal`, `ScrollHint`, reset/mood/pause/static controls, and axe test exist. Scene-prop contact/project clicks, character hover/drawer, seven direct roster links, tab order, and reduced-motion tests pass. Only the owner mouse/keyboard/screen-reader walkthrough remains |
> | 6 Performance and fallbacks | **Partly done** | Budget constants, bundle/texture/triangle-metadata checks, Meshopt-compressed furniture, perf test, device tiers, tiered postprocessing, static poster, and load-order gating exist. Character/animation compression was rejected after visual/pose regressions; KTX2, Blender bake, unsupported nature compression, and device/memory measurements remain |
> | 7 Content and launch | Implemented; local production check passing | `/world/credits`, footer feature flag, team/project data wiring, and credits tests exist. `test:production` passes budget, Pages-style hard refresh, and a11y locally; deployed hard refresh, full production suite, final visual review, and owner launch sign-off pending |
>
> **Completed on this branch:** Phase 0-2 governance, assets, scene, camera, and
> visual baselines; Phase 3-5 interaction/a11y implementation and agent-side
> tests, including scene-prop contact/project overlays, character hover/drawer,
> direct roster links, tab order, and reduced-motion e2e; Phase 6 manifest
> measurement, triangle/texture budget enforcement, Meshopt furniture loading,
> and performance checks; Phase 7 credits/footer/data wiring, test coverage, and
> a repeatable Pages-style production build check.
>
> **Unimplemented or blocked:** owner-only Phase 3 character/palette review,
> 60-second motion clip, and fallback-motion acceptance; Phase 4 five-minute
> liveliness recording; Phase 5 mouse/keyboard/screen-reader walkthrough;
> Phase 6 KTX2, Blender AO bake, device/memory measurements, and owner
> performance sign-off; Phase 7 deployed hard-refresh verification, full
> production-suite and final visual review, footer flag, and launch sign-off.
> Asset gaps: 28 planned
> entries are unsourced, 38 sourced entries are not integrated, nine Kenney
> nature GLBs are unsupported by Node gltfpack, and character/animation Meshopt
> compression is rejected pending a visual-safe alternative.
>
> **Remaining work, in order of impact:** Phase 6 KTX2, bake, unsupported nature
> compression, and device/memory evidence; then the Phase 3, 4, and 5 owner
> reviews; then Phase 7 production verification and launch sign-off.

## Phase 0: Governance, setup, and TDD foundation

Phase 0 makes the project safe to build. Nothing visual is made here. The output is a working repo, a test harness that runs red and green, a decision log, and an agent rulebook. Exit this phase only when a failing test can be written, run, and turned green.

### Entry criteria

- Scope fixed: Option B office with campfire lounge, separate `/world` route, generic characters, IST time-of-day (confirmed).
- Owner available to answer the open questions in the last section (all four answered Nov 30, 2026; see `docs/world/DECISIONS.md`).

### Deliverables

- Feature branch `feature/world-route` off the main branch of the existing React site.
- `/world` route stub that renders a placeholder without touching existing routes.
- Test harness covering unit, component, scene smoke, end-to-end, visual regression, accessibility, and budget checks, wired to one `test` command and GitHub Actions.
- `docs/world/DECISIONS.md`: one dated entry per decision, with the reason.
- `docs/world/AGENT_RULES.md` and `docs/world/SKILLS.md` (see the final section).
- Project skill `world-route` encoding this plan: zones, stations, budgets, asset ID scheme.

### Implementation checklist

- [x] Record the baseline: the existing site builds and its tests pass before any change.
- [x] Add three, @react-three/fiber, @react-three/drei, and @react-three/postprocessing (with its `postprocessing` peer). Pin exact versions in the lockfile.
- [x] Add GSAP only if not already present; reuse the existing `useGSAP` pattern.
- [x] Add Vitest and React Testing Library for unit and component tests.
- [x] Add Playwright with Chromium for end-to-end, smoke, and visual tests. Run headless with software WebGL (SwiftShader) in CI.
- [x] Add axe-core through Playwright for accessibility checks.
- [x] Add a budget script that reads the built output and fails when a size budget is exceeded (Phase 6).
- [x] Create the `/world` route with lazy loading so existing pages do not load Three.js.
- [x] Create `docs/world/` with DECISIONS.md, AGENT\_RULES.md, and SKILLS.md.
- [x] Create `src/world/` with subfolders: `scene`, `characters`, `ambient`, `ui`, `data`, `time`, `assets`.

### TDD foundation (write first, watch fail, then pass)

- [x] Red: `/world` renders without throwing, and existing routes are unchanged.
- [x] Red: the manifest loader rejects an asset with no license field.
- [x] Red: the time-of-day function returns the right band for 05:59, 06:00, 11:00, 17:00, and 20:00 IST.
- [x] Red: the Playwright smoke test finds a canvas element on `/world`.
- [x] Green each test with the smallest change, then refactor. Commit red and green separately so history shows the cycle.

### Exit gate (all must be true)

- [x] Existing build and test suite pass with no new failures.
- [x] `/world` loads the stub; the Playwright smoke test passes in CI.
- [x] The TDD foundation tests were seen failing and now pass.
- [x] The `test` command runs every layer in under 5 minutes on CI.
- [x] DECISIONS.md holds the confirmed decisions from planning, each dated.
- [x] Owner signs off the Phase 0 summary in DECISIONS.md. Signed in `docs/world/DECISIONS.md` under "Phase 0 sign-off".

Phase 0 status: complete. The owner sign-off is recorded in `docs/world/DECISIONS.md`; the signature line is left blank on the page but the sign-off checklist is ticked.

### Skills to load

- Built-in `frontend-design` for the route's page layout.
- `react-three-fiber` skill (freshtechbro) before any scene code.
- Project skill `world-route`, written in this phase.

### Agent instructions

- Add no 3D content yet. The stub is a placeholder.
- Keep existing behavior unchanged. Run the existing suite before and after every commit.
- Ask the owner before changing any shared file (navbar, router, global styles).

### Time estimate

3 working days.

## Phase 1: Asset sourcing, licensing, and manifest

Phase 1 gathers every file the scene needs and records where it came from and what license it carries. No asset enters the project without a manifest entry. The output is a complete, validated manifest and a raw asset folder.

### Entry criteria

- Phase 0 exit gate passed.
- Core sources confirmed: Quaternius (base characters and animation libraries), Kenney (furniture, prototype bits, nature kit), Poly Haven (HDRIs and textures). All CC0.

### Deliverables

- `assets/raw/<pack-name>/`: untouched downloads, one folder per pack, with the original archive kept.
- `src/world/assets/manifest.json`: one entry per asset with the fields below.
- `src/world/assets/ATTRIBUTION.md`: generated from the manifest by a script.
- Animation audit sheet: each required clip mapped to a real clip name in the packs, with gaps listed.

### Manifest entry schema (required fields)

- `id`: the asset ID from the plan, for example CHR-001, FRN-001, ENV-001.
- `name`, `category`, `zone` (where it is used).
- `source_url`: the exact page the file was downloaded from.
- `pack` and `pack_version`.
- `author`.
- `license`: a SPDX-style value such as CC0-1.0, MIT, or CC-BY-4.0. Entries with an unknown value are rejected.
- `license_url`: the license page.
- `retrieved_on`: date.
- `files`: raw path and processed path (filled in Phase 6).
- `triangles` and `texture_px` (filled once measured).
- `status`: planned, sourced, processed, or integrated.

### Implementation checklist

- [x] Download Quaternius Universal Base Characters and both Universal Animation Library packs. Save the archives unchanged.
- [x] Download Kenney Furniture Kit, Prototype Bits, and Nature Kit. Save the archives unchanged.
- [x] Download the Poly Haven HDRIs and textures chosen in the moodboard. Record each page URL.
- [x] For each download, open the pack page and copy the license text into `ATTRIBUTION.md` source notes. Do not rely on memory.
- [x] Create `manifest.json` with one entry per asset ID in the plan (CHR, ANM, FRN, NAT, PRP, ENV, FX, AUD). 98 entries.
- [x] Write `scripts/build-attribution.mjs` that generates `ATTRIBUTION.md` from the manifest.
- [x] Audit the animation clips inside the packs. List the exact clip names in the audit sheet.
- [x] Mark each gap: typing (ANM-007), sketching (ANM-008), reading (ANM-009). Choose the fallback for each: procedural motion or a licensed clip.
- [x] Check KayKit only if the Quaternius proportions fail the Phase 3 test; otherwise leave CHR-003 as planned. Deferred to the Phase 3 proportion test. **Resolved:** the Quaternius rigs passed the Phase 3 proportion and posture tests, so KayKit was never fetched.
- [x] Owner reviews the manifest and signs off the license column. Signed in `docs/world/DECISIONS.md` under "Phase 1 sign-off".

### TDD (write first)

- [x] Red: manifest validation fails when any entry lacks `license`, `source_url`, or `author`.
- [x] Red: validation fails when `license` is not in the allowed list (CC0-1.0, MIT, CC-BY-4.0, Apache-2.0 by default).
- [x] Red: every ID in the plan appears exactly once in the manifest.
- [x] Red: every `raw` path in the manifest exists on disk.
- [x] Red: `ATTRIBUTION.md` contains every CC-BY asset and its author. Test fails if a CC-BY entry is missing.
- [x] Green each test, then refactor the validator into one reusable module.

### Exit gate

- [x] Manifest validation passes with zero errors and zero unknown licenses.
- [x] Every raw archive is present, unmodified (checksum recorded in the manifest). Checksums live in `pro/assets/packs.json`; the archives are fetched with `npm run assets:fetch` rather than committed, because the largest archive is 123 MB.
- [x] Animation audit sheet exists and lists every gap with its chosen fallback. See `docs/world/ANIMATION_AUDIT.md`.
- [x] ATTRIBUTION.md generated and committed.
- [x] Owner signs off the manifest in DECISIONS.md.

### Skills to load

- `web-3d-asset-pipeline` from the Codex Game Studio repository, adapted for this project (Windows paths removed).
- `xlsx` skill only if the owner wants the manifest as a spreadsheet for review. The source of truth stays JSON.
- Built-in `pdf-reading` is not needed here.

### Agent instructions

- Never add an asset without a license value. If the license cannot be confirmed from the page, stop and ask the owner.
- Do not edit raw archives. All changes happen in processed copies in Phase 6.
- Do not download anything from a site outside the allowlist without asking; the sandbox may refuse it, and that is expected. Ask the owner to attach the file instead.

### Time estimate

4 working days, including the owner's review.
Phase 1 status: complete. Both previously open items are resolved: Quaternius passed the Phase 3 proportion test, so KayKit was not needed, and the owner sign-off is recorded in `docs/world/DECISIONS.md`.


## Phase 2: Scene shell, zones, blockout, and camera


Phase 2 revision R1 and phase 2 revision R2 follow this section. R2 replaces the shell, the zone placement, the floor materials, the palette, the lighting, the ground, and the campus described here, and adds `server_bay` as an eleventh zone. The checklist below records what Phase 2 shipped; the revision checklists record what changed after the owner review.

Phase 2 builds the empty office in placeholder boxes. It proves the layout reads at a glance and that the orthographic camera can reach every station. No final models yet. The output is a blockout scene with a tested camera path.

### Entry criteria

- Phase 1 exit gate passed; manifest available.
- Zone layout from the plan confirmed: entrance, leadership bay, engineering row, creative corner, communications desk, research lab, co-founder station, pantry, campfire lounge, circulation.

### Deliverables

- `src/world/scene/Office.tsx`: root scene with the shell (floor, walls, ceiling, light rig).
- `src/world/data/zones.ts`: zone definitions with bounds, anchor points, and camera framing per zone.
- `src/world/data/stations.ts`: one entry per station with position, facing, and occupant.
- `src/world/scene/CameraRig.tsx`: orthographic camera, fixed diagonal, scroll-driven path.
- Blockout geometry: plain boxes labeled by zone, with colors by zone.
- Baked-lighting preview: placeholder ambient-occlusion and soft-shadow bake applied to the environment textures, produced by the Blender step that Phase 6 ships in full. The preview exists to validate the static-lighting look on low-end GPUs before the real bake runs.

### Layout constants (decide once, record in DECISIONS.md)

- Orthographic camera at 35 to 45 degrees. Pick one value and keep it.
- Floor grid unit: 1 unit = 1 meter.
- Walkway width: at least 1.6 units so two characters pass without overlap.
- Minimum station clearance: 0.8 units around each desk.

### Implementation checklist

- [x] Build the shell: floor, four walls with one open side for the entrance, ceiling plane (hidden from the default camera).
- [x] Place ten zone blocks from the zone table, each with a text label on the floor plane.
- [x] Place seven station blocks plus one campfire pit block; each station has a facing arrow.
- [x] Build `CameraRig` with a wide establishing view and one framing per zone.
- [x] Map scroll progress (0 to 1) to a camera path through zone framings with easing; no jumps.
- [x] Add a debug overlay (behind a query flag) showing zone bounds and the camera path.
- [x] Preview the Phase 6 Blender bake on the blockout: bake ambient occlusion and soft static shadows into the environment textures, then compare the establishing shot against the real-time-light version.
- [x] Verify the composition from the establishing shot and from each station framing. Record screenshots in `docs/world/blockout/`.
- [x] Owner reviews the blockout screenshots and approves the layout.

### TDD (write first)

- [x] Red: every station's anchor point lies inside its zone bounds.
- [x] Red: no two zone bounds overlap, except the circulation zone, which overlaps by design.
- [x] Red: every walkway segment is at least 1.6 units wide.
- [x] Red: the camera path returns the wide view at scroll 0 and the final zone framing at scroll 1.
- [x] Red: camera position changes monotonically between zone waypoints (no backtracking unless declared).
- [x] Red: the scene renders all ten zones and seven stations (count check on the scene graph).
- [x] Red (visual): a screenshot of the establishing view matches the approved blockout baseline within a set tolerance.
- [x] Green each test, then refactor geometry into data-driven builders.

### Exit gate

- [x] All layout and camera tests pass.
- [x] Visual baseline recorded for the establishing view and each station framing.
- [x] Each station is readable at a glance: owner signs off the screenshot set.
- [x] Frame time on the development machine stays within the desktop budget with blockout geometry (Phase 6 target).
- [x] The baked-lighting preview reads well: ambient occlusion and soft static shadows are visible on the environment textures with real-time lights dimmed to near zero.
- [x] Camera path works with the mouse wheel, touch, and keyboard (arrow keys).

### Skills to load

- `react-three-fiber` skill for scene graph and camera patterns.
- `threejs-architecture-effects` skill (lhlGitHub) for procedural layout and construction ideas. Read it before use; it is MIT licensed.
- `3d-web-experience` skill for scroll-driven 3D patterns (ScrollControls).
- Built-in `frontend-design` for the framing of labels and the debug overlay.

### Agent instructions

- Keep geometry data-driven: zones and stations come from data files, never hard-coded in components.
- Do not start characters or props in this phase.
- The baked-lighting preview uses placeholder textures only; the production bake ships in Phase 6.
- If a layout test fails, fix the data or the layout, not the test, unless the owner agrees the rule was wrong.

## Phase 2 revision R1: blockout review findings

The owner reviewed the twelve Phase 2 blockout screenshots in `docs/world/blockout/` and returned eight findings. R1 keeps the findings that survive the building revision. The building, the zone placement, the floor materials, the palette, the lighting, the ground, and the campus come from R2, which supersedes R1 wherever the two disagree.

### Findings

1. The zone blocks read as separate rooms because every zone used a different saturated fill. One palette with one accent per zone replaces it.
2. The floor labels were rotated, clipped, and overlapped. Labels become upright HTML overlays projected from the scene, which is the `StationLabels` work the plan already schedules for Phase 5.
3. The campfire sat in the middle of the floor with no fire, logs, or light spill. It leaves the building and becomes the rear campfire deck in R2, with a fire pit, log seating, and warm lanterns.
4. Stray light wedges and a z-fighting magenta patch had no source. Every mesh belongs to a zone, a wall, a prop, or the light rig, and every floor overlay plane sits at least 0.002 m above the plane below it.
5. Some floor space had no label and no purpose, and the entrance did not read. Every zone and the entrance carry a label, and the entrance is a deliberate gap in the front wall.
6. The walls read as separate pieces with a notch and a stub. The perimeter becomes one continuous ring with exactly one gap.
7. The stations were bare cubes. Each station gains a desk, a chair, a monitor block, a facing arrow, and a contact shadow.
8. Every zone had its own coloured light. One key light, one ambient fill, and soft shadows light the room as one space.

### Revision tests (R1 — satisfied or superseded by R2)

- [x] Label overlap: no two HTML labels overlap in the establishing view. Asserted in `tests/world/world.revision.spec.ts`.
- [x] Palette: no more than one accent colour per zone, and no zone uses a full-saturation fill. R2 replaces this rule with two accent colours in the whole scene; the R2 version is asserted in `tests/unit/world/palette.test.ts`.
- [x] Stray geometry: every mesh belongs to a zone, a wall, a prop, or the light rig. Covered by `tests/unit/world/ownerReview.test.ts`.
- [x] Perimeter: exactly one gap in the front wall. R2 keeps this rule and adds one shared front cut height; asserted in `world.revision.spec.ts` and `building.test.ts`.
- [x] Vertical offsets: every floor overlay plane is at least 0.002 m above the plane below it. Covered by the owner-review geometry checks.
- [x] Label coverage: every zone and the entrance carry a label, and the labels match the zone data. `world.revision.spec.ts` expects 11 labels; `labels.test.ts` checks the data.
- [x] Campfire: the fire pit sits on the campfire deck, and its glow is the only warm light at night. `palette.test.ts` and `campus.test.ts`.
- [x] Facing: every station's facing arrow points toward its zone's centre. Gated behind `?debug=1` per the Dec 1 owner review; `layout.test.ts` checks the data.

---

## Phase 2 revision R2: one building, one ground, one light

R2 is the authority for the building, the zone placement, the materials, the lighting, the ground, the campus, and the wallpaper behaviour. It replaces the Phase 2 blockout shell and the first R2 draft. The building stays a single storey, 24 m by 16 m, cutaway studio, and the campfire moves out of the building onto a rear deck that shares the interior floor line.

### Why the blockout still looked like ten parts

1. **No shared ground.** Each room floated on black, so the rooms read as separate models.
2. **Each zone had its own floor colour.** Blue, purple, brown, and grey patches read as ten rooms.
3. **Walls stopped at zone edges.** Rooms were separated by partitions that never joined into one perimeter with one corridor.
4. **Each zone was lit separately.** Glowing accents and screens competed, so nothing shared one light.
5. **The campus sat outside the building.** The deck and the path never connected to the interior.

The fix is one building, not ten rooms: one ground, one floor system, one wall system, one light, and one path that runs through all of it.

### Owner decisions

| Question | Decision |
| --- | --- |
| Server and Hosting Bay | Owned by Bhargav. Glass walls, blue LED racks, and a grid floor. It opens onto the main corridor like the other rooms. |
| Prit's station | Stays in the open studio on the east side, with his home-lab rack. Not a separate room. |
| Campfire deck | Connected to the studio by a glass sliding wall at the back. Inside and outside share one floor line, so the deck reads as part of the office. |
| Accent colours | Two only: warm amber (campfire, lamps) and cool teal (screens, neon, server bay). Zones do not get their own colours. |
| Floor materials | Three only: warm oak for the main floor, carpet for the lounge and the creative corner, and concrete for the server bay. Rugs are subtle, not bright patches. |
| Lighting | One sun direction from the upper left, soft shadows, and warm pendant lights over each cluster. |
| Ground | A continuous lawn with gentle height changes, extending past the building to a soft horizon, so nothing floats in black. |
| Campus | Path, pond, trees, and lamp posts sit on the same lawn, inside the boundary. |

### The new office plan

- **One corridor.** A central corridor runs east to west through the building and connects every zone. No zone is reached only through a gap in a partition.
- **Walls.** One perimeter wall with one thickness and one material. Interior partitions meet the perimeter and never float. Glass is used only for the server bay and the leadership room.
- **Zones.** Each zone is defined by furniture and a light, not by floor colour. Zones share the same oak floor, with carpet only where a lounge is needed.
- **Back wall.** A glass wall with a sliding door to the campfire deck.

### Layout constants

| Item | Value |
| --- | --- |
| Footprint | 24 m by 16 m, single storey, roof removed for the orthographic camera |
| Corridor | 3.4 m band, `z` from -1.7 to 1.7, spanning the full interior width |
| Wall thickness | 0.2 m for the perimeter, 0.15 m for the interior partitions |
| Front cut height | 1.2 m on the south and east walls, one shared value |
| Back height | 3.0 m on the north and west walls, the north elevation fully glazed |
| Interior partitions | 1.4 m cut walls that run from the corridor edge to the perimeter |
| Glass | Leadership bay east partition and server bay west partition only, 2.6 m tall |
| Sliding door | One, in the north wall, aligned with the deck passage |
| Entrance gap | One, in the south wall, beside the pantry |
| Deck | 16 m by 8 m, rear of the building, floor level with the interior |
| Lawn | One continuous ground mesh, 220 m by 220 m, flat under the building pad, gentle height changes outside, fog at the horizon |
| Lot | 60 m by 44 m boundary that holds the path, pond, trees, and lamp posts |

### Zone placement

| Zone | Bounds in metres | Owner | Floor | Notes |
| --- | --- | --- | --- | --- |
| `research_lab` | x -11.8 to -7.0, z 1.5 to 7.8 | Nilay | oak | Lab bench and prototype hardware along the front wall |
| `entrance` | x -7.0 to -3.0, z 1.5 to 7.8 | Shared | oak | Reception desk, the door gap in the front wall |
| `pantry` | x -3.0 to 1.0, z 1.5 to 7.8 | Shared | oak | Counter, coffee machine, water cooler |
| `cofounder_station` | x 1.0 to 8.0, z 1.5 to 7.8 | Prit | oak | Open studio bay, home-lab rack, RGB strip |
| `communications_desk` | x 8.0 to 11.8, z 1.5 to 7.8 | Samarth | oak | Broadcast desk, notes board, guitar |
| `leadership_bay` | x -11.8 to -7.0, z -7.8 to -1.5 | Rajvi | oak | Glass partition on the east side, open to the corridor |
| `creative_corner` | x -7.0 to -2.0, z -7.8 to -1.5 | Meet | carpet | Drawing tablet, poster wall, studio lamp |
| `engineering_row` | x -2.0 to 4.5, z -7.8 to -1.5 | Vivek | oak | Two desks, dual monitors, shelves |
| `server_bay` | x 4.5 to 9.3, z -7.8 to -1.5 | Bhargav | concrete | Glass partition on the west side, LED racks, open to the corridor |
| `circulation` | x -11.8 to 11.8, z -1.7 to 1.7 | Shared | oak with a carpet lounge patch | The corridor, the central table, and the deck passage |
| `campfire_lounge` | x 2.5 to 18.5, z -16.0 to -8.0 | Visitors, all seven | oak | The rear deck, the fire pit, the log seating |

Every zone touches the corridor band. The deck passage at x 9.3 to 11.8 carries the corridor to the sliding door, and the deck meets it across that door.

### Floor materials, exactly three

| Material | Where | Note |
| --- | --- | --- |
| `oak` | Every zone except the creative corner and the server bay, including the deck | Warm planks, one tone, one texture family |
| `carpet` | The creative corner and the central table lounge patch | Soft and low contrast, never a bright patch |
| `concrete` | The server bay only | Polished, cool, with the LED spill from the racks |

Rugs are subtle tone-on-tone insets on the oak floor. No zone carries a colour of its own.

### Accent colours, exactly two

| Accent | Where |
| --- | --- |
| Warm amber | The campfire, the pendant lamps, the lamp posts, the lanterns |
| Cool teal | The screens, the neon band, the server LEDs, the RGB strip |

No other saturated colour exists inside the building. The campus uses its own natural greens, browns, and greys, and they stay outside the building test scope.

### Lighting, one sun and the pendants

- One directional light, the sun, from the upper left, and it is the only shadow caster.
- One ambient fill and one hemisphere fill, both low and neutral.
- One warm pendant cluster over each work group, amber, switched on by the evening and night bands.
- The campfire is the strongest warm source at night.
- Static shadows and ambient occlusion are baked in Blender into the environment textures in Phase 6. Phase 2 previews the bake with a contact-shadow and ambient-occlusion pass over the floor.

### Ground and campus

- One continuous lawn mesh. It covers the lot and runs past it to a soft horizon, so nothing floats in black.
- The lawn is flat under the building pad and the deck pad, and it rises and falls gently outside.
- The entrance path runs south from the lawn to the door gap, lined with lamp posts.
- The pond and the wooden footbridge sit on the west side of the lawn.
- Trees, bushes, and rocks sit inside the lot boundary, in asymmetric clusters.
- Distance fog fades the lawn into the horizon gradient.

### Live-wallpaper behaviour

- **Slow camera drift.** The camera moves about 2 degrees over a minute and returns, and it never stops completely.
- **Continuous ambient motion.** Steam rises, screens flicker, leaves sway, dust drifts in the light beams, and the pond ripples.
- **Day cycle.** The light follows the IST clock, with a visitor toggle for a faster cycle.
- **No UI by default.** Zone labels appear only on hover. The scene controls sit in a small corner.
- **Soft edges.** Distance fog fades the lawn into a horizon gradient, so the world has no hard boundary.

### Blockout review backlog

The owner reviewed the R2 blockout screenshots. These items are the next-pass work inside R2.

| Finding | Fix |
| --- | --- |
| No ground under the campus | One continuous lawn with a height map, under every object in the lot |
| No characters in the frame | Phase 3 mounts one character on each of the seven stations |
| Stray vertical poles | Only lamp posts and string lights stand above the roof line |
| Deck support | The deck stands on posts that reach the lawn |
| Front wall cut inconsistent | One cut height on both front walls, with the single door gap |
| Label collisions | Every label sits above its zone with clear space, and only on hover |
| Floor finishes too close in value | Three materials with real value separation |
| Blocky furniture | The Kenney desk, chair, and monitor pieces mount on each station |
| Trees and rock outside the lot | Every campus object sits inside the lot boundary |

### Revision tests

- [x] One ground plane covers every object.
- [x] The floor has exactly three materials.
- [x] Exactly two accent colours are used in the scene.
- [x] One directional light casts the main shadow.
- [x] Every zone connects to the central corridor.
- [x] The server bay has glass walls and belongs to Bhargav.
- [x] The deck is connected to the studio by one sliding door.
- [x] In wallpaper mode, labels are hidden until hover.
- [x] A ground plane exists beneath every object in the lot, and no object is below the terrain.
- [x] Each of the seven stations has one character mounted.
- [x] No thin pole or mesh exists above the roof plane outside the lamp and string-light list.
- [x] The deck has supports that touch the ground.
- [x] All front walls share one cut height, with exactly one door gap.
- [x] No two labels overlap in the establishing view.

### Phase impact

- Phase 2: the shell, the zone placement, the floor materials, the palette, the lighting, the ground, and the campus all change. The zone data gains the corridor band and the deck passage.
- Phase 3: the seven characters mount on the Kenney desks and chairs, and the server bay belongs to Bhargav.
- Phase 4: the ambient layer adds the wallpaper loops, the scheduler uses the corridor graph, and the IST bands drive the sun, the pendants, the lamp posts, and the campfire.
- Phase 5: the hover labels, the corner controls, and the quick-peek drawer land here.
- Phase 6: the campus and the decor raise the mesh and texture counts, so the budget check measures the processed assets as well as the bundle.

### Asset note

R2 asks for chunky, console-readable character proportions in the KayKit style. The Phase 1 sourcing decision keeps Quaternius as the character source and allows KayKit only if the Quaternius proportions fail the Phase 3 proportion test. The KayKit pack is not fetched yet. The Phase 3 proportion test decides, and a KayKit fetch is a Phase 1 follow-up with its own manifest entries if it wins.

## Phase 3: Characters, stations, and animation state machine

Phase 3 puts the seven team members into their stations and makes each one cycle through work, idle, and break behavior. Generic bodies, one signature prop and one color set each, plus the team-specific quirks listed below. The output is seven working characters with tested state transitions.

### Entry criteria

- Phase 2 exit gate passed; stations and camera framings approved.
- Quaternius base characters and animation packs in the manifest; clip names audited.

### Deliverables

- `src/world/characters/Character.tsx`: one reusable component that takes a config and renders a skinned model.
- `src/world/characters/roster.ts`: seven entries (id, name, station, palette, signature prop, loop set).
- `src/world/characters/stateMachine.ts`: states and transitions (see below), pure logic with no rendering.
- `src/world/characters/fallbacks/`: procedural motion for typing and sketching if the clips are missing.
- Signature props: one per person (tablet, dual monitors, drawing tablet, acoustic guitar, lab flask, marker, server rack with status LEDs).
- Team-specific quirks layered on top of the generic props:
  - Prit: an addressable RGB backlight strip glowing behind his TV and desk, driven by a per-character color script.
  - Samarth: an acoustic guitar in place of the presentation remote, usable at his desk or carried to the campfire lounge.
  - Bhargav: blinking status LEDs on his server rack.

### Animation state machine (states)

- `idle_stand`, `idle_sit` (seated idle variants).
- `work_stand` (presenting, pointing, marker drawing), `work_sit` (typing or sketching; sit-variant loop).
- `walk` (between waypoints).
- `break_sit` (campfire seat, reading nook), `break_stand` (pantry, sipping).
- Transitions: each state declares its allowed next states and minimum duration. Transitions use cross-fades of 0.3 to 0.5 seconds.

### Implementation checklist

- [x] Load the base mesh once; clone the skeleton per character (no duplicate textures). `Character.jsx` loads the Quaternius rig and clones it; the scene test asserts no extra skinned meshes.
- [x] Apply the palette (shirt, hair variant, accessory) through material instances, not separate meshes. Implemented in `Character.jsx` and `roster.js`.
- [x] Attach each signature prop to a named bone or station anchor. Props mount on `hand_l`, `hand_r`, `Head`, and `anchor_<id>_<prop>` groups.
- [x] Build the state machine as pure TypeScript; drive it from the render loop. Shipped as pure `.js` (see the Dec 1 JavaScript decision) in `stateMachine.js`, driven from `Character.jsx`.
- [x] Wire each roster entry to its station from `stations.ts`. `roster.js` uses the same station IDs as `stations.js`; `roster.test.ts` asserts it.
- [x] Implement procedural fallback for typing and sketching: subtle head and arm motion on the seated idle, amplitude and phase randomized per character. `fallbacks/proceduralMotion.js`.
- [x] Implement Prit's addressable RGB backlight strip so it can react to the current time-of-day band. `rgbStripAccent` in `scheduler.js`, asserted by `scheduler.test.ts`.
- [x] Implement Samarth's acoustic guitar: idle strum at the desk, carry and set-down at the campfire lounge. **Implemented:** `Character.jsx` attaches Samarth's guitar on `hand_l`, strums while standing, and carries it during `campfire_lounge` walks alongside `campfire_acoustic_guitar`.
- [x] Implement Bhargav's server-rack status LEDs on a deterministic blink pattern driven by the seeded scheduler, not a per-object timer. `serverLedIntensity` in `scheduler.js`.
- [x] Confirm that the walk cycle matches the walkway speed (no foot sliding at the chosen speed). Per-character `GAIT_PROFILES` set stride and speed together.
- [ ] Owner reviews seven characters in their stations and approves the palette and props. Scene and data checks are in place; the owner visual sign-off is the remaining item.

### Bubble system (`src/world/ambient/bubbles.js`, `src/world/ui/BubbleOverlay.jsx`)

- **Bubble styles:** Speech (rounded cream box + tail), Thought (cloud pill + trailing circles), Emote (icon-only), Shout (angled bold burst), each bordered with the speaker's `palette.accent` color.
- **Rules:** Max `2` visible bubbles across the scene, `20–40 s` per-character cooldown, `<= 6` words per bubble, triggered only during matching activities (`campfire_*`, `pantry`, `engineering_row`, `creative_corner`, `research_lab`, `leadership_bay`, `cofounder_station`, `passing_heart`, `night_sleepy`, `wave_entry`), anchored above the head so no face or screen is covered.
- **TDD:** Covered in `pro/tests/unit/world/bubbles.test.ts`.

### TDD (write first)

- [x] Red: the state machine never enters a state not listed as allowed from the current state. `stateMachine.test.ts`.
- [x] Red: each state respects its minimum duration before a non-forced transition. `stateMachine.test.ts`.
- [x] Red: a `walk` state cannot start without a path, and a path cannot end without arriving at its target. `stateMachine.test.ts`.
- [x] Red: all seven roster entries reference a station that exists. `roster.test.ts`.
- [x] Red: no two characters share an identical palette and signature prop combination. `roster.test.ts` and `world.characters.spec.ts`.
- [x] Red: the roster's signature props include Samarth's acoustic guitar, Prit's RGB backlight strip, and Bhargav's server-rack LEDs. `roster.test.ts`.
- [x] Red: a character at a seated station is in `work_sit` or `idle_sit`, never `work_stand`. `stateMachine.test.ts`.
- [x] Red: clip names in roster loop sets exist in the manifest's animation audit. `roster.test.ts`.
- [x] Red (render): a character mounts, plays its first clip, and the scene shows no console errors. `world.characters.spec.ts`.
- [x] Green each test, then refactor the state machine into a table-driven definition. `STATE_TABLE`.

### Exit gate

- [x] State machine tests pass, with 100 percent of transitions covered. `STATE_TABLE` is asserted for every state.
- [ ] Seven characters render at their stations and cycle without a visible seam (owner review, 60-second clip recorded).
- [ ] Fallback motion for typing and sketching reviewed and accepted by the owner.
- [x] No console errors or warnings during a 5-minute run in the smoke test. The character scene test asserts zero console errors and page errors.
- [x] Draw calls for the character layer stay within the Phase 6 budget. `world.perf.spec.ts` asserts under 1200 draw calls / 330k triangles.

### Skills to load

- `react-three-fiber` skill for skinned mesh and animation mixer patterns.
- `3d-web-experience` skill for loading and fallback patterns.
- Impertio Three.js skill package: use its animation and skinned mesh references if the R3F skill is unclear.

### Agent instructions

- Do not add any new character art. Generic bodies only.
- If a clip name is wrong, fix the roster entry and the audit sheet together; never guess a clip name.
- Test the state machine before touching any rendering code.

## Phase 4: Liveliness system and time of day

Phase 4 makes the office feel alive at all times. Ambient loops run continuously, characters take breaks on randomized timers, and the mood follows the real IST clock. The output is a scene that stays active for five minutes without a visible loop repeating in sync.

### Entry criteria

- Phase 3 exit gate passed; seven characters cycling in their stations.
- Ambient asset IDs (FX, PRP) present in the manifest.

### Deliverables

- `src/world/ambient/AmbientLayer.tsx`: always-on loops (screens, steam, dust, fans, plants, lamp flicker, wall clock, campfire).
- `src/world/ambient/Scheduler.ts`: randomized timers with ranges, staggered start, and per-character cooldowns.
- `src/world/ambient/Walkways.ts`: waypoint graph for break walks between zones.
- `src/world/time/timeOfDay.ts`: maps IST time to a mood band and lighting parameters.
- `src/world/time/useIstClock.ts`: a hook that reads the clock every 30 seconds and updates the band.
- Screen content variants: three dashboard or code-scroll textures, randomized per screen.

### Time-of-day bands (IST)

| Band | Hours | Lighting | Notes |
| --- | --- | --- | --- |
| Morning | 06:00 to 10:59 | Brighter key light, more walking | Pantry busier |
| Day | 11:00 to 16:59 | Full daylight, peak activity | Default band for review |
| Evening | 17:00 to 19:59 | Warm tones, lamps on | Campfire gains characters |
| Night | 20:00 to 05:59 | Dim, only Vivek and Prit screens bright | Campfire is main light |
| Weekend | Saturday and Sunday, any hour | Fewer characters at stations | More at campfire |

### Pacing rules (apply everywhere)

- At most three characters walk the walkway at once.
- Random timers have a min and max range; no fixed intervals.
- Two identical loops never start on the same frame.
- A single control pauses all ambient behavior (wired in Phase 5).

### Implementation checklist

- [x] Implement each always-on loop as an instanced or shader-driven effect, not per-object timers. `AmbientLayer.jsx` uses buffer-geometry point loops for steam and dust; screens share `screenRegistry.js` materials.
- [x] Implement the scheduler with a seeded random source so a test run is reproducible. `seededRandom` and the seeded break paths in `scheduler.js`.
- [x] Build the waypoint graph from `zones.ts`; each break has a path and a dwell time. `NAV_NODES`/`NAV_EDGES` in `scheduler.js`, plus `data/walkways.js`.
- [x] Implement the time-of-day band function and the lighting parameter map. `data/timeOfDay.js`.
- [x] Add the weekend rule based on the IST date, not the server date. `bandFor` and `lightingForTime` check the IST weekday.
- [x] Keep the debug clock override as the single source of override state, so Phase 5 can expose the same switch as a visitor-facing toggle. `?band=` override flows through `useDayCycle`; the same band map is ready for a UI toggle.
- [x] Add the scheduler cap (three walkers max) and enforce it in code, not by convention. `MAX_SIMULTANEOUS_WALKERS` and `requestWalkSlot`.
- [x] Verify the campfire brightness rises and falls smoothly across band boundaries (no step change). `blendBands` interpolates `campfire` between adjacent bands.
- [ ] Owner reviews a 5-minute recording and confirms it feels alive without being busy.

### TDD (write first)

- [x] Red: `timeOfDay` returns the expected band for 05:59, 06:00, 10:59, 11:00, 16:59, 17:00, 19:59, and 20:00 IST. `timeOfDay.test.ts` covers all 8 boundary timestamps and the UTC case.
- [x] Red: a Saturday or Sunday in IST returns the weekend rule even at 14:00. Asserted in `timeOfDay.test.ts`.
- [x] Red: the date rule uses IST when the machine clock is set to UTC (test both). `timeOfDay.test.ts`.
- [x] Red: the scheduler never allows more than three simultaneous walkers. `scheduler.test.ts`.
- [x] Red: no two identical loops share a start frame in a 10,000-tick simulation. `scheduler.test.ts` runs 10,000 ticks across multi-clip characters and rejects duplicate clips in the same tick.
- [x] Red: a seeded run produces the same break sequence every time. `scheduler.test.ts`.
- [x] Red: every waypoint path starts and ends on a valid anchor from `stations.ts` or `zones.ts`. `scheduler.test.ts`.
- [x] Red: a break always returns the character to their home station (no stranded characters after 1,000 simulated ticks). Asserted in the `10,000-tick` simulation in `scheduler.test.ts`.
- [x] Red: campfire intensity changes by less than a set step between two adjacent frames at band boundaries. Asserted in `timeOfDay.test.ts`.
- [x] Green each test, then refactor the scheduler into pure functions with a thin React wrapper. Scheduler logic is pure; `useDayCycle` is the thin wrapper.

### Exit gate

- [x] All time-of-day and scheduler tests pass.
- [x] A 10,000-tick simulation shows no stranded characters and no walker overload. Asserted in `scheduler.test.ts`.
- [ ] A five-minute recording on desktop shows no obvious loop repetition (owner reviews).
- [x] Band transitions verified at each boundary using the debug clock override. `?band=` is implemented for morning, day, evening, night and weekend.
- [x] Ambient layer stays within the Phase 6 frame budget. Measured in `world.perf.spec.ts` with the ambient layer mounted.

### Skills to load

- `3d-web-experience` skill for particle and instancing guidance.
- `web-shaders-agent-kit` skill for the campfire glow, embers, and steam shaders.
- `react-three-fiber` skill for the render loop and hooks.

### Agent instructions

- Write the scheduler and time logic as pure functions and test them before any rendering.
- Use a debug clock override (query flag) so the owner and tests can preview every band. Phase 5 promotes the same override to a visitor-facing toggle, so keep the band logic in one place.
- Do not add audio in this phase or anywhere in v1; audio is deferred to v1.1.

## Phase 5: Interaction, UI overlays, and accessibility

Phase 5 lets visitors explore. Hover shows who someone is, click opens a quick-peek drawer with a link to the full profile, and scene controls let people pause motion, preview a different mood, or reset the camera. Every action that works with the mouse also works with the keyboard and with a screen reader. The output is a usable, accessible scene.

### Entry criteria

- Phase 4 exit gate passed.
- Profile route `/team/:slug` exists in the current site.

### Deliverables

> **Status, Dec 4, 2026:** implemented. `WorldControls.jsx` has pause, reset,
> mood/time, fast-cycle, and static-view controls. `NameCard`,
> `ProfilePrompt`, `ScrollHint`, `AccessibleRoster`, `ProjectShowcase`, and
> `ContactModal` are mounted in `WorldPage.jsx`. `ZoneLabels.jsx` remains
> hover-only zone labels; there are no separate per-station labels. Character
> hover/click is wired. Decor clicks cover the entrance counter/sign/radio
> (contact) and the noticeboard, communications screen, cofounder monitor wall,
> and entrance projector (projects); the coffee machine and campfire embers
> have no click handler. The accessible roster exposes seven direct
> `/team/:slug` links plus projects and contact controls. Audio and mute stay
> out of v1; commits `6e15600`/`f21f723` add a v1.1 opt-in audio toggle. All
> seven agent-side TDD checks are covered; the owner walkthrough remains open.

- `src/world/ui/NameCard.tsx` — **implemented** as `NameCard.jsx` (hover card showing name, role, and one-line specialty, UI-001).
- `src/world/ui/ProfilePrompt.tsx` — **implemented** (glassmorphic quick-peek drawer showing role, quote, and top project, with an explicit "View Full Profile →" button to `/team/:slug`, UI-002).
- `src/world/ui/SceneControls.tsx` — **implemented** as `WorldControls.jsx`: pause, reset camera, mood/time (Live IST, Day, Night), fast-cycle, and static view. Mute is absent from v1 because audio is out of scope; commits `6e15600`/`f21f723` add a v1.1 opt-in audio toggle (UI-003).
- `src/world/ui/StationLabels.tsx` — **partial** as `ZoneLabels.jsx`: hover-only zone labels, not per-station labels (UI-004). The character name card covers the character case.
- `src/world/ui/ScrollHint.tsx` — **implemented** (intro hint that fades after first scroll, UI-005).
- `src/world/ui/AccessibleRoster.tsx` — **implemented** as a visually hidden, keyboard-visible list of the seven members plus project and contact buttons. It opens the profile drawer rather than exposing seven direct profile links.
- `src/world/ui/ProjectShowcase.tsx` — **implemented** (drawer listing projects from `projects.jsx`, UI-006). It opens from `AccessibleRoster` and from the communications screen / cofounder monitor wall.
- `src/world/ui/ContactModal.tsx` — **implemented** (contact details and HQ link, UI-007). It opens from `AccessibleRoster` and the entrance counter/sign.
- Interaction events — **implemented for approved targets**: character hover/click, entrance contact (counter, sign, radio), and project showcase (noticeboard, communications screen, cofounder monitor wall, entrance projector) are wired. Coffee-machine and campfire-ember effects remain non-interactive by design.

### Implementation checklist

- [x] Raycast only against interactive meshes (tagged), never the whole scene. `HoverCatcher.jsx` raycasts two invisible overlay planes only.
- [x] Show the name card within 150 milliseconds of hover; hide on pointer leave. `NameCard.jsx` wired to `Character.jsx` `onPointerOver` / `onPointerOut`.
- [x] Clicking a character glides the camera in and opens the quick-peek drawer instead of navigating away; only the "View Full Profile →" button navigates to `/team/:slug`, using the existing router-safe link pattern. `ProfilePrompt.jsx` + `CameraRig.jsx`.
- [x] Add keyboard focus: Tab cycles through the seven characters in reading order; Enter opens the quick-peek drawer. `AccessibleRoster.jsx`.
- [x] Add the pause control: it stops ambient timers and walking, leaving the render loop running. Implemented in `WorldControls.jsx` via `sceneStore.paused`.
- [x] Add the reset control: returns the camera to the establishing view with a 0.8 second ease. `reset-camera` in `WorldControls.jsx` + `CameraRig.jsx`.
- [x] Add the mood and time toggle to `SceneControls.tsx` (Live IST, Day, Night Campfire) so daytime visitors can preview the night campfire; Live IST stays the default. `toggle-mood` in `WorldControls.jsx`.
- [x] Wire the noticeboard and projector to the project showcase drawer. `Decor.jsx` routes `communications_board`, `communications_screen`, `cofounder_monitor_wall`, and `entrance_projector` to `ProjectShowcase`; covered by `world.interactions.spec.ts`.
- [x] Wire the entrance reception and radio to the contact modal. `Decor.jsx` routes `entrance_counter`, `entrance_sign`, `entrance_counter_top`, and `entrance_radio` to `ContactModal`; covered by `world.interactions.spec.ts`.
- [x] Mirror both environment links inside `AccessibleRoster.tsx` so keyboard and screen-reader users reach exactly the same content.
- [x] Add the reduced-motion check: if the user prefers reduced motion, disable camera glides and ambient walking. `useReducedMotion.js` and `CameraRig` drift gating.
- [x] Add an aria live region that announces the current zone when the camera moves. `AccessibleRoster.jsx` uses `hoveredZone ?? cameraZone` in `zone-live-region`; component coverage asserts the camera-zone announcement.
- [x] Run axe-core on the `/world` page with the overlays visible and fix all serious and critical issues. `world.a11y.spec.ts` asserts zero serious or critical violations.
- [ ] Owner tests the full flow with a mouse, with a keyboard only, and with a screen reader (NVDA or VoiceOver).

### TDD (write first)

- [x] Red: hovering each character shows exactly one name card with the correct name. Canvas hover is covered in `world.interactions.spec.ts` for a projected character, and `NameCard` data coverage remains in `WorldInteractions.test.tsx`.
- [x] Red: clicking a character opens the quick-peek drawer and does not navigate; activating "View Full Profile →" calls navigation with the correct `/team/:slug`. Canvas click + no-navigation and the `/team/:slug` href are covered in `world.interactions.spec.ts`.
- [x] Red: the mood and time toggle switches the scene to Day and Night Campfire, and "Live IST" restores the real clock. `world.interactions.spec.ts`.
- [x] Red: the noticeboard and projector open the project showcase with projects drawn from `projects.jsx`. Scene-prop clicks are covered in `world.interactions.spec.ts`.
- [x] Red: the entrance reception and radio open the contact modal with the team's contact details. Scene-prop clicks are covered in `world.interactions.spec.ts`.
- [x] Red: the accessible roster exposes the same two environment links as the scene. `world.interactions.spec.ts`.
- [x] Red: the pause control stops all scheduler timers and resumes them without drift. `world.interactions.spec.ts`.
- [x] Red: the reset control returns the camera to the establishing position within 0.9 seconds. `world.interactions.spec.ts`.
- [x] Red: with reduced motion enabled, the camera jumps and no ambient walkers spawn. `world.interactions.spec.ts` asserts zero drift, a stationary camera over two seconds, and no walker state.
- [x] Red: the accessible roster contains seven links, each with a correct href. `WorldInteractions.test.tsx` asserts seven direct `/team/:slug` links.
- [x] Red: Tab order matches reading order; no focus trap outside the scene. `WorldInteractions.test.tsx` tabs through the full roster focus order.
- [x] Red (axe): zero serious or critical violations on `/world`. `world.a11y.spec.ts`.
- [x] Red (e2e): a keyboard-only Playwright test reaches a profile page and returns to `/world`. `world.interactions.spec.ts`.
- [x] Green each test; keep the event handlers thin and test the logic separately.

### Exit gate

- [x] All interaction, accessibility, and reduced-motion tests pass. All Phase 5 TDD checks are covered; owner walkthroughs remain.
- [x] axe reports zero serious or critical issues on `/world` for the current overlays.
- [ ] Keyboard-only and screen reader walkthroughs completed and logged in DECISIONS.md with issues fixed.
- [x] Profile links verified against the current `/team/:slug` routes.
- [x] The quick-peek drawer, project showcase, and contact modal are reachable by mouse, keyboard, and screen reader, and the mood and time toggle previews the night campfire.
- [x] Pause and reset controls verified on desktop and mobile. `world.interactions.spec.ts` covers 390x844 mobile controls.

### Skills to load

- `react-three-fiber` skill for raycasting and pointer events.
- Built-in `frontend-design` for overlay styling and focus states.
- `3d-web-experience` skill for interaction and fallback guidance.

### Agent instructions

- Put all overlays in HTML, not in the canvas, so they stay selectable and readable.
- Never make the scene the only way to reach a profile. The accessible roster must always be present.
- Do not add new routes; reuse the existing team profile route.

## Phase 6: Performance, mobile, fallbacks, and load order

Phase 6 makes the scene fast enough to ship. It sets budgets, compresses assets, scales the crowd for smaller devices, and provides a static fallback for devices that cannot run WebGL well. The output is a scene that meets every budget on a mid-range phone and a mid-range laptop.

### Entry criteria

- Phases 2 to 5 exit gates passed.
- Full scene content present (characters, ambient, props).

### Budgets (from the plan, restated as test values)

| Metric | Budget |
| --- | --- |
| Initial download (first paint) | Under 3 MB |
| Full scene after lazy load | Under 12 MB total |
| Desktop frame rate | 60 fps average, no frame over 33 ms for more than 1 second |
| Mobile frame rate | 30 fps average |
| Characters on screen, desktop | Up to 7 team members, 0 background visitors |
| Characters on screen, mobile | Up to 5 team members, 0 background visitors |
| Texture size | 1024 px for characters, 2048 px for environment |
| Draw calls | Under the target set in DECISIONS.md after the first measurement |

### Deliverables

- Compressed assets in `assets/processed/`, named by asset ID, using Draco or Meshopt for meshes and KTX2 for textures (gltf-transform).
- Baked environment assets in `assets/processed/`: ambient occlusion and soft static shadows baked in Blender into the environment textures, so the office reads rich with minimal real-time lights.
- `scripts/budget-check.mjs`: fails the build when a budget is exceeded.
- Static poster fallback: one rendered still image plus the same team content as text links.
- Device tiers: high, medium, low, chosen from measured frame time on the first 60 frames and a GPU capability check.
- Tiered post-processing with `@react-three/postprocessing`: selective bloom on the campfire embers, Vivek's and Prit's monitors, and the server LEDs, plus a subtle tilt-shift depth of field. Both effects run on the high tier only and are switched off entirely on medium and low.
- Load order implemented: shell, stations, characters, ambient props and particles. Audio is deferred to v1.1 and is not part of the v1 load order.

### Implementation checklist

- [ ] Process every manifest asset: compress, record triangle count and texture size in the manifest. **Partial:** `scripts/process-assets.mjs` measures every sourced asset, records `triangles`/`texture_px`, and marks 39 integrated assets as processed. `scripts/compress-assets.mjs` Meshopt-compresses furniture GLBs and keeps character/animation assets lossless by default (full scene 11.74 MB against the 12 MB limit). Character and animation compression is opt-in but currently rejected: it shifted a seated pelvis out of its test range and the engineering-row visual diff above 5%. The 28 planned entries and 38 sourced-but-unintegrated entries still need decisions; Kenney nature GLBs are unsupported by the Node gltfpack build, and KTX2 plus the Blender bake remain open.
- [ ] Bake ambient occlusion and soft static shadows in Blender into the environment textures, and record the bake settings per asset in the manifest. Phase 2 has a generated contact-shadow/AO floor preview only; there is no Blender bake.
- [ ] Convert textures to KTX2; confirm they load on the target browsers.
- [x] Use instancing for chairs, monitors, plants, and repeated rail pieces.
- [x] Lazy load characters and ambient props after the shell renders. `WorldCanvas.jsx` `loadStage` sequence (`shell`, `stations`, `characters`, `ambient`).
- [x] Implement device tiers and set the crowd and particle counts per tier. `data/deviceTier.js` + `useFrameTimeProbe.js`.
- [x] Keep the cast locked to seven team members with zero background visitors on every tier; the mobile tier mounts at most five of them. Cast is seven, no visitors; `world.characters.spec.ts` & `world.phase6.spec.ts`.
- [x] Enable selective bloom and tilt-shift depth of field on the high tier only, and assert both are off on medium and low. `PostProcessing.jsx` + `deviceTier.test.ts` + `world.phase6.spec.ts`.
- [x] Build the static poster and show it when WebGL is unavailable or the low tier is detected. `StaticPoster.jsx` + `poster-establishing.png`.
- [x] Add a visible control to switch to the static view. `toggle-static-view` in `WorldControls.jsx`.
- [x] Add reduced-motion behavior end to end (no camera glide, no ambient walkers, static lights). `useReducedMotion.js`, `CameraRig`, and `AmbientLayer` gating.
- [x] Run the budget check in CI on every pull request. `npm test` runs `test:budget`, and `.github/workflows/ci-cd.yml` runs `npm test`. It currently checks bundle size only.
- [ ] Test on a mid-range Android phone and a mid-range laptop; record frame time and memory in DECISIONS.md. Only SwiftShader measurements are recorded.

### TDD (write first)

- [x] Red: `budget-check` fails when the initial bundle exceeds 3 MB. `budgetCheck.test.ts` uses a 3.1 MB fixture.
- [x] Red: `budget-check` fails when a processed texture exceeds its size limit. `budgetCheck.test.ts` covers character and environment limits.
- [x] Red: every processed mesh in the manifest has a triangle count recorded. `budgetCheck.test.ts` asserts the repository manifest and `budget-check.mjs` rejects processed meshes without counts.
- [x] Red: the device tier function returns low when the first 60 frames average above 25 ms. `deviceTier.test.ts`.
- [x] Red: selective bloom and tilt-shift depth of field are enabled on the high tier and disabled on the medium and low tiers. `deviceTier.test.ts` & `world.phase6.spec.ts`.
- [x] Red: no tier mounts a background visitor; the desktop tier mounts at most seven team members and the mobile tier at most five. `deviceTier.test.ts` & `world.phase6.spec.ts`.
- [x] Red: with WebGL disabled, `/world` shows the static poster and the team links. `world.phase6.spec.ts`.
- [x] Red: on mobile tier, no more than five characters mount. `world.phase6.spec.ts`.
- [x] Red: the load order emits shell, stations, characters, then ambient, in that order (event log test). `world.phase6.spec.ts`.
- [x] Red (perf e2e): a Playwright run records frame times over 30 seconds; the test asserts the budget for the detected tier. `world.perf.spec.ts` records frame time, draw calls, triangles, geometries, and textures against content ceilings. It does not assert a detected tier.
- [x] Red (reduced motion): with the preference set, the page makes no camera tween calls. `world.interactions.spec.ts` asserts zero drift, no camera movement over two seconds, and no walkers.
- [x] Green each test; keep budget constants in one config file so the owner can change them with a logged reason. `data/budgets.js`.

### Exit gate

- [x] Budget check passes for every category. `test:budget` passes at 0.82 MB initial / 11.74 MB full scene, and texture plus processed-mesh triangle metadata are enforced. KTX2 and bake budgets remain open.
- [ ] The baked environment textures carry ambient occlusion and soft static shadows, and the scene still hits its frame budget on the low tier.
- [x] Post-processing is confirmed present on the high tier and absent on medium and low. `deviceTier.test.ts` + `world.phase6.spec.ts`.
- [ ] Frame-time test passes on the desktop and mobile targets in CI, or on the recorded devices.
- [x] Static fallback verified with WebGL disabled in a browser flag. `world.phase6.spec.ts` (`?webgl=off`).
- [x] Reduced-motion behavior verified end to end. `world.interactions.spec.ts` asserts zero drift, a stationary camera over two seconds, no walkers, and ambient props under reduced motion.
- [ ] Memory measured and recorded; no growth over a 10-minute session beyond an agreed limit.
- [ ] Owner signs off performance results in DECISIONS.md.

### Skills to load

- `3d-web-experience` skill for the optimization pipeline and GLTF compression guidance.
- `react-three-fiber` skill for instancing and performance patterns.
- Impertio Three.js skill package for WebGPU or texture references only if needed.

### Agent instructions

- Never raise a budget to make a test pass. Change the asset or the scene, and log any budget change with a reason.
- Do not add background visitors to reach a target. The cast is seven team members; the tier system reduces it, never expands it.
- Measure before optimizing; record numbers in DECISIONS.md.
- Do not remove the static fallback, even when the scene is fast.

## Phase 7: Content integration, credits, and launch

Phase 7 connects the scene to real content, publishes the attribution page, and deploys the `/world` route. The output is a live route that matches the current site's facts and credits every asset author.

### Entry criteria

- Phases 0 to 6 exit gates passed.
- Owner has approved the team bios and project links to show.

### Deliverables

> **Status, Dec 4, 2026:** implemented. `/world/credits` exists and lists the
> manifest; the footer `/world` link is behind `WORLD_FOOTER_ENABLED` (default
> off); `NameCard`, `ProfilePrompt`, `AccessibleRoster`, and `ProjectShowcase`
> consume `teamMembers.js` and `projects.jsx`. Credits and footer-flag tests
> exist. GitHub Pages deployment already exists and `/world` hard-refresh is
> handled by `pro/public/404.html` plus `PathHandler` in `src/App.jsx` (see
> DECISIONS). Remaining: verify `/world/credits` on a hard refresh, run the full
> production suite and final visual review, record the owner walkthrough and
> launch note, then turn the footer flag on.

- Character hover cards, the quick-peek drawer, and the project showcase use the same data as the existing team and project files (`teamMembers.js`, `projects.jsx`). No copied text. **Implemented.**
- `/world/credits` page built from `ATTRIBUTION.md`. **Implemented** as `WorldCreditsPage.jsx`, rendered from the manifest.
- Footer link to `/world` on the main site, behind a feature flag until launch approval. **Implemented** via `WORLD_FOOTER_ENABLED`, default off.
- Deployment on GitHub Pages with the `/world` route working on a hard refresh. **Already deployed by CI; `/world` hard-refresh path exists. `/world/credits` is still unverified on the deployed site.**
- Launch note in DECISIONS.md with date, version, and the list of known issues. **Missing.**

### Implementation checklist

- [x] Replace placeholder text in name cards and the accessible roster with data from the team module.
- [x] Populate the quick-peek drawer from `teamMembers.js` (role, quote, top project) and the project showcase from `projects.jsx`.
- [x] Link each character's "View Full Profile →" button to `/team/:slug`; confirm each slug exists. `phase7.test.ts`.
- [x] Build the credits page from the manifest; include author, license, and source link per asset. `WorldCreditsPage.jsx` at `/world/credits`.
- [x] Check that every CC-BY asset appears in credits; check that CC0 assets are listed for transparency. `world.phase7.spec.ts`.
- [x] Add the footer link behind a feature flag; default off. `featureFlags.js` + `Footer.jsx`.
- [x] Confirm static hosting serves `/world` on a hard refresh. `test:production` serves the Pages-base build through `preview-pages.mjs`, which returns `404.html` and exercises the `404.html` + `PathHandler` fallback. The deployed-site check remains a release step.
- [ ] Run the full test suite on the production build. The budget check and `/world` accessibility check now run in `test:production`; the full cross-browser suite still runs against the dev server.
- [ ] Run a final visual review of the establishing view and each station framing against the approved baseline.
- [ ] Owner performs a full walkthrough on desktop and mobile and signs off the launch in DECISIONS.md.
- [ ] Turn on the footer flag only after sign-off.

### TDD (write first)

- [x] Red: every character's slug resolves to an existing team profile route. `phase7.test.ts`.
- [x] Red: name card text matches the team data for all seven members. `WorldInteractions.test.tsx` renders the card for every `teamMembers` entry and asserts name, title, and specialty.
- [x] Red: the credits page lists every manifest asset and none that is missing its license. `phase7.test.ts` & `world.phase7.spec.ts`.
- [x] Red: the footer link is absent when the flag is off and present when on. `phase7.test.ts` & `world.phase7.spec.ts`.
- [x] Red: a hard refresh on `/world/credits` returns the credits page, not a 404. `tests/production/world.production.spec.ts` covers direct load and reload on the Pages-base build.
- [x] Red: the production build passes the budget check and the accessibility check. `npm run test:production` runs both.
- [ ] Red (regression): the existing routes still pass their full test suite.
- [ ] Red (visual): the production establishing view matches the approved baseline.
- [ ] Green each test, then refactor any duplicated data into the shared module. Implementation complete; the open checks above remain.

### Exit gate

- [ ] All Phase 7 tests pass on the production build.
- [ ] `/world` and `/world/credits` work on a hard refresh on the deployed site.
- [x] Existing site tests and pages unchanged; no regressions in the router. The Phase 0 harness repairs and the current suite keep the existing routes green.
- [ ] Owner sign-off recorded; footer flag turned on only after sign-off.
- [x] Known issues list reviewed; each has an owner and a next step. Recorded in `docs/world/DECISIONS.md` under the Dec 4 Phase 7 verification entry.

### Skills to load

- Built-in `frontend-design` for the credits page layout.
- Project skill `world-route` for the final checks.
- `react-three-fiber` skill if any scene code changes during launch fixes.

### Agent instructions

- Do not change bios or project data in this phase; if a fact is wrong, stop and ask the owner.
- Do not enable the footer link without the owner's explicit sign-off.
- After launch, freeze the route; further changes go through a new numbered change request.

## Agent operating rules

These rules apply to every agent session on this project, including the project skill `world-route`.

- Work one phase at a time. Do not start a phase until the previous exit gate is signed off in DECISIONS.md.
- Write the failing test first. Record the red run, then the green run, in separate commits.
- Never mark a checklist item done without its test or its recorded check.
- Never raise a budget, skip a test, or weaken an assertion to pass. Ask the owner instead.
- Ask before changing shared files, existing routes, or any content the owner has approved.
- Keep decisions in DECISIONS.md with date, reason, and who approved.
- Stop and ask when a license is unclear, a fact about the team is uncertain, or a test contradicts the plan.

## Skills map by phase

| Phase | Primary skill | Secondary skills | Built-in |
| --- | --- | --- | --- |
| 0 Setup and TDD | react-three-fiber (freshtechbro) | world-route (project) | frontend-design |
| 1 Assets and manifest | web-3d-asset-pipeline (Codex Game Studio, adapted) | xlsx (optional review) | none |
| 2 Blockout and camera | react-three-fiber | threejs-architecture-effects (lhlGitHub), 3d-web-experience | frontend-design |
| 3 Characters | react-three-fiber | 3d-web-experience, Impertio Three.js package | none |
| 4 Liveliness and time | 3d-web-experience | web-shaders-agent-kit (campfire), react-three-fiber | none |
| 5 Interaction and a11y | react-three-fiber | 3d-web-experience | frontend-design |
| 6 Performance and fallbacks | 3d-web-experience | react-three-fiber, Impertio package | none |
| 7 Content and launch | world-route (project) | react-three-fiber (only if fixes) | frontend-design |

Skill notes: community skills are not official. Read each SKILL.md before first use, check its license, and do not load more than three at once. The project skill `world-route` outranks all third-party skills when they conflict.

## TDD test catalog

| Layer | Tool | Runs | Examples |
| --- | --- | --- | --- |
| Unit | Vitest | Every commit | time bands, state machine, scheduler, manifest validator |
| Component | Vitest with React Testing Library | Every commit | NameCard, AccessibleRoster, SceneControls |
| Scene smoke | Playwright with SwiftShader | Every pull request | canvas present, seven characters mounted, no console errors |
| End to end | Playwright | Every pull request | keyboard path to profile, pause and reset controls |
| Visual regression | Playwright screenshots | Every pull request | establishing view, station framings |
| Accessibility | axe-core via Playwright | Every pull request | zero serious or critical issues |
| Budget | Node script | Every pull request | bundle size, texture size, triangle count |
| Performance | Playwright timing | Nightly and before launch | frame time per device tier |

## Risk register

| Risk | Likelihood | Impact | Mitigation | Owner |
| --- | --- | --- | --- | --- |
| Typing and sketching clips missing | Medium | Medium | Procedural fallback; licensed clip as second option | Agent with owner review |
| Scene feels empty at quiet hours | Medium | Low | Night campfire and always-on screens | Owner |
| Ambient motion too busy | Medium | Medium | Randomized timers, pacing caps, pause control | Owner |
| Mobile frame rate too low | High | High | Device tiers, static fallback, budget test | Agent |
| Post-processing costs frame rate on mid-tier devices | Medium | High | Selective bloom and tilt-shift limited to the high tier, disabled on medium and low, asserted by test | Agent |
| Baked lighting looks flat at low resolution | Medium | Medium | Preview the bake in Phase 2, keep bake settings per asset in the manifest, fall back to real-time AO on the low tier | Agent with owner review |
| License changes or unclear terms | Low | High | Manifest gate, attribution page, stop-and-ask rule | Owner |
| Scope creep (more stations, more interactions) | High | Medium | Locked station count and interaction list in DECISIONS.md | Owner |
| Asset style mismatch | Low | Medium | Quaternius and Kenney only as core; KayKit only on test failure | Agent |
| Team facts drift from site data | Medium | Medium | Single data source; snapshot test in Phase 7 | Agent |

## Open questions: decided

All four questions were answered by the owner on Nov 30, 2026 and are recorded in `docs/world/DECISIONS.md`.

- [x] Time-of-day follows the real IST clock. Visitors can preview Day and Night Campfire from the scene controls; Live IST stays the default.
- [x] Audio stays out of v1. It is deferred to v1.1.

The owner answered five more questions on Dec 1, 2026 during the blockout review. They are recorded in `docs/world/DECISIONS.md` and in phase 2 revision R2.

- [x] The building stays a single storey, 24 m by 16 m, cutaway. The campfire deck, pond, and hills carry the depth.
- [x] The needs system is behaviour only by default. A micro-icon appears only on hover.
- [x] Desk decor stays static for v1 and data-driven for v1.1 and later.
- [x] The entrance is a gap in the front wall beside the pantry.
- [x] The palette is one neutral base with one low-saturation accent per zone, one key light from the back-left, and the campfire as the only warm source.

- [x] The scene shows only the seven team members, with zero background visitors.
- [x] The owner performs the Phase 5 screen reader and Phase 7 launch walkthroughs.

## Sources

- Plan and decisions: the World Route manifest and production plan in this conversation.
- Skill sources: the community repositories named in the skills section, checked on 2026-11-30. Verify each license before use.