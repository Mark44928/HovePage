import fs from 'node:fs';
import assert from 'node:assert/strict';

const html = fs.readFileSync('index.html', 'utf8');
const app = fs.readFileSync('js/app.js', 'utf8');
const sw = fs.readFileSync('sw.js', 'utf8');
const manifest = JSON.parse(fs.readFileSync('manifest.webmanifest', 'utf8'));

assert.equal(manifest.name, 'HovePage');
assert.ok(Array.isArray(manifest.icons) && manifest.icons.length > 0, 'manifest icons');

for (const id of ['grid', 'q', 'engine', 'searchbtn', 'clock', 'date', 'greeting', 'focusinput', 'heroWeather', 'presets', 'settingsmodal', 'cmpalette', 'tabletDivider']) {
  assert.ok(html.includes(`id="${id}"`), `missing #${id} in index.html`);
}

const sections = [...html.matchAll(/data-w="([a-z]+)"/g)].map(m => m[1]);
assert.ok(sections.length >= 19, 'expected 19+ widget sections');
for (const key of sections) {
  assert.ok(app.includes(`'${key}'`), `widget ${key} missing from app.js`);
}

assert.ok(app.includes('localStorage'), 'settings persistence');
assert.ok(app.includes('indexedDB'), 'local background storage');
assert.ok(app.includes("idbSet('cfg',JSON.stringify(S))"), 'settings mirror into IndexedDB on every save');
assert.ok(app.includes("idbGet('cfg')"), 'settings restore from IndexedDB when localStorage is empty');
assert.ok(app.includes('browser blocks site data'), 'honest blocked-storage message');
assert.ok(app.includes('function go('), 'search handler');
assert.ok(app.includes('base+encoded'), 'search URL append fallback');
assert.ok(app.includes('layoutmode'), 'tablet layout mode');
assert.ok(app.includes('tabletDivider'), 'split divider wiring');
assert.ok(app.includes('lowgfx'), 'low graphics mode');
assert.ok(sw.includes('hovepage-v'), 'cache version');
assert.ok(fs.existsSync('offline.html'), 'offline page');
assert.ok(fs.existsSync('LICENSE'), 'license');
assert.ok(fs.existsSync('CONTRIBUTING.md'), 'contributing guide');

console.log('static: OK');
