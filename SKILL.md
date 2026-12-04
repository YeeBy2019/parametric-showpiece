---
name: parametric-showpiece
description: Build a gallery-grade, code-only parametric 3D showpiece in Three.js — no model files, no image textures, no HDRIs, every vertex generated at runtime. Use for procedural sculptures, self-assembling architecture, generative creatures, product-style object studies and any "built entirely in code" 3D work that should look like it came from a studio. Triggers: 参数化建模、程序化几何、纯代码 3D、代码生成场景、程序化建筑、程序化生物、parametric art、procedural modeling、code-only 3D、self-assembling scene. Not for CAD/STEP parts, not for glTF asset assembly, and not for flat 2D generative art.
license: MIT
metadata:
  version: "1.0.0"
  requires: "Node.js 20+, WebGL2 or WebGPU browser. No API keys, no external assets."
---

# Parametric Showpiece

A work built entirely from parameters should look **less** like a stack of primitives and **more** like something a studio made. The difference is not one clever shader — it is eight decisions that agree with each other.

Resolve `<skill-dir>` from the path of the loaded `SKILL.md`. Never mix files from two installs of this skill.

## Core promise

Every deliverable is a runnable Three.js project in which the model is **derived**, never loaded:

- one **design contract** holds dimensions, units, palette, seed and module map;
- a small set of **generators** turns parameters into continuous surfaces with correct normals and UVs;
- parts are **named and anchored**, so the scene can be inspected, exploded and animated;
- materials describe **substances**, and light is a **generated world** that gives them something to reflect;
- quality is **tiered** so the same model scales from hero close-up to crowd;
- verification **looks at the render**, not only at a passing build.

If the output needs a `.glb`, `.gltf`, `.hdr`, `.png` or any downloaded asset to exist, it is not a showpiece in this sense. Say so instead of quietly adding one.

## When not to use

Refuse in one sentence and name the right tool. Do not stretch this skill to cover the request.

| Request | Response |
| --- | --- |
| STEP / IGES / SolidWorks / Fusion parts, drawings, tolerances, G-code | "This builds code-only visual models; it cannot produce manufacturable CAD. STEP export needs a CAD kernel such as OpenCascade." |
| Loading, optimizing or assembling `.glb` / `.gltf` assets | "That is asset assembly, not generation — use the three.js GLTFLoader directly." |
| Flat 2D generative art, plotter drawings, posters | "This stops at 3D geometry — use canvas, p5.js or a plotter toolchain." |
| Photoreal match to one supplied photograph | "Code-only geometry can approximate the structure; it will not match the photo. Say so before starting." |

The dangerous overlap is the phrase **参数化建模 / parametric modeling**: a CAD request often uses exactly those words. If the request also mentions STEP, IGES, SolidWorks, Fusion, tolerances or manufacturability, treat it as CAD and refuse, even when it says "parametric".

## The eight moves

| # | Move | Question it answers |
| --- | --- | --- |
| 1 | Contract | What are the numbers, and where do they live? |
| 2 | Morphology | What is the subject made of, structurally? |
| 3 | Generators | Which five functions can build all of it? |
| 4 | Assembly | Which parts are real, named, and load-bearing? |
| 5 | Substance | What is each surface *made of*? |
| 6 | Light | What world is it reflecting? |
| 7 | Behavior | What moves, and on which clock? |
| 8 | Verification | Does it actually look right? |

### 1. Write the contract before any geometry

Centralize metric dimensions, unit scale, palette, seed and the part registry in one file. Downstream code consumes the contract; it never invents a number. One unit should mean a stated real quantity (1 unit = 1 cm of body length, 1 unit = 1 m of building height).

Then add the two things a list of numbers cannot express. A **level schedule** for anything that stands up: every horizontal datum in one table, so no height is computed inline. And a **constraint list** for the clearances you worked out by hand — two correct dimensions can still overlap, and the build should refuse rather than render the collision. `node <skill-dir>/scripts/check-contract.mjs <path>` runs the list without a browser.

Read [references/design-contract.md](references/design-contract.md) when authoring or reviewing the contract.

### 2. Derive the shape vocabulary from structure

Insects divide into head / thorax / abdomen, three leg pairs, two wing pairs, segmented tapered tubes, radiating veins. Buildings divide into foundation / frame / masonry / deck / roof / ornament. Once those structures are parameterized, a new subject is a **table of dimensions and colors**, not a new modelling algorithm.

Read [references/morphology.md](references/morphology.md) before designing the part tree.

### 3. Build generators, not a pile of primitives

A convincing form comes from continuous surfaces with continuous normals and UVs. Implement only the generators the subject needs — usually some combination of:

- `lathe` — a profile revolved around an axis (rings, domes, hubs);
- `sweep` — a section along a curve with a parallel-transport frame (tubes, limbs, cables);
- `loft` — a family of cross-sections through a height function (hulls, fins, blades);
- `grid` — a 2D sampled parameter grid compiled to `BufferGeometry` with normals and UVs;
- `sdf` — a signed field meshed for organic volumes that cannot be described by sections.

