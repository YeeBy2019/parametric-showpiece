# Materials and light

Photorealism is not one magic shader. It is several systems agreeing on the same story: the geometry has thickness, the material describes a substance, the texture has a plausible origin, and the world gives reflections something to reflect.

## Materials describe substances

A surface is a **substance** with a handful of coupled physical parameters, not independent noise stacks:

| Substance | Key settings | What it buys |
| --- | --- | --- |
| Porcelain | low metalness, fine roughness variation, `clearcoat: 0.9` | soft body color, crisp glaze highlight |
| Brass | `metalness: 1`, bright / satin / dark roughness variants | different reflection widths on different parts |
| Glass | `transmission: 1`, `ior: 1.52`, real thickness + attenuation | transparent, refractive, slightly colored thick glass |
| Leather | sheen, roughness noise, quilted normal | avoids the smooth-plastic look |
| Oak | world-space noise varying along the grain, clearcoat | directional texture and lacquer reflection |

Color, roughness, metalness and normal must describe the **same** surface. Adding unrelated noise to every channel reads as plastic.

**Do not tint twice.** `material.color` multiplies the colour map. A dark green map (`#26372f`) times a dark green colour (`#25382d`) produces near-black (`#0a110d`), and no amount of corrective lighting brings it back. Keep the generated map close to neutral (`#c8d2c8`) and carry the hue in `material.color`, or set `color: 0xffffff` and paint the hue into the map. Pick exactly one place for the hue.

## Procedural textures

Generate at load time from noise and Canvas2D: wallpaper, laminate, linen weave, cable knit, leaf atlases, postcards, instrument dials, decorative atlases, stains.

- **Color maps are sRGB. Roughness, metalness and height maps are not.** Getting this wrong makes a material look washed out or unnaturally contrasty.
- Paint stains are not bump pits. A dirt layer is a color/roughness change, not a height change.
- Size detail to the surface: a three-metre pole and a fifteen-centimetre brace must not share identical UVs.
- Surface micro-detail (punctures, striae, pubescence, hexagonal ommatidia, hexagonal ommatidia normal maps) can be generated from a small deterministic function and shared across many parts.
- If transparent glass is in front of something, there must actually be something there — real geometry behind the glass gives refraction, occlusion and internal shading real content.

### UV scale is a contract, not a texture setting

The same texture on a `BoxGeometry`, a `LatheGeometry` and an `ExtrudeGeometry` produces three different stone sizes. Box maps every face to 0..1; Lathe maps profile length to v; **Extrude maps the front face in world units**. Tiling `repeat.set(8, 8)` therefore makes the courses microscopic on an extruded facade while they look right on a box tower.

Put `tileMeters` in the contract — how many metres one texture repeat covers — and have **every generator** write UVs in `worldUnits / tileMeters`:

```js
const uv = g.attributes.uv;
const pos = g.attributes.position;
for (let i = 0; i < uv.count; i++) {
  uv.setXY(i, pos.getX(i) / tileMeters, pos.getY(i) / tileMeters);
}
```

Box needs it too: its 0..1 faces must be scaled by the face's real dimensions. Keep `texture.repeat` at (1,1) and let geometry carry the scale, otherwise two material instances with different repeats silently disagree.

Signs this is wrong: the facade reads as flat colour while the towers show courses; stone block size changes between a wall and a pilaster; a texture that looked right on the generator alone vanishes on the assembled building.

## A generated studio world

Metal and glass only look expensive when the environment contains legible bright and dark structure.

- Generate a float studio environment map at runtime with a few soft areas of different direction, color temperature and apparent size (a warm key, a cool fill, a rim).
- If metal renders as flat black, suspect the environment before touching PBR parameters. Raising the map's base radiance from 0.02 to 0.1 is often the entire fix: metal has no albedo of its own, it shows what the world gives it.
- Add warm key, cool fill, warm rim and soft shadows. Keep a controlled, grounded miniature look.
- A filmic tone mapping and a modest camera angle (e.g. 34°) move the result toward product photography and away from a default editor preview.
- Do not rely on bloom to hide shape problems. Provide an inspection mode (wireframe / clipped / section) where the underlying topology remains visible.
- For interiors, bake lighting: a CPU path tracer in Web Workers with final gather and next-event estimation, storing irradiance and dominant direction **per vertex** so normal maps still shade. Reflections come from a box-projected capture. No real-time lights are needed.

## Budget and delivery

- Size textures to the surface they cover; keep an atlas for repeated small decals rather than hundreds of tiny textures.
- Use `InstancedMesh` for repeated fasteners and leaves; share one geometry for identical blades.
- Offer an "assembly wireframe" or "material IDs" debug view. A work that only reads from one camera is not finished.

## What goes wrong

High-contrast per-tile hue jumps · random UVs breaking a continuous wall · a brick photo wrapped around a smooth box · fog or bloom used to mask a crude joint · a glowing shell where emissive light leaks through un-decked openings · a smooth bright gradient masquerading as an environment.
