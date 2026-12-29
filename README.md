# HovePage

> **Discontinued.** This project is archived and no longer maintained.

A homepage meant to be your new tab: big clock and greeting, a centered search pill, a weather capsule, speed-dial shortcuts, and a scrollable hub of glass widgets underneath. It is plain HTML/CSS/JS with a service worker and no frameworks. Settings live in localStorage and mirror to IndexedDB, so a browser that wipes or blocks localStorage gets them back on the next load.

![HovePage (live site)](docs/screenshot-web.png)

## Widgets

- Weather with city geocoding, C/F units, 3-day forecast, air quality (US AQI, PM2.5, PM10) via Open-Meteo
- Bookmarks with add, edit, remove, drag-to-reorder
- Quick links row
- To-do list with done clearing
- Notes with Markdown-ish preview
- Countdown to any date and time
- Focus timer (pomodoro, configurable focus/break minutes, start/pause/reset)
- Month calendar with prev/next and today highlight
- Hacker News front page via Algolia
- RSS feed via rss2json
- GitHub repo stats (stars, forks, issues)
- Crypto prices via CoinGecko
- Currency conversion via Frankfurter
- Wikipedia random summary
- Quote of the day
- Calculator
- Unit converter (length, mass, C/F)
- Digital 12h/24h or analog clock plus configurable world clocks
- Earthquakes (USGS 4.5+ past day), ISS tracker (wheretheiss.at) and Spaceflight News
- Search history suggestions, web-search entry inside the command palette, and same-tab or new-tab search mode
- Collapsible widgets (minus button on each header, state persisted) and drag-to-reorder panels

## Customization

- Themes: dark, light, auto
- Accent color, solid/glass/minimal cards, system/mono/serif/Trebuchet fonts
- Radius slider, card opacity and blur sliders, comfortable/compact density, 2/3/4 columns
- Low graphics mode: flat solid surfaces, no blur/shadow/animations/text shadows, flat background for slow devices
- Tablet layout mode: fixed hero column on the left, widget spaces as horizontally scrollable square tiles on the right (vertical mouse wheel scrolls sideways; touch swipe works)
- Customizable split line: drag the divider to resize the hero column (double-click resets), plus width, thickness, color, style (solid, dashed, accent glow, fade gradient) and a lock toggle
- Background presets (aurora, sunset, ocean, forest, neon, paper), custom image URL, or a local image file (compressed, stored in IndexedDB) with dim slider
- Drag panels by their handle to reorder; layout persists
- Per-widget show/hide toggles
- Live settings: every control applies and persists as you touch it, with no Save button
- Daily focus prompt in the hero (resets at 4 AM), greeting name, clock size, icon corner radius, page max width, search placeholder, tab title, emoji favicon, link open target, and a Custom CSS editor
- Default search engine, custom `%s` engine, bangs (`!g`, `!yt`, `!w`, `!wiki`, `!ddg`, `!gh`, `!mdn`, `!hn`, `!maps`)
- Presets: starter, minimal, coding, data, calm
- Settings export/import JSON, bookmark JSON editor, reset
- PWA manifest plus offline app-shell service worker

## Keyboard

- Ctrl/Cmd+K: command palette (links + actions, arrow navigation, Enter)
- `/`: focus search
- Escape: close palette/settings
- Enter: run search, add task, evaluate calculator

Open `index.html` directly or `make start` for `http://localhost:8080`. `make check` verifies JS syntax, manifest JSON, HTML parse and static invariants (CI runs the same gate).

## Contributing, security, license

- [Contributing](CONTRIBUTING.md) · MIT [License](LICENSE)
- Live at https://mark44928.github.io/HovePage/

---

**More projects:** [Mark44928's hub](https://mark44928.github.io/Mark44928/), a family of mostly small tools for Termux, Linux, and the terminal. A few of the TUIs lean on Textual or FTXUI.
