---
name: world-route
description: Use when building, testing, or reviewing the /world 3D office route in this repo - encodes the zone and station layout, the asset ID scheme, the performance budgets, the phase rules, and the constraints that must not be broken. Load this before touching pro/src/world/, the /world route, or docs/world/.
---

# World Route

The `/world` route renders a scroll-driven 3D office where the seven team members work. This skill is the project contract for that route. It outranks every third-party skill when they conflict.

Read `docs/world/AGENT_RULES.md` for the operating rules and `docs/world/DECISIONS.md` for every decision and its reason. This file is the quick reference.

## The route

- `/world` is a top-level React Router route, outside the shared `Layout`, so it is a full-bleed scene with its own HTML overlay.
- It is lazy-loaded with `React.lazy`. No existing route may import Three.js.
- All overlays are HTML, never canvas content, so they stay selectable and screen-reader reachable.
- The scene is never the only path to content. The accessible roster is always present.
- Content comes from `src/data/teamMembers.js` and `src/data/projects.jsx`. Never copy text out of those files.

## Zones

Eleven zones (`server_bay` added in R2). The layout is data-driven; it lives in `src/world/data/zones.js` and is never hard-coded in a component. The world route is written in JavaScript, not TypeScript, because the repository ESLint setup has no TypeScript parser. Record that choice once in `DECISIONS.md`; do not migrate the route on your own.

| Zone | Purpose |
| --- | --- |
| `entrance` | Entry point, reception, exterior canopy signage. |
| `leadership_bay` | Rajvi's standing whiteboard bay. |
| `engineering_row` | Vivek's dual-monitor workstation. |
| `server_bay` | Bhargav's architect terminal, server racks, and cooling unit. |
| `creative_corner` | Meet's drawing desk and sketch table. |
| `communications_desk` | Samarth's stage, lectern, presentation screen, and guitar. |
| `research_lab` | Nilay's lab bench, flask, and reading nook. |
| `cofounder_station` | Prit's standing desk, home-lab rack, and RGB backlight strip. |
| `pantry` | Coffee machine, fridge, break area. |
| `campfire_lounge` | Rear deck, campfire pit, string lights, log seats. |
| `circulation` | The central corridor and table. Overlaps other zones by design. |

Zone bounds must not overlap, except the circulation zone, which is allowed to overlap by design.

## Stations

Seven stations, one per team member, plus the campfire pit. Positions, facing, posture, and occupant live in `src/world/data/stations.js`.

| Station | Occupant | Posture | Signature prop |
| --- | --- | --- | --- |
| `leadership` | Rajvi Adesara | standing | Tablet (pointing at whiteboard) |
| `engineering_a` | Vivek Khunt | seated | Headphones (dual-monitor desk) |
| `server` | Bhargav Bhagiya | seated | Server rack with status LEDs & marker |
| `creative` | Meet Parekh | seated | Drawing tablet & pen (paint-stained apron) |
| `communications` | Samarth Mehta | standing | Presentation remote & acoustic guitar |
| `research` | Nilay Dhandhukiya | standing | Lab flask (lab coat) |
| `cofounder` | Prit Vasani | standing | RGB backlight strip & rack panel |

A character at a seated station is in `work_sit` or `idle_sit`, never `work_stand`.

## Layout constants

Decided once, recorded in `DECISIONS.md`.

- Orthographic camera, 35 to 45 degrees, one value for the whole project.
- 1 unit = 1 meter.
- Walkway width at least 1.6 units, so two characters pass without overlap.
- Minimum station clearance 0.8 units around each desk.

## Asset ID scheme

`src/world/assets/manifest.json` is the single source of truth. Every asset gets one ID and one entry.

| Prefix | Category |
| --- | --- |
| `CHR-` | Character |
| `ANM-` | Animation clip |
| `FRN-` | Furniture |
| `NAT-` | Nature |
| `PRP-` | Prop |
| `ENV-` | Environment |
| `FX-` | Effect |
| `AUD-` | Audio, deferred to v1.1 |
| `UI-` | Interface overlay |

IDs are three digits: `CHR-001`, `FRN-001`, `ENV-001`.

Every entry needs: `id`, `name`, `category`, `zone`, `source_url`, `pack`, `pack_version`, `author`, `license`, `license_url`, `retrieved_on`, `files`, `triangles`, `texture_px`, `status`.

- `license` is an SPDX value. The allowed set is `CC0-1.0`, `MIT`, `CC-BY-4.0`, `Apache-2.0`. Anything else is rejected.
- `status` is `planned`, `sourced`, `processed`, or `integrated`.
- An asset with no confirmed license never enters the project. Stop and ask the owner.

