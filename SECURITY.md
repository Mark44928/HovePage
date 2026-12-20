# Security policy

<!-- Project: Mark44928/HovePage -->
HovePage runs entirely in the browser. Settings, bookmarks, notes, todos, and
local backgrounds stay in localStorage/IndexedDB on your device. There is no
HovePage server, no account, and no telemetry. Widgets make keyless GET
requests to public APIs listed in the README; no API keys are stored.

To report a vulnerability (e.g., XSS from a feed/bookmark/import, unsafe
custom CSS scope, or a data-leak vector):

1. Preferred: open a [GitHub Security Advisory](https://github.com/Mark44928/HovePage/security/advisories/new) on this repository (private disclosure).
2. Or email the maintainer at the address listed on the owner profile.

Include: browser/platform, steps to reproduce, and impact. We will
acknowledge, fix, and credit (or keep anonymous, your choice).

Do not disclose publicly until a fix is available.
