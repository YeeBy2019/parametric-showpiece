#!/usr/bin/env node
// Run a contract's constraint list without opening a browser.
// Usage: node check-contract.mjs <path-to-design-contract.js>
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const target = process.argv[2];
if (!target) {
  console.error('Usage: node check-contract.mjs <path-to-design-contract.js>');
  process.exit(2);
}

const file = pathToFileURL(path.resolve(target)).href;

let mod;
try {
  mod = await import(file);
} catch (e) {
  console.error(`Could not load ${target}\n${e.message}`);
  process.exit(2);
}

const C = mod.CONTRACT;
if (!C) {
  console.error(`No CONTRACT export in ${target}`);
  process.exit(2);
}

const list = C.constraints ?? [];
if (!list.length) {
  console.log('No constraints declared.');
  console.log('Add the clearances you computed by hand — that is where overlaps come from.');
  process.exit(0);
}

let failed = 0;
for (const fn of list) {
  let r;
  try {
    r = fn(C.dims, C);
  } catch (e) {
    console.error(`ERROR  ${e.message}`);
    failed++;
    continue;
  }
  if (!r || typeof r.ok !== 'boolean') {
    console.error('ERROR  constraint did not return { ok, msg }');
    failed++;
    continue;
  }
  if (r.ok) console.log(`ok     ${r.msg ?? ''}`);
  else {
    console.error(`FAIL   ${r.msg ?? 'constraint failed'}`);
    failed++;
  }
}

console.log('');
if (failed) {
  console.error(`${failed} of ${list.length} constraint(s) failed`);
  process.exit(1);
}
console.log(`All ${list.length} constraints pass`);
