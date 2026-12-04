# Motion and scale

## One clock, reversible

For assembly animations and any staged transformation:

- Store `start`, `duration` and `travel` per vertex or per part.
- Drive everything from a single normalized `u ∈ [0,1]`. Color shaders and shadow-depth materials use the **same** displacement, otherwise unfinished parts cast shadows early.
- Every vertex of a part uses the same time so it lands as a rigid body and does not warp.
- Seeking backward, pausing and replaying must be deterministic and correct. The last part's `start + duration` must not exceed 1.
- Update `customProgramCacheKey` after any shader edit, or Three.js reuses the old program.
- Unstarted parts `discard`; parts under construction stay opaque. Do not alpha-fade walls into existence.
- Large members settle first, small pieces follow. A little landing read as weight, not a spring toy. Ornament must not land before the deck that supports it.

## Animate only what is physically continuous

- Wing expansion at emergence is continuous: a crumpled pad inflates under haemolymph pressure, then hardens. That animation is honest.
- A caterpillar becoming a butterfly is **not** a continuous deformation (tissue histolysis plus imaginal discs). A smooth morph would look good and be wrong. Use discrete stage models.
- A walk cycle on a stationary turntable reads as a treadmill, not walking. Either move the ground or do not animate the gait. Hovering is genuinely stationary, so hovering with a wingbeat is fine.
- Idle postural adjustments (about 1.7°, six legs phase-offset by attachment) give a static model life without implying locomotion.

## Frequency compression, stated openly

Real insect wingbeats — honeybee ~230 Hz, hoverfly ~200 Hz — alias badly on a 60 fps display (Nyquist limit ~30 Hz): the wings appear to drift slowly backward. Map them logarithmically into a visible 4–12 Hz range, **preserve the ordering between species**, and keep the real values plus the compression function in the data table. Say plainly that the displayed frequency is compressed.

## Quality tiers

| Tier | Vertices | Use |
| --- | --- | --- |
| `hero` | 110–130k | cinematic close-ups |
| `high` | 65–80k | primary subject |
| `medium` | 25–32k | mid distance, phones |
| `low` | 11–15k | groups of 10–20 |
| `crowd` | 5–8k | crowds of 100, one draw call |

- Cache builds by `(species, seed, quality, variant)`; six seeds for a hundred animals build six times.
- Build in a Web Worker by default, with a fallback to the calling thread.
- Bake individuals offline into a binary file for ~20 ms loads; keep the runtime generator as the authority.
- Split species/district modules and load them on demand; evict GPU resources with an LRU policy. A desktop post-processing chain can be a lazy chunk phones never download.
- For film output, render jittered sub-frames and average them for AA, thin-lens DOF and a 180° shutter, then encode HDR10 and SDR masters. Wind and other motion must be pure functions of time so offline frames can sample any shutter instant.
