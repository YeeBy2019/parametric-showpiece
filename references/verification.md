# Verification: look at it

A passing `tsc`, a passing unit suite and a clean console are not evidence that the model looks right. Assertions measure numbers; people look at shapes.

## Freeze the camera before you judge

Hand-placed screenshots are not evidence: the camera drifts, the clock lands on a different frame, and two runs cannot be compared. Pin both.

`scripts/capture.mjs <url>` opens the running page, reads `window.__showpiece`, seeks the clock to `u = 0`, walks the declared view list, writes `threeQuarter / front / side / low / close` plus `report.json`, and exits non-zero on a missing part or a console error.

```bash
node <skill-dir>/scripts/capture.mjs http://localhost:5173 --out captures
```

The report records unit, declared parts, mesh count, triangle count, anchors, views and console errors — the numbers a reviewer would otherwise have to take on trust.

## Check the domain facts first

Before judging light or silhouette, check the things that make the subject *this* subject: twelve hour markers on a clock, eight legs on a spider, six strings on a guitar, two towers on a west front. A render can be beautifully lit and still be factually wrong, and a viewer notices the wrong count before they notice the material.

Write these as `invariants` in the contract and let `capture.mjs` verify the counts against registered part names. Anything a reviewer would be annoyed by should be machine-checkable. Geometry constraints answer "do the parts agree with each other"; invariants answer "is this actually the thing we promised".

## Review in three passes, not one

Six rounds of correction on a 300-part cathedral fell into three distinct classes. Run them separately; a single "does it look right" pass misses most of them.

1. **Silhouette and mass.** Grey-box materials, flat light. Is the building a building, or a facade propped up like a stage set? Walk front / three-quarter / aerial / rear. Fix proportion and volume here — no material work rescues a flat wall.
2. **Substance and light.** Still no detail. Check that stone courses are visible at the actual display size, that lit and shadowed faces separate, and that glass reads as glass. Overexposed stone looks like cardboard even with perfect geometry.
3. **Detail and scale.** Only now add tracery, figures, gargoyles and finials. Put a human-height cue (1.8 m) in frame for anything over 20 m tall; without it a 75 m spire and a 25 m one look identical on screen.

Capture each pass. The images form a record of what was actually checked, not just a final beauty shot.

## Gates that catch what tests miss

Run these before calling a model done:

1. **Render-size close-ups.** Render at the size a viewer will actually see. A 24×24 silhouette icon, a full-frame beauty shot and a macro detail are three different checks.
2. **Turntable sweep.** Capture at least front, 90°, 180° and 270°. This catches back-face culling holes, missing backs and hollow undersides that a hero camera never reveals.
3. **Silhouette diff against reference.** Compare rendered silhouettes to the reference image, but treat it as one signal — silhouette IoU reads only a fraction of meaningful cells.
4. **Anchor seam test.** Every data-side anchor resolves to a model-side anchor. Missing anchors fail silently at runtime; only a dedicated test catches it.
5. **Part coverage.** Every part named in the spec/data exists in the geometry tree, and every visible component is clickable or explodable if promised. Reconcile `names` and `meshesPerPart` with the scene — one logical part may be several meshes.
6. **Section and underside views.** Check that a clipped shell has a cap matching the plan at every height, and that roofs are not open from directly above.
7. **Replay determinism.** Seek the timeline to 0.5, backward to 0, then forward to 1. The result must match a fresh build.

## Measure the quantity the viewer sees

A real failure from a procedural-insect project: petal-like femora were asserted to have `width ≥ 3.5 × thickness` and measured 5.75 — green — yet rendered as thin plates seen edge-on, making the insect look like a pale shrimp. The quaternion fixing their orientation constrained only the long axis and left roll free. The width-to-thickness number was completely unaffected.

When writing a morphology assertion, ask: **if I revert the code to the broken version, does this assertion fail?** If not, it is not an assertion. Then ask the harder question: does this number correspond to anything a viewer can see?

## Runtime-only bugs

Type-checking and NaN checks do not catch: a component suspending an entire subtree, inline callbacks causing infinite reloads, a `legPair` that does not actually mirror, counter-intuitive `spread` semantics in a wing function, emissive light leaking through un-decked openings, memory climbing when styles are switched because geometries were not disposed.

These need a browser check with the real scene running and a memory check after repeated switches.

## Honest reporting

- State where the result is stylized, approximate or lower-poly; a pure-code reconstruction does not reach a 3D scan's realism.
- State when a single reference cannot reveal hidden sides, and what was inferred.
- Never claim a similarity percentage, museum quality, historical accuracy or universal 60 fps from one screenshot or one machine.
- Record the actual checks performed: views, turntable angles, close-ups, build command, browser version. A "passing build" line is not verification evidence.

## Pre-delivery checklist

- Contract exists and every dimension has one source.
- Same seed reproduces the same model.
- Declared part names reconcile with the scene; `meshesPerPart` totals match the mesh count.
- `capture.mjs` exits 0: no missing parts, no console errors.
- All names/anchors resolve; integration test exists.
- Five quality tiers build; crowd is one draw call per species.
- Front / three-quarter / back / underside / above all render correctly.
- Timeline reverses cleanly; shader cache key updated after edits.
- No external asset files in the repository.
- Debug/inspection view exists and shows real structure.
