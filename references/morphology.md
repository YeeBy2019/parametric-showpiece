# Morphology: derive the vocabulary from structure

The cheapest way to make a hundred subjects is not a better mesh generator. It is finding the regular grammar the subjects already share.

## Why this works

Insect morphology is far more regular than most people expect. The body divides into head, thorax and abdomen. The thorax carries three pairs of legs and two pairs of wings. Appendages are segmented tapered tubes. Wing membranes are supported by radiating veins. Once that grammar is parameterized, adding a species means writing a **description of its dimensions and colors** — not buying or sculpting another model.

The same move works elsewhere:

| Subject family | Structural grammar |
| --- | --- |
| Insects | head / thorax / abdomen, 3 leg pairs, 2 wing pairs, segmented tubes, radiating veins |
| Buildings | foundation / frame / masonry / deck / upper frame / brackets / eaves / roof / ornament |
| Quadrupeds | spine chain, four limb pairs, ribcage, skull, tail — with body plans paws / hooves / birds / swimmers / snakes |
| Machines | housing / rotating elements / mounts / fasteners / interface surfaces |
| Plants | branching skeleton, taper rules, leaf attachment, growth direction |

## Build the kit once, then describe instances

Separate **the kit** from **the descriptions**:

- `kit.ts` — the shared modelling toolkit every instance imports (tapers, tubes, plates, surface detail, compound-eye normal maps, wing venation).
- `<id>.ts` — one file per species/model, exporting `build<Name>(): Model`.
- `registry` — discovers builders by filename convention (`import.meta.glob`, filename = id), so dropping in a new file registers it automatically and no existing code changes.
- `data/<id>` — the prose/dimensions/colors record, keyed by the same id.

One id must match in all places. Add a test that fails when a data record has no builder, and when a named anchor in the data is absent from the model.

## Body plans beat per-species code

For animals, group species by **body plan** first (paws, hooves, birds, swimmers, snakes, spiders, hoppers). Each plan defines the skeleton, gait family and attachment points; a species supplies proportions, coat and actions. A hundred variants then come from a few plans, five quality tiers and seeded individuals.

For architecture, the plan is the assembly order: foundation → load-bearing frame → masonry courses → floor/deck → upper frame/walls → brackets/eaves/tiles → ornament. Distinguish a structural floor from a late-installed decorative roof so upper levels never float.

## Seeded individuals

`createSpecies(id, { seed, quality, variant, sex, age })` — the seed picks a repeatable individual with its own size, proportions and coat. Builds are cached by the whole option tuple, so a crowd of 100 from 6 seeds builds 6 times, not 100.

## The morphology-to-parameter checklist

Before writing geometry, answer on paper:

1. What are the 3–8 large parts, and how are they connected?
2. Which parts repeat, and by what rule (count, spacing, taper)?
3. Which dimensions are shared across parts (one function, one source)?
4. What is load-bearing or structurally prior, and what is ornament?
5. Which parts must be named so data can point at them later?
6. What varies between individuals, and what stays constant?

If you cannot answer 1–5, you are about to build a lump of primitives.