Core sources: Quaternius (characters and animation), Kenney (furniture, prototype bits, nature), Poly Haven (HDRIs and textures). All CC0. KayKit is only considered if the Quaternius proportions fail the Phase 3 test.

## Scene query flags

- `?debug=1` draws the zone bounds, the camera path, and the ceiling plane.
- `?light=baked` shows the baked-lighting preview with the real-time lights dimmed to near zero.
- `?light=realtime` shows the real-time lit scene with no baked contact shadows.
- `?light=both` is the default and shows both.

## Budgets

The constants live in `pro/src/world/data/budgets.js` and nowhere else.

| Metric | Budget |
| --- | --- |
| Initial download | Under 3 MB |
| Full scene after lazy load | Under 12 MB |
| Desktop frame rate | 60 fps average, no frame over 33 ms for more than 1 second |
| Mobile frame rate | 30 fps average |
| Characters on screen, desktop | Up to 7 team members, 0 background visitors |
| Characters on screen, mobile | Up to 5 team members, 0 background visitors |
| Texture size | 1024 px characters, 2048 px environment |
| Draw calls | Target set in `DECISIONS.md` after the first measurement |
| Simultaneous walkers | At most 3 |

Never raise a budget to make a test pass. Change the asset or the scene, and log the change with a reason.

## Device tiers and post-processing

- Tiers are `high`, `medium`, `low`, chosen from the first 60 frames and a GPU capability check.
- Selective bloom and tilt-shift depth of field run on the `high` tier only. They are switched off entirely on `medium` and `low`.
- Bloom targets: the campfire embers, Vivek's and Prit's monitors, and the server LEDs.
- The tier system reduces the cast, it never expands it.

## Time of day

- Bands come from the real IST clock, UTC+5:30, no daylight saving.
- `Morning` 06:00 to 10:59. `Day` 11:00 to 16:59. `Evening` 17:00 to 19:59. `Night` 20:00 to 05:59. `Weekend` overrides on Saturday and Sunday, using the IST date, not the server date.
- The scene control mood toggle is `Live IST`, `Day`, `Night Campfire`. Live IST is the default.
- Campfire brightness changes smoothly across band boundaries, never in a step.

## Pacing rules

- At most three characters walk at once.
- Every random timer has a minimum and maximum range. No fixed intervals.
- Two identical loops never start on the same frame.
- One control pauses all ambient behaviour.

## Animation state machine

States: `idle_stand`, `idle_sit`, `work_stand`, `work_sit`, `walk`, `break_sit`, `break_stand`.

- Each state declares its allowed next states and its minimum duration.
- Cross-fades run 0.3 to 0.5 seconds.
- `walk` cannot start without a path, and a path cannot end without arriving.
- Procedural fallbacks cover typing and sketching if the clips are missing: subtle head and arm motion on the seated idle, amplitude and phase randomised per character.
- Never guess a clip name. It must exist in the manifest's animation audit.

## Testing

`npm test` runs every layer: unit, component, scene smoke, end-to-end, visual regression, accessibility, budget.

| Layer | Tool | Location |
| --- | --- | --- |
| Unit | Vitest | `pro/tests/unit/` |
| Component | Vitest plus React Testing Library | `pro/tests/component/` |
| Scene smoke, e2e, visual, a11y | Playwright | `pro/tests/world/` and `pro/tests/e2e/` |
| Budget | Node script | `pro/scripts/budget-check.mjs` |

Scene tests run in the `world-chromium` Playwright project: headless, SwiftShader, 1280x720, `deviceScaleFactor` 1. Add no second scene project.

The visual file runs in serial mode. A WebGL screenshot under SwiftShader takes 10 to 20 seconds, so parallel visual tests starve each other and time out. The scene tests also wait for the canvas to reach the viewport size before they assert, because React Three Fiber sizes the canvas one frame after mount.

Useful commands:

```bash
cd pro
npm test              # every layer
npm run test:unit     # Vitest only
npm run test:e2e      # Playwright, Chromium projects
npm run test:visual   # visual regression only
npm run test:a11y     # axe only
npm run test:budget   # budget check only
npm run lint
npm run build
```

## Phases

Work one phase at a time. Do not start a phase until the previous exit gate is signed off in `DECISIONS.md`. Write the failing test first, and record the red run and the green run in separate commits.

## Non-negotiables

- Seven team members. Zero background visitors. Audio is out of v1.
- No asset without a confirmed license.
- No budget raised to pass a test.
- No shared file, existing route, or owner-approved content changed without asking.
- The static fallback stays, even when the scene is fast.
- The accessible roster stays, always.
