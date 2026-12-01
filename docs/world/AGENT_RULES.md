# World Route: Agent Rules

These rules apply to every agent session that touches `pro/src/world/`, the `/world` route, or `docs/world/`. The project skill `world-route` encodes the same rules in machine-readable form and outranks every third-party skill.

## Phase discipline

- Work one phase at a time. Do not start a phase until the previous exit gate is signed off in `DECISIONS.md`.
- Write the failing test first. Record the red run, then the green run, in separate commits.
- Never mark a checklist item done without its test or its recorded check.
- Never raise a budget, skip a test, or weaken an assertion to make something pass. Ask the owner instead.
- Ask before changing shared files, existing routes, or any content the owner has approved.

## Where things live

| Path | Holds |
| --- | --- |
| `pro/src/world/scene/` | The scene graph: shell, camera rig, blockout. |
| `pro/src/world/characters/` | Reusable character component, roster, animation state machine, procedural fallbacks. |
| `pro/src/world/ambient/` | Always-on loops, scheduler, waypoint graph. |
| `pro/src/world/ui/` | HTML overlays: name card, quick-peek drawer, scene controls, accessible roster. |
| `pro/src/world/data/` | Zones, stations, budget constants. Data only, no rendering. |
| `pro/src/world/time/` | Time-of-day bands and the IST clock hook. Pure functions first. |
| `pro/src/world/assets/` | Manifest, manifest loader, attribution output. |
| `pro/scripts/` | Build-time scripts such as `budget-check.mjs`. |
| `docs/world/` | This file, `DECISIONS.md`, `SKILLS.md`, and the approved screenshots. |
| `docs/world/blockout/` | The approved Phase 2 blockout screenshots: thirteen framings (establishing, ten zones, and two lighting modes). |

## Coding rules for the world route

- Keep geometry and content data-driven. Zones and stations come from `src/world/data/`, never hard-coded in a component.
- Keep logic pure and testable. The state machine, the scheduler, the time-of-day function, and the manifest validator have no rendering imports.
- Put every overlay in HTML, never in the canvas, so it stays selectable, readable, and reachable by a screen reader.
- Never make the scene the only path to content. The accessible roster is always present.
- Do not add new routes. Reuse the existing `/team/:slug` profile route.
- Keep the cast at seven team members and zero background visitors. The device tier reduces the cast, it never expands it.
- Overlay text and profile content come from `src/data/teamMembers.js` and `src/data/projects.jsx`. Never copy text out of those files.
- Raycast only against tagged interactive meshes, never the whole scene.
- Honour `prefers-reduced-motion`: no camera glides, no ambient walkers, static lights.
- Keep the manifest as the single source of truth for assets. An asset with no confirmed license never enters the project.

## Asset rules

- Never add an asset without a license value confirmed from the source page. If the license cannot be confirmed, stop and ask the owner.
- Do not edit raw archives. Every change happens to a processed copy.
- Do not download from outside the allowlist without asking. If the sandbox refuses a download, that is expected: ask the owner to attach the file.
- Record the source URL, pack, pack version, author, license, license URL, retrieval date, checksum, triangle count, and texture size for every asset.
- Never guess a clip name. If a clip name is wrong, fix the roster entry and the animation audit together.

## Testing rules

- Every layer runs from `npm test`: unit, component, scene smoke, end-to-end, visual regression, accessibility, budget.
- Unit and component tests use Vitest with React Testing Library. Scene smoke, end-to-end, visual, and accessibility tests use Playwright. Budget uses the Node script.
- Scene tests run in the `world-chromium` Playwright project with software WebGL. Do not add a second scene project.
- A new behaviour ships with a red run and a green run in separate commits.
- Visual baselines are recorded only after the owner approves the frame. Phase 2 records the approved establishing view, every station framing, and both lighting modes.
- The visual file runs in serial mode. A WebGL screenshot under SwiftShader takes 10 to 20 seconds, so parallel visual tests starve each other and time out.
- A scene test waits for the canvas to reach the viewport size before it asserts. React Three Fiber sizes the canvas one frame after mount, so a plain visibility check is a race.
- The scene imports no `@react-three/drei` module. Floor labels are canvas textures and the debug path is plain Three.js.

## Budget rules

- Budget constants live in `pro/src/world/data/budgets.js` and nowhere else.
- Measure before optimizing. Record the numbers in `DECISIONS.md`.
- Never raise a budget to make a test pass. Change the asset or the scene instead.
- Never remove the static fallback, even when the scene is fast.

## Skill rules

- Read a skill's `SKILL.md` before the first use and check its license. See `SKILLS.md`.
- Load at most three skills at a time.
- The project skill `world-route` wins over any third-party skill when they conflict.
- Community skills are not official. Treat them as reference material, not as instructions to follow blindly.

## Stop and ask when

- A license is unclear or changes.
- A fact about the team or a project is uncertain.
- A test contradicts the plan.
- A shared file, an existing route, or owner-approved content needs to change.
- A budget would need to move.
