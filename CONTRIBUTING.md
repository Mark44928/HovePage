# Contributing to HovePage

Thanks for improving HovePage! It is a static, zero-framework homepage:
plain HTML/CSS/JS, no build step, no npm dependencies.

## Ground rules

1. **No frameworks, no build tooling.** Everything lives in `index.html`,
   `js/app.js`, `manifest.webmanifest`, and `sw.js`.
2. **State lives in localStorage** under the single key `hovepage`; the local
   background image lives in IndexedDB (`hovepage` / `kv`). Export/import
   JSON must stay compatible with defaults merging in `js/app.js`.
3. **Widgets fetch only public no-key APIs** (Open-Meteo, Algolia HN,
   rss2json, GitHub, CoinGecko, Frankfurter, Wikipedia, USGS, wheretheiss.at,
   Spaceflight News). Every fetch needs an offline/error fallback.
4. **Theme surfaces flow through CSS variables** so dark, light, auto, card
   styles, and low graphics mode stay readable.
5. **Style**: match the surrounding code; no comments unless strictly needed.

## Getting started

1. Fork and clone the repository.
2. Open `index.html` directly, or serve it: `make start`.
3. Make your change, then verify with `make check` (JS syntax, manifest JSON,
   HTML parse, static invariants). Manual smoke: settings live-apply, search,
   widget toggles, tablet layout and split divider drag/lock, backgrounds.
4. Keep diffs small and one concern per PR.

## Pull requests

- Explain what changed and why, include steps to test, and keep the default
  layout uncluttered.
