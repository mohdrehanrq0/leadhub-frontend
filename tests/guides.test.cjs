const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const fs = require('fs');
const path = require('path');
const source = fs.readFileSync(path.join(__dirname, '../components/tour/guides.ts'), 'utf8');
const api = {};
new Function(
  'exports',
  ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }),
)(api);
test('only new accounts start automatically and active accounts resume', () => {
  assert.equal(api.initialStep([]), 0);
  assert.equal(
    api.initialStep([{ guide: 'welcome', state: 'active', step: 4, details: { goal: 'leads', done: [] } }]),
    4,
  );
  for (const state of ['existing', 'skipped', 'completed'])
    assert.equal(api.initialStep([{ guide: 'welcome', state }]), null);
});
test('seven steps prioritize the selected goal without dropping features', () => {
  for (const goal of ['brand', 'leads', 'both']) {
    const tasks = api.tourSteps(goal);
    assert.equal(tasks.length + 2, 7);
    assert.equal(tasks[0], 'extension');
    assert.equal(tasks[1], goal === 'leads' ? 'lists' : 'research');
    assert.deepEqual([...tasks].sort(), api.destinations.map((d) => d[0]).sort());
  }
});
test('legacy in-progress tours return to goal selection', () => {
  assert.equal(api.initialStep([{ guide: 'welcome', step: 7, state: 'active' }]), 0);
});
test('guide and action destinations exist', () => {
  assert.equal(Object.keys(api.guides).length, 6);
  for (const [url, ...copy] of Object.values(api.guides)) {
    assert.equal(copy.length, 4);
    assert.ok(fs.existsSync(path.join(__dirname, '../app', url, 'page.tsx')), url);
  }
  for (const [, , url] of api.destinations)
    assert.ok(fs.existsSync(path.join(__dirname, '../app', url, 'page.tsx')), url);
});
