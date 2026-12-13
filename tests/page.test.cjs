const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFileSync, existsSync } = require('node:fs');
const { join } = require('node:path');
const root = join(__dirname, '..');
const html = readFileSync(join(root, 'index.html'), 'utf8');
const app = readFileSync(join(root, 'app.js'), 'utf8');
const css = readFileSync(join(root, 'style.css'), 'utf8');

test('SVG symbols and controls use distinct IDs', () => {
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(new Set(ids).size, ids.length);
  for (const [, id] of html.matchAll(/<use href="#([^"]+)"/g)) {
    assert.ok(html.includes('<symbol id="' + id + '"'), id);
  }
  for (const [, id] of app.matchAll(/\$\('([^']+)'\)/g)) {
    assert.ok(ids.includes(id) || app.includes('id="' + id + '"'), id);
  }
});

test('local assets referenced by the page exist', () => {
  for (const [file] of (html + app + css).matchAll(/assets\/[\w-]+\.(?:webp|woff2)/g)) {
    assert.ok(existsSync(join(root, file)), file);
  }
});
