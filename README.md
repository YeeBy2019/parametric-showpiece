# Parametric Showpiece

**A code-only parametric modeling skill for Three.js. Every vertex generated at runtime — no model files, no image textures, no HDRIs.**

[简体中文](README.zh.md) · [SKILL.md](SKILL.md) · [Sources & credits](SOURCES.md)

![A brass gimbal built entirely in code, rotating on a turntable](assets/gimbal-turntable.gif)

An agent skill that turns "make a stunning 3D thing" into a repeatable engineering pipeline. It is distilled from how a handful of the most admired code-only 3D projects on GitHub actually work — not from generic modeling advice.

The output is not a mesh. It is a runnable project: a **design contract**, a small set of **generators**, a **semantic part tree**, **substance-based materials**, a **generated light world**, and **verification evidence** that someone actually looked at the render.

## Why code-only

A downloaded `.glb` is a finished answer. A parametric model is a question you can keep asking:

- change one dimension and the whole object rebuilds, with joints, grain and UVs intact;
- a seed produces a repeatable individual, so `createSubject(id, { seed })` gives you a reproducible family, not a single asset;
- parts have names, so the scene can be exploded, inspected, attached to and animated;
- the entire model is text — diffable, reviewable, version-controllable.

The trade-off is honest: pure code does not reach the realism of a 3D scan. What it buys is zero asset dependencies, unlimited variation, and geometry whose every decision can be traced back to a parameter.

## The eight moves

| # | Move | Output |
| --- | --- | --- |
| 1 | Contract | one file with units, dimensions, substances, seed, part names |
| 2 | Morphology | a structural grammar, then a table of instances |
| 3 | Generators | grid / lathe / sweep / loft / SDF with correct normals and UVs |
| 4 | Assembly | named parts, load-bearing structure before ornament, real anchors |
| 5 | Substance | PBR values that agree on one material; textures generated at load |
| 6 | Light | a generated studio environment with something to reflect |
| 7 | Behavior | one reversible clock; only animate the physically continuous |
| 8 | Verification | turntable, close-ups, silhouette, anchor and replay checks |

Full rules live in [SKILL.md](SKILL.md) and [references/](references/).

The same eight moves on a different subject — a gothic tower whose windows all come from one two-centred arch generator:

![A gothic tower built entirely in code](assets/gothic-tower.png)

## Install

Works with Claude Code, Codex, Cursor or any host that reads a `SKILL.md`:

```bash
git clone https://github.com/YeeBy2019/parametric-showpiece.git
cp -r parametric-showpiece ~/.claude/skills/parametric-showpiece     # Claude Code
# cp -r parametric-showpiece ~/.codex/skills/parametric-showpiece    # Codex
# cp -r parametric-showpiece ~/.cursor/skills/parametric-showpiece   # Cursor
```

Then start a new session and ask for a code-only 3D model.

## Scaffold a project

```bash
node scripts/scaffold.mjs ./my-showpiece
cd my-showpiece && npm install && npm run dev
npm run verify
```

The scaffold creates a minimal Vite + Three.js project with a design contract, a generator kit, a semantic model, a studio-light renderer and a `window.__showpiece` inspection hook. It refuses to overwrite an existing directory. It does not install packages or start servers for you.

## Verify by looking, not by building

```bash
npm run dev                                             # in one terminal
node <skill-dir>/scripts/capture.mjs http://localhost:5173 --out captures
```

The capture script freezes the clock at `u = 0`, shoots the five review views, writes a `report.json` with declared parts, mesh count, triangle count and console errors, and exits non-zero when a declared part is missing from the scene.

## What it is good for

Procedural architecture and self-assembling buildings · generative creatures and animals · product-style object studies · code-only sculptures and installations · any portfolio piece where the point is that the whole thing is code.

Not for CAD or STEP parts, not for glTF asset assembly, not for flat 2D generative art.

## Repository layout

```
SKILL.md                       always-loaded router and hard rules
references/
  design-contract.md           units, dimensions, seed, part registry
  morphology.md                structural grammars and body/building plans
  geometry-generators.md       grid, lathe, sweep, loft, SDF; failure modes
  semantic-assembly.md         names, anchors, structure before ornament
  materials-and-light.md       substance-based PBR, procedural textures, studio light
  motion-and-scale.md          one clock, honest motion, quality tiers, baking
  verification.md              look at the render; gates beyond build-pass
scripts/
  scaffold.mjs                 create a starter project
  capture.mjs                  freeze the clock, shoot review views, check the part tree
SOURCES.md                     where each technique was learned, with credits
```

## Credits

This skill is a synthesis of techniques from seven open-source projects; see [SOURCES.md](SOURCES.md) for the full list and their licenses. It contains none of their code. All text here is original.

MIT licensed.