A few generators used everywhere beat forty one-off shapes. Read [references/geometry-generators.md](references/geometry-generators.md).

### 4. Assemble semantically, structure before ornament

Every part gets a stable name. Declare the tree in two layers: `names` — what a reader can point at — and `meshesPerPart` — how many meshes each one compiles to. A window built from a frame, a pane and a sill is **one named part and three meshes**. Report both totals; a contract that claims 36 parts while the scene holds 98 meshes cannot be checked. Anchors are the single coupling point between geometry and data — a hotspot, lesson step or attachment that names a missing anchor must **fail loudly**, never disappear silently. Lay the load-bearing structure first; ornament installs last. Openings are real voids, not dark decals — cut them into the wall geometry with `wallWithOpenings` ([references/geometry-generators.md](references/geometry-generators.md#openings-cut-the-wall-do-not-paste-a-decal)), and put the glass behind the wall plane. Where several layers share a contour (opening, rim, glass), they share the same UV outline so they cannot drift.

Read [references/semantic-assembly.md](references/semantic-assembly.md).

### 5. Materials describe substances

Metalness, roughness, clearcoat, transmission, IOR, thickness and normal detail must agree on **one substance** — brass is brass in every channel. Generate textures at load time from noise and Canvas2D; keep color maps sRGB and data maps linear. Colored noise stacked on every channel reads as plastic.

Read [references/materials-and-light.md](references/materials-and-light.md).

### 6. Light is part of the model

Metal and glass only look expensive when the world contains legible bright and dark structure. Generate a float studio environment with a few soft areas of different direction and temperature, then add a restrained key / fill / rim setup. Do not use bloom or fog to hide a rough joint — switch to a wireframe inspection mode and check that the underlying structure still reads.

Read [references/materials-and-light.md](references/materials-and-light.md) for the lighting rules.

### 7. If it moves, one clock drives it

Give every moving part a start, a duration and a travel, all driven by a single normalized `u ∈ [0,1]`. Seeking backward, pausing and replaying must be deterministic, and color and shadow shaders must share the same displacement so unfinished parts do not cast early shadows. Animate only what is physically continuous: wing expansion at emergence is continuous; a caterpillar turning into a butterfly is not. Compress biologically real frequencies honestly — log-map them into a visible range, keep the real value in the data, and state the compression.

Read [references/motion-and-scale.md](references/motion-and-scale.md).

### 8. Verify by looking

A passing build is not a visual test. Check silhouette, three-quarter and underside views; sweep a turntable for backface-culling holes; verify that anchors resolve; render close-ups at actual display size. Remember: assertions measure numbers, people look at shapes — a dimension assertion can pass while the object renders as a pale shrimp. Add an audit that measures the quantity the viewer actually sees.

Run `node <skill-dir>/scripts/capture.mjs <url>` — it freezes the clock at u = 0, shoots the five review views, writes `report.json`, and exits non-zero when a declared part is missing from the scene or the console reports an error.

Read [references/verification.md](references/verification.md).

## Choose the starting point

- **New work:** run `node <skill-dir>/scripts/scaffold.mjs <project-dir>`, then read the generated contract and generators. The script refuses an existing destination; it does not install packages or start services.
- **Existing work:** inspect the contract, generators, part tree, material definitions, light rig and verification setup before editing. Preserve its recognizable silhouette and interactions unless asked to change them. Never scaffold over it.
- **Reference images:** treat them as reference only. Identify structural stages and proportions. Do not paste screenshots onto planes or promise a similarity percentage you cannot measure.

## Non-negotiables

- No downloaded models, textures, HDRIs, sprite sheets or animation clips. If the user supplies one and it is essential, record its origin and license and say the result is no longer code-only.
- Deterministic seeding: the same contract and seed must produce the same model on every reload.
- Names and anchors are stable. Renaming a part is an API change.
- Quality tiers exist from the start: `hero → high → medium → low → crowd`, with instancing or baked variants for the lower tiers.
- Never hide geometry defects with fog, bloom or excessive brightness.
- Do not put research notes, failure logs or development process in the README. Those belong in a project log. The README is a showcase for readers.

## What goes wrong

Mapping a screenshot onto a plane · scaling a whole storey instead of laying courses · alpha-fading walls into existence · color and shadow shaders that disagree · upper floors with no supporting deck · random UVs breaking a continuous wall · a `Math.pow(negative, 2.35)` NaN silently deleting a roof · missing anchors that fail silently · wing frequencies driven at their real 230 Hz and aliasing into slow backward drift · a walk cycle on a turntable reading as a treadmill · claiming photorealism from one front view.

## Report

Deliver runnable source, startup and build commands, the design contract, a short account of the generators used, the verification evidence actually observed (views, turntable, close-ups), and the remaining limitations. State plainly where the result is stylized or approximate.
