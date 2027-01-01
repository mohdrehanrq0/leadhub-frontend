const { test } = require('node:test');
const assert = require('node:assert/strict');
const ts = require('typescript');
const api = {};
const source = require('fs').readFileSync(
  require('path').join(__dirname, '../components/tour/placement.ts'),
  'utf8',
);
new Function(
  'exports',
  ts.transpile(source, { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS }),
)(api);
const { placeTour } = api;
const desktop = { left: 0, top: 0, right: 1440, bottom: 900 };
test('anchors on either side without flipping on content expansion', () => {
  for (const [x, side] of [
    [250, 'right'],
    [1150, 'left'],
  ]) {
    const rect = { left: x, right: x + 140, top: 410, bottom: 450 };
    for (const h of [160, 400, 1000]) assert.equal(placeTour(desktop, rect, h).side, side);
  }
});
test('fits in visible viewport across phone, tablet, landscape, and keyboard sizes', () => {
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [768, 1024],
    [844, 390],
    [375, 290],
  ]) {
    const view = { left: 3, right: 3 + width, top: 125, bottom: 125 + height };
    for (const high of [true, false]) {
      const top = high ? view.top + 20 : view.bottom - 70;
      const rect = { left: 20, right: width - 18, top, bottom: top + 44 };
      const p = placeTour(view, rect, 660);
      assert.equal(p.side, high ? 'bottom' : 'top');
      assert.ok(p.x >= view.left && p.x + p.width <= view.right);
      assert.ok(p.y >= view.top && p.y + Math.min(660, p.maxHeight) <= view.bottom);
      assert.ok(high ? p.y > rect.bottom : p.y + Math.min(660, p.maxHeight) < rect.top);
    }
  }
});
test('centers intro and completion modals', () => {
  const p = placeTour(desktop, null, 350, true);
  assert.equal(p.x + p.width / 2, 720);
  assert.equal(p.y + 175, 450);
});
