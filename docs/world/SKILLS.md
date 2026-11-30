# World Route: Skills

Skills are reference material, not instructions to follow blindly. The project skill `world-route` outranks every third-party skill when they conflict.

Install project-level skills from the repo root:

```bash
npx skills add <owner/repo@skill> -a opencode -y --copy
```

They land in `.agents/skills/<name>/`, the install is recorded in `skills-lock.json`, and `opencode.json` registers `.agents/skills` as a skill path so opencode discovers them. Read each `SKILL.md` before the first use and check the license of the source repository.

Do not load more than three skills at a time.

---

## Project skill

| Skill | Location | Purpose |
| --- | --- | --- |
| `world-route` | `.opencode/skills/world-route/SKILL.md` | Encodes the zones, the stations, the budgets, the asset ID scheme, and the phase rules for this project. Written in Phase 0. |

This skill wins over everything else on this page.

---

## Built-in skills

| Skill | Used in | Purpose |
| --- | --- | --- |
| `frontend-design` | Phases 0, 2, 5, 7 | Page layout, overlay styling, focus states, the credits page. |

---

## Community skills

Licenses were checked against each source repository on 2026-11-30. Re-check before a phase that depends on them.

| Skill | Source | License | Phase | Purpose |
| --- | --- | --- | --- | --- |
| `react-three-fiber` | `freshtechbro/claudedesignskills@react-three-fiber` | MIT | 0, 2, 3, 4, 5, 6 | Scene graph, camera, skinned mesh, animation mixer, raycasting, render loop, instancing. Installed. |
| `3d-web-experience` | `davila7/claude-code-templates@3d-web-experience` | MIT | 2, 3, 4, 5, 6 | Scroll-driven 3D, loading and fallback patterns, particles and instancing, interaction, optimisation pipeline. |
| `threejs-architecture-effects` | `lhlgithub/threejs-architecture-effects@threejs-architecture-effects` | MIT | 2 | Procedural layout and construction ideas for the office blockout. |
| `web-shaders` | `owenob1/web-shaders-agent-kit@web-shaders` | MIT | 4 | Campfire glow, embers, and steam shaders. |
| `web-3d-asset-pipeline` | `openai/plugins@web-3d-asset-pipeline` | No license file in the source repository. Treat as reference only. | 1 | Asset sourcing and processing pipeline. Adapt for this project and strip Windows paths. Installed. |
| `threejs-impl-react-three-fiber` | `impertio-studio/three.js-claude-skill-package` | MIT | 3, 6 | Animation and skinned mesh references when the R3F skill is unclear; WebGPU or texture references if needed. |
| `xlsx` | optional | — | 1 | Only if the owner wants the manifest as a spreadsheet for review. JSON stays the source of truth. |

---

## Install commands

```bash
# Phase 2, 3, 4, 5, 6
npx skills add davila7/claude-code-templates@3d-web-experience -a opencode -y --copy
npx skills add lhlgithub/threejs-architecture-effects@threejs-architecture-effects -a opencode -y --copy

# Phase 4
npx skills add owenob1/web-shaders-agent-kit@web-shaders -a opencode -y --copy

# Phase 1
npx skills add openai/plugins@web-3d-asset-pipeline -a opencode -y --copy

# Phase 3, 6
npx skills add impertio-studio/three.js-claude-skill-package@threejs-impl-react-three-fiber -a opencode -y --copy
```

Update everything installed with:

```bash
npx skills update -p
```

---

## Skill map by phase

| Phase | Primary | Secondary | Built-in |
| --- | --- | --- | --- |
| 0 Setup and TDD | `react-three-fiber` | `world-route` | `frontend-design` |
| 1 Assets and manifest | `web-3d-asset-pipeline` | `xlsx` (optional) | — |
| 2 Blockout and camera | `react-three-fiber` | `threejs-architecture-effects`, `3d-web-experience` | `frontend-design` |
| 3 Characters | `react-three-fiber` | `3d-web-experience`, Impertio Three.js package | — |
| 4 Liveliness and time | `3d-web-experience` | `web-shaders`, `react-three-fiber` | — |
| 5 Interaction and a11y | `react-three-fiber` | `3d-web-experience` | `frontend-design` |
| 6 Performance and fallbacks | `3d-web-experience` | `react-three-fiber`, Impertio package | — |
| 7 Content and launch | `world-route` | `react-three-fiber` (only for fixes) | `frontend-design` |

---

## Notes

- Community skills are not official. Verify each license before use and record the result in `DECISIONS.md`.
- The skills registry lives at `https://skills.sh/`. Search it with `npx skills find "<query>"`.
- After adding or changing a skill, restart opencode. Skill files are read when opencode starts, not hot-reloaded.
