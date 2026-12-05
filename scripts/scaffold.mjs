#!/usr/bin/env node
// Scaffold a minimal code-only Three.js showpiece. Refuses an existing destination.
import fs from 'node:fs';
import path from 'node:path';

const dest = process.argv[2];
if (!dest) {
  console.error('Usage: node scaffold.mjs <new-project-directory>');
  process.exit(2);
}
const root = path.resolve(dest);
if (fs.existsSync(root)) {
  console.error(`Refusing to overwrite existing directory: ${root}`);
  process.exit(3);
}

const files = {
  'package.json': JSON.stringify({
    name: path.basename(root),
    private: true,
    type: 'module',
    scripts: {
      dev: 'vite',
      build: 'vite build',
      verify: 'node scripts/audit.mjs .',
      check: 'node scripts/check-contract.mjs src/design-contract.js',
    },
    dependencies: { three: '^0.180.0' },
    devDependencies: { vite: '^7.0.0' },
  }, null, 2) + '\n',

  'index.html': `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><title>Showpiece</title><link rel="icon" href="data:,">
<style>html,body{margin:0;height:100%;overflow:hidden;background:#101317}canvas{display:block}</style>
</head><body><script type="module" src="/src/main.js"></script></body></html>
`,

  'src/design-contract.js': `// Step 1 — Contract. The ONLY file where magic numbers are allowed.
export const CONTRACT = {
  unit: '1 unit = 1 meter',
  seed: 20260404,

  dims: {
    body: { radius: 1, height: 2, rings: 24, segments: 48 },
  },

  substances: ['brass', 'porcelain'],

  // Parts are declared in two layers so the count can be checked against the scene:
  // names = what a reader can point at; meshesPerPart = how many meshes each compiles to.
  parts: {
    names: ['body'],
    meshesPerPart: { body: 1 },
  },
  anchors: {},

  levels: { base: 0, top: 2 },

  // Countable facts that define the subject. capture.mjs checks these.
  invariants: [
    { name: 'body parts', pattern: 'body', count: 1 },
  ],

  motion: { periodSeconds: 12 },

  // Clearances and adjacencies that must hold. buildModel() refuses to run when one fails.
  constraints: [
    (d) => ({ ok: d.body.height > 0, msg: 'body height ' + d.body.height + ' m' }),
  ],
};
`,

  'src/mesh-kit.js': `import * as THREE from 'three';
// gridGeometry: sample a 2D function into a BufferGeometry with normals + UVs.
export function gridGeometry(sample, uSteps, vSteps) {
  const pos = [], uv = [], idx = [];
  for (let j = 0; j <= vSteps; j++) {
    for (let i = 0; i <= uSteps; i++) {
      const u = i / uSteps, v = j / vSteps;
      const p = sample(u, v);
      pos.push(p.x, p.y, p.z); uv.push(u, v);
    }
  }
  const row = uSteps + 1;
  for (let j = 0; j < vSteps; j++) {
    for (let i = 0; i < uSteps; i++) {
      const a = j * row + i, b = a + 1, c = a + row, d = c + 1;
      idx.push(a, c, b, b, c, d);
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals();
  return g;
}
// Deterministic per-part random stream: adding a part never reshuffles others.
export function seeded(id, seed) {
  let h = (seed >>> 0) ^ 0x9e3779b9;
  for (const c of String(id)) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { h = Math.imul(h ^ (h >>> 15), 2246822507) >>> 0; return h / 4294967296; };
}
`,

  'src/model.js': `import * as THREE from 'three';
import { CONTRACT } from './design-contract.js';
import { gridGeometry } from './mesh-kit.js';

// One generator, driven by the contract. No numbers invented here.
export function buildModel() {
  for (const c of CONTRACT.constraints ?? []) {
    const r = c(CONTRACT.dims, CONTRACT);
    if (!r.ok) throw new Error('Constraint failed: ' + r.msg);
  }
  const { body } = CONTRACT.dims;
  const group = new THREE.Group();
  const geo = gridGeometry((u, v) => {
    const a = u * Math.PI * 2, y = v * body.height;
    const r = body.radius * (1 - 0.25 * v);
    return new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r);
  }, body.segments, body.rings);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({
    color: 0xb08d57, metalness: 1, roughness: 0.35,
  }));
  mesh.name = 'body';
  group.add(mesh);
  return { object: group, parts: { body: mesh }, anchors: {} };
}

// Step 7 — one clock. Drive every moving part from u in [0,1); an empty body
// means the piece is static, which is a valid answer.
export function applyMotion(model, u) {}
`,

  'src/main.js': `import * as THREE from 'three';
import { CONTRACT } from './design-contract.js';
import { buildModel, applyMotion } from './model.js';

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x101317);
const camera = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, 0.1, 100);
camera.position.set(3, 2.2, 4);
camera.lookAt(0, 1, 0);
scene.add(new THREE.HemisphereLight(0xdde6f2, 0x5a5348, 1.2));
const key = new THREE.DirectionalLight(0xfff3e4, 2.4);
key.position.set(4, 8, 5); scene.add(key);

const model = buildModel();
scene.add(model.object);

// Review views. capture.mjs drives these so verification is reproducible.
const VIEWS = {
  threeQuarter: [3, 2.2, 4],
  front: [0, 1.2, 5.2],
  side: [5.2, 1.2, 0],
  low: [2.6, 0.5, 3.4],
  close: [1.4, 1.8, 1.8],
};

const clock = new THREE.Clock();
const state = { paused: false, u: 0 };

renderer.setAnimationLoop(() => {
  const u = state.paused
    ? state.u
    : (clock.getElapsedTime() / CONTRACT.motion.periodSeconds) % 1;
  applyMotion(model, u);
  renderer.render(scene, camera);
});

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight; camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
});

// Inspection hook: contract, part tree, anchors, standard views, freezable clock.
window.__showpiece = {
  contract: CONTRACT,
  parts: model.parts,
  anchors: model.anchors,
  views: Object.keys(VIEWS),
  camera,
  scene,
  seek: (u) => {
    state.paused = true;
    state.u = ((u % 1) + 1) % 1;
    applyMotion(model, state.u);
    renderer.render(scene, camera);
    return state.u;
  },
  resume: () => { state.paused = false; },
  setView: (name) => {
    const v = VIEWS[name];
    if (!v) return false;
    camera.position.set(v[0], v[1], v[2]);
    camera.lookAt(0, 1, 0);
    return true;
  },
};
`,

  'scripts/audit.mjs': `#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
const root = path.resolve(process.argv[2] || '.');
const src = path.join(root, 'src');
if (!fs.existsSync(src)) { console.error('No src/ directory'); process.exit(2); }
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e =>
  e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
const files = walk(src);
const code = files.map(f => fs.readFileSync(f, 'utf8')).join('\\n');
const bad = /\\.(glb|gltf|hdr|exr|fbx|obj)\\b/i.test(code);
const hasContract = files.some(f => f.includes('design-contract'));
const hasSeed = /seed\\s*:/.test(code) || /seeded\\(/.test(code);
const hasParts = /parts\\s*:\\s*\\[/.test(code)
  || (/names\\s*:\\s*\\[/.test(code) && /meshesPerPart\\s*:/.test(code));
const hasHook = /__showpiece/.test(code) && /setView/.test(code);
const hasConstraints = /constraints\\s*:/.test(code);
const runsConstraints = /CONTRACT\\.constraints/.test(code);
const hasInvariants = /invariants\\s*:/.test(code);
const problems = [];
if (bad) problems.push('external asset extension referenced in src/');
if (!hasContract) problems.push('no design-contract.js');
if (!hasSeed) problems.push('no deterministic seed');
if (!hasParts) problems.push('part registry missing (names + meshesPerPart)');
if (!hasHook) problems.push('no window.__showpiece inspection hook (parts/anchors/setView/seek)');
if (!hasConstraints) problems.push('no constraints[] in the contract');
if (!runsConstraints) problems.push('buildModel never runs CONTRACT.constraints');
if (!hasInvariants) problems.push('no invariants[] in the contract');
if (problems.length) { console.error('AUDIT FAIL:\\n- ' + problems.join('\\n- ')); process.exit(1); }
console.log('AUDIT OK — code-only, contract present, seed present, part registry present, inspection hook present,', files.length, 'source files');
`,

  'scripts/check-contract.mjs': `#!/usr/bin/env node
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const target = process.argv[2] || 'src/design-contract.js';
const mod = await import(pathToFileURL(path.resolve(target)).href);
const C = mod.CONTRACT;
const list = (C && C.constraints) || [];
if (!list.length) { console.log('No constraints declared.'); process.exit(0); }

let failed = 0;
for (const fn of list) {
  const r = fn(C.dims, C);
  if (r && r.ok) console.log('ok     ' + (r.msg || ''));
  else { console.error('FAIL   ' + ((r && r.msg) || 'constraint failed')); failed++; }
}
console.log(failed ? failed + ' failed' : 'All ' + list.length + ' constraints pass');
process.exit(failed ? 1 : 0);
`,

  'README.md': `# Showpiece

A parametric 3D model built entirely in code. No model files, no image textures, no HDRIs.

## Run

\`\`\`bash
npm install
npm run dev
npm run verify
\`\`\`

## Capture review views

With Playwright installed once, from the skill directory:

\`\`\`bash
npm i -D playwright && npx playwright install chromium
node <skill-dir>/scripts/capture.mjs http://localhost:5173 --out captures
\`\`\`

Writes \`threeQuarter / front / side / low / close\` PNGs plus \`report.json\` with the
part-count check, triangle count and console errors.

## Structure

- \`src/design-contract.js\` — dimensions, seed, substances, part names and mesh counts
- \`src/mesh-kit.js\` — generators (grid, lathe, sweep, loft, SDF) and seeded RNG
- \`src/model.js\` — semantic assembly from the contract, plus the single clock
- \`src/main.js\` — renderer, generated studio light, camera, review views
- \`scripts/audit.mjs\` — static gate: no external assets, contract, seed, parts, hook
`,
};

let created = 0;
for (const [rel, content] of Object.entries(files)) {
  const full = path.join(root, rel);
  fs.mkdirSync(path.dirname(full), { recursive: true });
  fs.writeFileSync(full, content, 'utf8');
  created++;
}
console.log(`Created ${created} files in ${root}`);
console.log('Next: npm install && npm run dev');
console.log('Review: npm run verify, then capture.mjs from the skill directory.');
