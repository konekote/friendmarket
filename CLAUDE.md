# FriendMarket — Claude rules

## Stack
- React 18 + Babel CDN, **no build step** — JSX is transpiled in the browser
- All app code lives in `friendmarket/`
- `index.html` loads JSX and CSS via `<script type="text/babel">` and `<link>` tags
- Supabase auth via `window.FM_SB` global client
- State persisted to localStorage under `window.FM_STORE_KEY = 'friendmarket:proto:v13'`
- Deployed to GitHub Pages

## Cache-busting
Every JSX and CSS file is versioned with a `?v=N` query string in `index.html`.
**Increment the version number whenever you change a file**, otherwise the browser serves stale code.

```html
<link rel="stylesheet" href="fm-app.css?v=8" />
<script type="text/babel" src="fm-app-screens.jsx?v=47"></script>
```

## Curly quote corruption
The Edit tool silently inserts UTF-8 curly quotes/apostrophes into JSX files, breaking Babel.
**After every JSX edit, run the scrub:**

```bash
python3 -c "
with open('friendmarket/FILE.jsx', 'rb') as f: data = f.read()
fixed = data
for bad, good in [(b'\xe2\x80\x98', b\"'\"), (b'\xe2\x80\x99', b\"'\"), (b'\xe2\x80\x9c', b'\"'), (b'\xe2\x80\x9d', b'\"'), (b'\xe2\x80\x8b', b'')]:
    fixed = fixed.replace(bad, good)
print('fixed' if fixed != data else 'clean')
if fixed != data:
    with open('friendmarket/FILE.jsx', 'wb') as f: f.write(fixed)
"
```

## Dev server
Run from the project root:
```bash
cd /Users/laura/Desktop/programeala && python3 -m http.server 5555
```
Access at `http://localhost:5555/friendmarket/index.html`

Note: `tokens.css` returns 404 from this server (known Python quirk with that filename). The file is duplicated as `fm-tokens.css` which serves correctly. Do not rename or remove either file.

## Before pushing
1. **Verify locally first** — open the page in the browser, confirm the change works
2. **Test on mobile** — check both iOS (Safari) and Android (Chrome) before pushing
3. Only push to GitHub after local review is confirmed

## Known files
| File | Purpose |
|------|---------|
| `fm-app.css` | Main stylesheet |
| `fm-tokens.css` | Design tokens (colors, fonts) — `fm-app.css` imports these |
| `fm-app-data.jsx` | Seed data, localStorage load/save helpers |
| `fm-app-ui.jsx` | Small UI atoms, ChatWindow |
| `fm-app-screens.jsx` | All screens and modal components |
| `index.html` | App shell, main React component, all state and handlers |
