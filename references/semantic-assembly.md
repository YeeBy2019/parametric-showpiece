# Semantic assembly

A model you can only look at is a render. A model whose parts are named, anchored and independently addressable is an asset — it can be inspected, exploded, lit, animated and reasoned about by code.

## Names are the API

Every real part gets a stable name and is exposed through a named map:

```js
{
  object: group,                 // add to scene; do not transform it yourself
  parts: { hull, dome, portholes, cockpit, propeller, fins },
  anchors: { mouth, head, back, seat },
  motion: { rotors: [r0, r1, r2] },
}
```

- Renaming a part is a breaking change. Data files, hot spots, camera presets and tests all refer to names.
- Expose `motionAffordances` and metadata for agents and tools, so a consumer can discover what can rotate or attach without reading the geometry source.

## Anchors: one coupling point

Anchors are the only bridge between geometry and everything else (data records, lesson steps, attachments).

- Every `hotspot.anchor` in data must resolve against the model's `anchors`.
- A missing anchor must **fail loudly** — ideally a dedicated integration test. Silent disappearance is the worst failure mode: no page error, both sides' own tests pass, and the feature simply is not there.
- Define a test that intentionally reverts a known bug and confirms the assertion fails. If it still passes, it is not an assertion.

## Structure before ornament

Assembly order for architecture: foundation → load-bearing frame → masonry courses → floor/deck → upper frame/walls → brackets/eaves/tiles → ornament.

- Openings are real voids with real jambs, not dark decals on a solid wall.
- Column bases sit on foundations or decks. Beams meet capitals. Purlins, rafters and brackets carry the roof. A timber cage must not hover above finished masonry.
- Separate load-bearing structure from late ornament. Flying eaves may install later; upper walls still need a solid deck.
- Check the back and the soffit, not only the hero camera.

## Shared contours across layers

Where several materials meet at one edge — an opening, its brass rim and the bulged glass — they should share the **same UV outline** from the hull generator. Three separately authored contours drift apart under any dimension change. One contour, three materials.

## Exploded view must be structural, not cosmetic

If a README shows an "explode parts" control, the parts must genuinely be separate components in the construction tree, not slices of one mesh. The explode view is a strong proof that the model is parametric: it reveals that the object is an assembly of named decisions.

## Attachments and motion roles

Keep rigid roles out of smooth skinning. An animal's mouth, head, back and a horse's seat/stirrups are attachment points, not skinned vertices. Clean up with an explicit `dispose()` that frees geometries, materials, textures and render targets.
