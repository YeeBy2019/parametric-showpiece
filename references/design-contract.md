# The design contract

Every pure-code model needs one place where the numbers live. Without it, dimensions leak into geometry functions, a change to one part silently breaks another, and no one can tell what "1 unit" means.

## What goes in it

A contract file holds eight things:

1. **Unit scale** — one explicit statement, e.g. `1 unit = 1 cm of body length`, `1 unit = 1 m of building height`. Every other number is interpreted through it.
2. **Metric dimensions** — named, grouped by part: hull length, dome radius, floor height, segment count, taper exponent.
3. **Palette** — named substances, not colors: `porcelain`, `brass`, `smoked glass`, `oak`, `linen`. Each maps to a material recipe, not a raw hex.
4. **Seed** — the single deterministic source for all variation.
5. **Part registry** — two layers: `names`, the stable labels a reviewer can point at, and `meshesPerPart`, how many drawable meshes each one compiles to.
6. **Motion budget** — the period of the single clock, even when the piece is static.
7. **Level schedule** — every horizontal datum, for anything that stands up.
8. **Constraints** — the clearances and adjacencies that must hold.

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
  constraints: [
    (d) => ({ ok: d.dome.radius < d.hull.length * 0.4, msg: 'dome is too wide for the hull' }),
  ],
};
```

## Constraints: correct numbers that still collide

A contract guarantees each number has one source. It does not guarantee the numbers fit together. On a two-hundred-part building the dominant failure is not a wrong value — it is two correct values that overlap.

Declare the hard geometric relations as functions returning `{ ok, msg }`. The model refuses to build when one fails, and `scripts/check-contract.mjs` runs the same list without opening a browser.

```js
constraints: [
  (d) => {
    const outerC = d.portal.central.width + 2 * d.portal.frame * d.portal.central.recesses;
    const outerS = d.portal.side.width + 2 * d.portal.frame * d.portal.side.recesses;
    const gap = d.portal.spacing - outerC / 2 - outerS / 2;
    return { ok: gap >= 0.5, msg: `portal gap ${gap.toFixed(2)} m, min 0.50` };
  },
  (d) => {
    const inner = d.tower.centreX - d.tower.width / 2;
    return { ok: inner > 0, msg: `tower inner edge ${inner.toFixed(2)} m` };
  },
],
```

Write `msg` as a neutral description of what was compared, not as a description of the failure. `check-contract` and `capture` print it on success as well, so `ok rose sill overlaps the gallery` reads as a contradiction. Put the two numbers in the message; a reader should be able to see the margin without opening the code.

Write a constraint the moment you compute a clearance by hand. **If you had to think about it, it belongs in the list.** Overlap bugs are invisible in a passing build and obvious in a render — by then you have already written the geometry.

Quality tiers need the same treatment. Editing one tier's budget tends to leave the others stale, which silently breaks the promise that `hero → crowd` degrades gracefully:

```js
(d) => {
  const tiers = Object.values(d.tier);
  return {
    ok: tiers.every((t, i) => i === 0 || (
      t.eyeFacets <= tiers[i - 1].eyeFacets && t.punctures <= tiers[i - 1].punctures
    )),
    msg: 'quality tiers must decrease monotonically',
  };
}
```

In this run that constraint caught a real mistake: `hero` eye facets were reduced from 42 to 24 while `high` stayed at 30. The build refused before a single frame was rendered.

## Domain invariants: facts that must survive the build

Geometry constraints catch collisions. They do not catch a clock face with eleven hour markers, a spider with six legs, or a six-string guitar with five strings. Every subject has a handful of countable facts that define what it *is*. Write them down before modelling and make the capture gate check them.

```js
invariants: [
  { name: 'hour markers', pattern: 'clock_hourMarker{index}', count: 12 },
  { name: 'hands',        pattern: 'clock_hand{index}',        count: 3 },
  { name: 'bells',        pattern: 'clock_bell{index}',        count: 1 },
],
```

`{index}` becomes `\d+` in the matcher. Registered part names must follow the declared pattern exactly — this is why naming rules are part of the contract. A model that looks convincing but has eleven hour markers is wrong, and no amount of visual polish changes that.

Invariants belong in the contract, not in prose. If you find yourself counting parts in the render by eye, promote that count to an invariant before you continue.

## Levels: a building is a stack of heights, not a part tree

A machine is organised by parts. A building is organised by levels. Write the level schedule before placing a single window:

```js
levels: {
  plinth: 0,
  portalSpringing: 7.4,
  galleryBase: 14.2,
  roseSill: 18.85,
  roseApex: 27.95,
  corniceBase: 32,
  towerBase: 33.57,
  towerTop: 59.57,
  spireApex: 74.57,
}
```

Every component reads its height from this table; nothing computes a datum inline. When one level moves, the schedule shows which parts must follow. Check the derived entries against their dimensions:

```js
(d, c) => ({
  ok: Math.abs((c.levels.towerTop - c.levels.towerBase) - d.tower.height) < 1e-6,
  msg: `tower levels ${(c.levels.towerTop - c.levels.towerBase).toFixed(2)}, dims ${d.tower.height}`,
})
```

The first argument is `dims`, the second is the whole contract. Level checks need both.

A part tree with datums scattered across the model builder is the most common reason a building becomes impossible to change.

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
- A clearance was computed on paper and never written down.
- A datum exists only as a local variable inside the model builder.

## Variation policy

Keep repeating rhythm intact and vary only what a real object would vary: tile tint, UV offset, small dimensional jitter, wear. Do not randomize joints out of alignment or give every brick a different hue. Deterministic variation with a fixed seed is what makes scrubbing, replaying and reloading stable.
