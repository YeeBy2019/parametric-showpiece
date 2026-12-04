# Geometry generators

A convincing form has continuous outlines, continuous normals and continuous UVs. Implement a handful of genuine generators and use them everywhere; do not assemble a model out of boxes and spheres.

## The five generators

### `gridGeometry(sampler, uSteps, vSteps)`

Evaluate a 2D parameter function into a grid, then compile to `BufferGeometry` with computed normals and UVs. This is the workhorse: hulls, terrain, petals, cloth, any surface that is naturally a patch.

- Sample first (e.g. 240 longitudinal hull samples), then compile to the final mesh (56 rings × 128 segments). Separating sampling from compilation keeps the contract readable.
- Get triangle winding right once and copy that order everywhere. A prism with inward-wound side faces gets back-face culled and you end up looking at the inside of the far wall.

### `lathe(profile, axis, segments)`

Revolve a 2D section around an axis. Rings, domes, hubs, lamp housings, wheel centers.

- Use for surfaces of revolution only; for anything whose section changes along the sweep, use `sweep`.
- Cap the ends explicitly. Open caps read as hollow shells from below.

### `sweep(section, path, frame)`

Carry a section along a curve. Limbs, tubes, cables, veins, antennae.

- Use a **parallel-transport frame**, not a fixed up-vector. A fixed frame flips the section when the path turns vertical, producing a sudden twist.
- Segmented tapered tubes are the single most reusable animal/plant primitive: one function covers legs, antennae, plant stems and tail vertebrae.

### `loft(sections, heightFn)`

Pass a family of cross-sections through a shared height/taper function. Hulls, fins, blades, roof surfaces.

- Every section derives from the **same** function, otherwise the silhouette cracks.
- A lens-shaped section with real thickness beats a flat plane for fins, brackets and propeller blades. A blade with no thickness disappears edge-on.
- Cap the loft at both ends.

### `sdfMesher(field, resolution)`

Mesh a signed distance field for organic volumes that cannot be expressed as sections — sculpted heads, smooth muscle bellies, weathered stone.

- Meshing is expensive: build off the main thread (Web Worker) or bake offline.
- SDF primitives are also excellent as debug views: showing the primitives makes a complex organic form legible and reviewable.

## Openings: cut the wall, do not paste a decal

"Openings are real voids" is only true if the wall has holes. A solid box with dark quads on its face reads correctly at 30 m and fails at 3 m — the frame floats, the "hole" catches the same light as the wall, and an orbit reveals there is nothing behind it.

Build the wall as one extruded shape with holes:

```js
export function wallWithOpenings(width, height, thickness, openings) {
  const outline = new THREE.Shape();
  outline.moveTo(-width / 2, 0);
  outline.lineTo(width / 2, 0);
  outline.lineTo(width / 2, height);
  outline.lineTo(-width / 2, height);
  outline.closePath();

  for (const hole of openings) outline.holes.push(hole); // each already placed at its x/y

  return new THREE.ExtrudeGeometry(outline, { depth: thickness, bevelEnabled: false });
}
```

Rules that keep it usable:

- **One wall, one geometry.** Twelve windows means twelve holes in one shape, not twelve pasted frames.
- The hole is the *opening*, not the frame. Frames are separate thin extrusions sitting proud of the wall.
- Put glass 0.15–0.25 m behind the wall plane, so a grazing view shows depth instead of a flat dark patch.
- 24–32 segments per arch is enough at architectural distance; more just costs vertices.

Failure it prevents: openings that read as black paint, and interiors that vanish when the camera moves off-axis.

## Failure patterns worth memorizing

- `Math.pow(negative, 2.35)` is `NaN`. Tiles that overshoot the eave push `t` past 1 and an entire roof silently disappears. Clamp `t` and handle overshoot as a separate linear term.
- `BoxGeometry` assigns every face UVs of 0..1 regardless of size. A 3 m pole and a 15 cm brace get identical grain and both read as plastic. Rewrite UVs in world units before upload.
- Double-sided thin sheets: Three.js flips normals for back faces, so roughly half of grass blades or petals render dark. Fix `faceDirection` to 1.0 in `onBeforeCompile`.
- Reflection across an axis inverts winding. Flip it back on the mirrored side or flat shading lights the limb as though lit from behind.
- A clipped shell is hollow. Add a cap mesh at the plane height, matching the current cross-section, or a section view shows open sky through solid stone.

## Instancing and draw calls

Repeat parts via `InstancedMesh` (rivets, leaves, tiles, crowd members). Merge by material, not by part: six buildings in 11–18 draw calls is the difference between 120 fps and 30. Shared geometry + per-instance transforms is the default for anything that repeats more than a few times.

## Generator acceptance test

Before a generator is trusted, render it alone from front, three-quarter and directly above. Check: winding, caps, UV scale, normal continuity, and that no parameter value in the documented range produces `NaN` or a disappearing surface.
