# The design contract

Every pure-code model needs one place where the numbers live. Without it, dimensions leak into geometry functions, a change to one part silently breaks another, and no one can tell what "1 unit" means.

## What goes in it

A contract file holds six things:

1. **Unit scale** — one explicit statement, e.g. `1 unit = 1 cm of body length`, `1 unit = 1 m of building height`. Every other number is interpreted through it.
2. **Metric dimensions** — named, grouped by part: hull length, dome radius, floor height, segment count, taper exponent.
3. **Palette** — named substances, not colors: `porcelain`, `brass`, `smoked glass`, `oak`, `linen`. Each maps to a material recipe, not a raw hex.
4. **Seed** — the single deterministic source for all variation.
5. **Part registry** — two layers: `names`, the stable labels a reviewer can point at, and `meshesPerPart`, how many drawable meshes each one compiles to.
6. **Motion budget** — the period of the single clock, even when the piece is static.

```js
// design-contract.js — the only file where magic numbers are allowed
export const CONTRACT = {
  unit: '1 unit = 1 cm of body length',
  seed: 20260404,
  dims: {
    hull:   { length: 240, rings: 56, segments: 128 },
    dome:   { radius: 38, thickness: 0.35 },
    tail:   { fins: 4, propBlades: 8 },
  },
  substances: ['porcelain', 'brass', 'glass', 'leather', 'oak'],
  parts: {
    names: ['hull', 'dome', 'portholes', 'cockpit', 'propeller', 'fins'],
    meshesPerPart: { hull: 1, dome: 1, portholes: 12, cockpit: 3, propeller: 9, fins: 4 },
  },
  motion: { periodSeconds: 20 },
};
```

## Part count, in two layers

A named part is not a mesh. A window built from a frame, a pane and a sill is **one part a viewer can point at and three meshes the renderer draws**. Record both, and make them checkable:

- `names.length` — logical parts. These carry anchors, explosion steps and documentation.
- `sum(meshesPerPart)` — drawable meshes. This is what the scene must actually contain.

A contract that claims 36 parts while the scene holds 98 meshes gives a reviewer nothing to check. `scripts/capture.mjs` prints both totals and exits non-zero when a declared name is absent from `window.__showpiece.parts`.

When a part is generated in a repetition (24 windows, 12 portholes), do not list 24 literals. Declare the count and a naming rule:

```js
naming: {
  window: 'window_L{storey}_F{face}_I{index}',
  porthole: 'porthole_{ring}_{index}',
}
```

The rule is the API. A reviewer must be able to reconstruct any name without reading the generator.

## Rules

- Geometry functions read from the contract; they never declare their own dimensions. If a generator needs a default, the default lives in the contract.
- Dimensions that share a physical relationship share one function. Adjacent roof slopes and all pagoda segments derive from the **same height/taper function** — repeating a texture per segment creates horizontal bands and loading-bar seams.
- Never scale an entire storey to change its proportions. That scales mortar joints, window openings and wood grain too. Re-run the generator with new parameters.
- The seed is passed down, not re-derived. `hash(id, seed)` gives each instance a stable private random stream (the Blender-style approach): adding a new part does not reshuffle existing ones.
- Quality tier is part of the contract, not a runtime afterthought. Store `hero / high / medium / low / crowd` segment budgets up front.

## Signs the contract is wrong

- A generator contains a literal that also appears in another generator.
- Changing one dimension requires editing more than one file.
- Two reloads of the same seed produce different geometry.
- An "individual" cannot be reproduced from `(species id, seed)` alone.
- There is no statement of what one unit means.
- The declared part count cannot be reconciled with the scene graph.

## Variation policy

Keep repeating rhythm intact and vary only what a real object would vary: tile tint, UV offset, small dimensional jitter, wear. Do not randomize joints out of alignment or give every brick a different hue. Deterministic variation with a fixed seed is what makes scrubbing, replaying and reloading stable.
