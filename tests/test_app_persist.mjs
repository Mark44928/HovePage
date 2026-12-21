#!/usr/bin/env node
// HovePage persistence tests: settings load from localStorage, mirror into
// IndexedDB on save, and restore from the IndexedDB mirror when localStorage
// comes up empty (cleaner wipe / blocked storage) — so a restart cannot drop
// the whole config back to defaults. Run: node tests/test_app_persist.mjs
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

const els = new Map();
const mkEl = (id) => ({
  id, value: "", textContent: "", innerHTML: "", hidden: false, checked: false,
  classList: { add(){}, remove(){}, toggle(){}, contains: () => false },
  style: { setProperty(){}, removeProperty(){}, backgroundImage: "" },
  dataset: {}, attrs: {},
  setAttribute(k, v) { this.attrs[k] = String(v); },
  getAttribute(k) { return this.attrs?.[k] ?? null; },
  removeAttribute(k) { delete this.attrs[k]; },
  listeners: {},
  addEventListener(t, fn) { (this.listeners[t] ||= []).push(fn); },
  fire(t, ev) { for (const fn of this.listeners[t] || []) fn(ev || {}); },
  appendChild(c){ this.children = this.children || []; this.children.push(c); return c; },
  prepend(){}, remove(){}, focus(){}, click(){},
  querySelector(){ return null; }, querySelectorAll(){ return []; },
  scrollHeight: 0, scrollTop: 0, clientHeight: 0,
});
const getEl = (id) => { if (!els.has(id)) els.set(id, mkEl(id)); return els.get(id); };
Object.defineProperty(globalThis, "document", { value: {
  getElementById: (id) => getEl(id),
  querySelector: (sel) => getEl(sel), querySelectorAll: () => [],
  createElement: (t) => mkEl(t), createTextNode: (t) => ({ textContent: String(t) }),
  addEventListener(){}, documentElement: mkEl("html"), body: mkEl("body"), activeElement: null,
}, configurable: true });
const store = {};
Object.defineProperty(globalThis, "localStorage", { value: {
  getItem(k){ return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
  setItem(k,v){ store[k]=String(v); }, removeItem(k){ delete store[k]; },
}, configurable: true });
// Minimal in-memory IndexedDB mirroring what app.js uses (open/kv/get/put).
const idbStore = {};
globalThis.indexedDB = {
  open(name, ver) {
    const req = { onupgradeneeded: null, onsuccess: null, onerror: null, result: null };
    setTimeout(() => {
      req.result = {
        objectStoreNames: { contains: (n) => n === "kv" },
        createObjectStore(){},
        transaction(storeName, mode) {
          return {
            objectStore: () => ({
              // Real IDBRequest semantics: .result is set on the request object
              // before onsuccess fires (the event's target is the request itself).
              get(key) { const q = { result: null, onsuccess: null, onerror: null }; setTimeout(() => { q.result = idbStore[key]; q.onsuccess && q.onsuccess({ target: q }); }, 0); return q; },
              put(value, key) { const tx = { oncomplete: null, onerror: null }; idbStore[key] = value; setTimeout(() => tx.oncomplete && tx.oncomplete(), 0); return tx; },
            }),
          };
        },
      };
      req.onsuccess && req.onsuccess();
    }, 0);
    return req;
  },
};
globalThis.matchMedia = () => ({ matches: false, addEventListener(){}, removeEventListener(){} });
Object.defineProperty(globalThis, "navigator", { value: { onLine: true, language: "en-US", userAgent: "x", standalone: false }, configurable: true });
globalThis.fetch = async () => { throw new Error("offline"); };
globalThis.setInterval = () => 0;
const realSetTimeout = globalThis.setTimeout;
globalThis.setTimeout = (fn, ms) => (ms > 50 ? 0 : realSetTimeout(fn, ms));
globalThis.clearTimeout = () => {};
globalThis.addEventListener = () => {};
globalThis.window = globalThis;
Object.defineProperty(globalThis, "location", { value: { href: "https://mark44928.github.io/HovePage/", protocol: "https:", hash: "", pathname: "/HovePage/" }, configurable: true });
globalThis.DOMParser = class { parseFromString() { return { querySelector: () => null }; } };
globalThis.XMLSerializer = class { serializeToString() { return ""; } };
globalThis.requestAnimationFrame = (cb) => cb();

let passed = 0, failed = 0;
const check = (name, cond, detail = "") => {
  if (cond) { passed += 1; console.log("ok " + name); }
  else { failed += 1; console.log("FAIL " + name + " " + detail); }
};
const wait = (ms) => new Promise((r) => realSetTimeout(r, ms));

const appSrc = readFileSync(new URL("../js/app.js", import.meta.url), "utf8");

// js/app.js is parsed as CommonJS (package.json has no "type" field) and
// Node's CJS module cache is keyed by the query-stripped path, so a fresh
// query param alone would NOT re-evaluate it. Evict the cache entry so each
// import below is a genuine fresh boot of the app.
const require = createRequire(import.meta.url);
const appEntry = require.resolve("../js/app.js");
const bootApp = async (tag) => {
  delete require.cache[appEntry];
  await import(new URL(`../js/app.js?persist${tag}=1`, import.meta.url).href);
};

// 1. localStorage present: settings load from it. fillCfg() only runs when the
// settings modal opens or after a restore, so observe boot-loaded state through
// what apply() sets at init: documentElement.dataset.theme = themeNow().
store.hovepage = JSON.stringify({ city: "Davao", theme: "light" });
await bootApp("A");
await wait(60);
check("settings load from localStorage", document.documentElement.dataset.theme === "light", document.documentElement.dataset.theme);

// 2. A save mirrors into IndexedDB (trigger via the notes input handler).
getEl("notes").value = "hello mirror";
getEl("notes").fire("input", {});
await wait(60);
check("save mirrors config into IndexedDB", typeof idbStore.cfg === "string" && idbStore.cfg.includes("hello mirror"), String(idbStore.cfg).slice(0, 80));

// 3. localStorage wiped + IDB mirror present: restore from the mirror.
delete store.hovepage;
els.clear();
await bootApp("B");
await wait(120);
check("empty localStorage restores from IndexedDB mirror", getEl("city").value === "Davao", getEl("city").value);
check("restore re-saves into localStorage", typeof store.hovepage === "string" && store.hovepage.includes("Davao"), String(store.hovepage).slice(0, 60));

// 4. Source contract: the mirror write and the honest blocked-storage message.
check("save mirrors + honest blocked message", appSrc.includes("idbSet('cfg',JSON.stringify(S))") && appSrc.includes("browser blocks site data"));

console.log(`\n${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
