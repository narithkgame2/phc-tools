// ═══════════════════════════════════════════════════════════════
//  CLOUD LAYOUT MAP: the @Nick_REAKH_Bot cloud script must pick the same
//  unit photo as @Nick_Cambodia_Bot (engines/projects.js getUnitLayoutPhoto).
// ═══════════════════════════════════════════════════════════════

const assert = require('assert');
const fs = require('fs');
const path = require('path');
const map = require('../deploy/cloud/cloud-layout-map.cjs');
const { createProjectEngine, SLUG_TO_ID } = require('../../telegram-bot-public/engines/projects.js');

const ROOT = path.join(__dirname, '..', '..');
const ASSETS = path.join(ROOT, 'assets', 'projects');
const engine = createProjectEngine();

let passed = 0;
let total = 0;
function t(name, fn) {
  total++;
  try { fn(); passed++; console.log('  ✅ Test ' + total + ': ' + name); }
  catch (e) { console.error('  ❌ Test ' + total + ' FAILED: ' + name + '\n     ' + e.message); process.exitCode = 1; }
}

function cloudPick(slug, unitCode, floor) {
  const c = map.cloudLayoutCandidates(slug, unitCode, floor);
  for (const rel of c) if (fs.existsSync(path.join(ASSETS, rel))) return rel;
  return null;
}
function rel(full) { return full ? path.relative(ASSETS, full) : null; }
function unitsOf(slug) {
  const file = path.join(ROOT, 'data', 'projects', (SLUG_TO_ID[slug] || slug) + '.json');
  if (!fs.existsSync(file)) return [];
  const find = (o, d) => { if (Array.isArray(o) && o.length && o[0] && o[0].unitCode) return o; if (o && typeof o === 'object' && d < 4) for (const k in o) { const r = find(o[k], d + 1); if (r) return r; } return null; };
  return find(JSON.parse(fs.readFileSync(file, 'utf8')), 0) || [];
}

console.log('\n☁️  CLOUD LAYOUT MAP vs PUBLIC BOT\n');

t('unit type strips the floor prefix', () => {
  assert.strictEqual(map.cloudUnitType('29X1', '29'), 'X1');
  assert.strictEqual(map.cloudUnitType('45AO', '45A'), 'O');
  assert.strictEqual(map.cloudUnitType('7A1', ''), 'A1');
  assert.strictEqual(map.cloudUnitType('15m2', 15), 'M2');
});

['ts7', 'ts8', 'ts9', 'ts10', 'ts11', 'mvt2', 'mvt6'].forEach((slug) => {
  t(slug + ': every unit in the project file gets the same photo', () => {
    const units = unitsOf(slug);
    let checked = 0;
    units.forEach((u) => {
      const pub = rel(engine.getUnitLayoutPhoto(slug, u));
      const cloud = cloudPick(slug, u.unitCode, u.floorLabel ? String(u.floorLabel).replace(/F$/i, '') : u.floor);
      assert.strictEqual(cloud, pub, slug + ' ' + u.unitCode + ': cloud ' + cloud + ' vs public ' + pub);
      checked++;
    });
    if (!units.length) assert.ok(cloudPick(slug, '5A', '5'), slug + ' has no hero photo');
    else assert.ok(checked > 0);
  });
});

t('Christmas promo image exists', () => {
  assert.ok(fs.existsSync(path.join(ASSETS, map.CLOUD_XMAS_PROMO)));
});

t('every photo the cloud may send is on disk', () => {
  map.cloudAllLayoutAssets().forEach((r) => assert.ok(fs.existsSync(path.join(ASSETS, r)), 'missing ' + r));
});

console.log('\nRESULTS: ' + passed + ' / ' + total + ' TESTS PASSED (' + Math.round((passed / total) * 100) + '%)');
