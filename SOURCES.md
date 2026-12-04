# Sources and credits

This skill is a **methodology synthesis**. It contains none of the source projects' code, assets or text. Each project below was read to extract a reusable decision rule; the rules were then rewritten in this skill's own words.

| Project | Star* | What was learned |
| --- | --- | --- |
| [img2threejs/img2threejs](https://github.com/img2threejs/img2threejs) | 22.6k | Spec-first, pass-gated generation; fail-closed validation; render-vs-reference review; deterministic gates before visual judgment. |
| [xr843/insect-world](https://github.com/xr843/insect-world) | 815 | Structural morphology as a repeatable grammar; `kit.ts` + one builder per instance; anchors as the single coupling point; "assertions measure numbers, people look at shapes"; honest frequency compression; lazy per-instance modules. |
| [lhlGitHub/threejs-architecture-effects](https://github.com/lhlGitHub/threejs-architecture-effects) | 787 | Reversible assembly timeline on one `u`; structure before ornament; openings as real voids; shared height function and continuous UVs; no fog/bloom to hide joints; deterministic seeded variation. |
| [alexanderperrin/threejs-ballooning](https://github.com/alexanderperrin/threejs-ballooning) | 560 | Buffer geometry merging, procedural terrain and shadow-mapping research. |
| [achrefelouafi/BuildingGeneratorThreeJS](https://github.com/achrefelouafi/BuildingGeneratorThreeJS) | 385 | Reverse-engineering a 592-node node graph into a placement algorithm; Blender-style `hash(id, seed)`; instanced asset kit; live parameter sliders. |
| [Leonxlnx/room-at-dawn](https://github.com/Leonxlnx/room-at-dawn) | 117 | CPU path-traced baked lighting stored per vertex; wind as a pure function of time; jittered sub-frame film rendering; HDR10/SDR delivery. |
| [majidmanzarpour/threejs-procedural-animals](https://github.com/majidmanzarpour/threejs-procedural-animals) | 77 | SDF → mesh → rig → dual-quaternion skin → covering → IK; body plans and seeded individuals; five quality tiers; Web Worker builds and offline baking. |
| [zhulin025/Vibe-submarine](https://github.com/zhulin025/Vibe-submarine) | 18 | Metric design contract; four general generators (`gridGeometry`, `latheZ`, `sweepTube`, `finLoft`); substance-based PBR; generated float studio environment; instancing; inspection mode. |

\* Star counts observed 2026-12-04. Counts change.

All eight projects are MIT-licensed except img2threejs (Apache-2.0). Thanks to their authors for publishing the decisions, not just the results.

## Local reference checkouts

Full clones of the projects studied are kept outside this repository at `D:\GithubSth\cad-set\refs-community\` for research only. They are not redistributed with this skill.
