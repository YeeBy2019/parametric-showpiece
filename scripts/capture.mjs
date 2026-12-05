#!/usr/bin/env node
// Capture the standard review views of a running showpiece and check the part tree.
//
//   node capture.mjs http://localhost:5173
//   node capture.mjs http://localhost:5173 --out captures --width 1600 --height 1000
//   node capture.mjs http://localhost:5173 --channel chrome
//
// Needs Playwright once:  npm i playwright && npx playwright install chromium
// With a system Chrome already installed, --channel chrome skips the browser download.

import fs from 'node:fs';
import path from 'node:path';

const argv = process.argv.slice(2);
const withValue = ['--out', '--width', '--height', '--channel'];
const positional = [];
for (let i = 0; i < argv.length; i++) {
  if (withValue.includes(argv[i])) { i++; continue; }
  if (argv[i].startsWith('--')) continue;
  positional.push(argv[i]);
}
const flag = (name, fallback) => {
  const i = argv.indexOf(`--${name}`);
  return i >= 0 && argv[i + 1] ? argv[i + 1] : fallback;
};

const url = positional[0] || 'http://localhost:5173';
const outDir = path.resolve(flag('out', 'captures'));
const width = Number(flag('width', 1440));
const height = Number(flag('height', 900));
const channel = flag('channel', null);

let chromium;
try {
  ({ chromium } = await import('playwright'));
} catch {
  console.error(
    'capture.mjs needs Playwright.\n\n' +
    '  cd <skill-dir>\n' +
    '  npm init -y && npm i playwright\n' +
    '  npx playwright install chromium      # or use --channel chrome with an installed Chrome\n\n' +
    `Then: node capture.mjs ${url}`,
  );
  process.exit(2);
}

const launchArgs = ['--enable-unsafe-swiftshader', '--use-angle=swiftshader'];
let browser;
if (channel) {
  browser = await chromium.launch({ channel, args: launchArgs });
} else {
  try {
    browser = await chromium.launch({ args: launchArgs });
  } catch {
    try {
      browser = await chromium.launch({ channel: 'chrome', args: launchArgs });
    } catch (e) {
      console.error(`Could not start a browser: ${e.message}`);
      console.error('Install one with: npx playwright install chromium');
      process.exit(2);
    }
  }
}

fs.mkdirSync(outDir, { recursive: true });
const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });

const errors = [];
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('response', (r) => {
  if (r.status() >= 400 && !/\/favicon\.ico$/.test(r.url())) {
    errors.push(`http ${r.status()}: ${r.url()}`);
  }
});
page.on('console', (m) => {
  if (m.type() !== 'error') return;
  const t = m.text();
  if (/Failed to load resource/i.test(t)) return; // already covered by the response listener
  errors.push(`console: ${t}`);
});

await page.goto(url, { waitUntil: 'load', timeout: 60000 });
await page.waitForFunction(() => !!window.__showpiece, null, { timeout: 20000 }).catch(() => {});
await page.waitForTimeout(1200);

const info = await page.evaluate(() => {
  const s = window.__showpiece;
  if (!s) return { hook: false, canvas: !!document.querySelector('canvas') };

  const declared = Array.isArray(s.contract?.parts)
    ? s.contract.parts
    : (s.contract?.parts?.names || []);
  const actual = Object.keys(s.parts || {});

  let triangles = 0;
  let meshCount = 0;
  s.scene?.traverse?.((o) => {
    if (!o.isMesh || !o.geometry) return;
    meshCount++;
    const g = o.geometry;
    triangles += g.index ? g.index.count / 3 : (g.attributes?.position?.count || 0) / 3;
  });

  return {
    hook: true,
    unit: s.contract?.unit || null,
    declaredParts: declared.length,
    meshes: actual.length,
    missing: declared.filter((n) => !actual.includes(n)),
    undeclared: actual.filter((n) => !declared.includes(n)),
    anchors: Object.keys(s.anchors || {}),
    partNames: actual,
    invariants: s.contract?.invariants || [],
    triangles: Math.round(triangles),
    meshCount,
    views: s.views || [],
    hasSeek: typeof s.seek === 'function',
  };
});

const views = info.views?.length ? info.views : [info.hook ? 'threeQuarter' : 'default'];

if (info.hook && info.hasSeek) {
  await page.evaluate(() => window.__showpiece.seek(0));
  await page.waitForTimeout(300);
}

const shots = [];
for (const v of views) {
  if (info.hook && v !== 'default') {
    await page.evaluate((name) => window.__showpiece.setView?.(name), v);
  }
  await page.waitForTimeout(400);
  const file = path.join(outDir, `${v}.png`);
  await page.screenshot({ path: file });
  shots.push(file);
}

if (info.hook) {
  for (const inv of info.invariants) {
    const re = new RegExp('^' + String(inv.pattern).replace('{index}', '\\d+') + '$');
    const found = info.partNames.filter((n) => re.test(n)).length;
    if (found !== inv.count) {
      errors.push(`invariant ${inv.name}: expected ${inv.count}, found ${found}`);
    } else {
      console.log(`ok     ${inv.name}: ${found}`);
    }
  }
}

const report = {
  url,
  capturedAt: new Date().toISOString(),
  viewport: { width, height },
  ...info,
  views,
  shots: shots.map((f) => path.basename(f)),
  errors,
};
fs.writeFileSync(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2) + '\n');

console.log(`Captured ${shots.length} views into ${outDir}`);
if (info.hook) {
  console.log(
    `Parts: ${info.declaredParts} declared, ${info.meshes} registered, ` +
    `${info.meshCount} meshes in scene, ${info.triangles} triangles, ${info.anchors.length} anchors`,
  );
  if (info.missing.length) console.log('MISSING from scene: ' + info.missing.join(', '));
  if (info.undeclared.length) console.log('UNDECLARED in scene: ' + info.undeclared.join(', '));
} else {
  console.log('No window.__showpiece hook — captured the default camera only.');
}
if (errors.length) console.log('Console errors:\n- ' + errors.join('\n- '));

await browser.close();

const failed = !info.hook || info.missing?.length || info.undeclared?.length || errors.length;
process.exit(failed ? 1 : 0);
