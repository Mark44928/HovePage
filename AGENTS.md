# AGENTS.md - HovePage

HovePage is a local-first, zero-framework homepage: static `index.html` plus
`js/app.js`, `manifest.webmanifest` and `sw.js`. Settings, bookmarks, notes and
todos live in localStorage and mirror to IndexedDB (restored from there when
localStorage comes up empty, so a restart cannot reset the config). Widgets fetch public no-key APIs (Open-Meteo,
Algolia HN, rss2json, GitHub, CoinGecko, Frankfurter, Wikipedia) and must keep
offline/error fallbacks.

Invariants:

- No build step and no dependencies. Edit `index.html` and `js/app.js` directly.
- Theme surfaces flow through CSS variables; keep light and dark readable.
- Gate: `make check` before claiming done (node syntax, manifest JSON, HTML parse).
- No FHS paths, no root tooling, Termux shebangs only in scripts you create.
- Commit style: short imperative subject; `feat:` / `fix:` / `docs:` prefixes.
