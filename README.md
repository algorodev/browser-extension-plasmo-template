# Browser Extension with Plasmo

A cross-browser extension template built with [Plasmo](https://docs.plasmo.com/), React, TypeScript, and Tailwind CSS. Includes a popup, options page, background service worker, content script, and messaging layer — ready to use as a starting point for any Chrome/Edge/Brave extension.

---

## Stack

| Technology | Version | Role |
|---|---|---|
| [Plasmo](https://docs.plasmo.com/) | 0.88.0 | Framework — handles bundling, manifest generation, HMR |
| React | 18.2 | UI for popup and options page |
| TypeScript | 5.3 | Type safety across all extension contexts |
| Tailwind CSS | (via Plasmo) | Utility-first styling |
| @plasmohq/messaging | 0.6.2 | Type-safe message passing between extension contexts |
| @plasmohq/storage | 1.13.0 | Reactive wrapper around `chrome.storage` |

---

## Project structure

```
.
├── assets/
│   └── icon.png               # Extension icon (auto-resized by Plasmo)
├── background/
│   └── messages/
│       └── getData.ts         # Messaging handler: fetches data from a URL
├── contents/
│   └── overlay.tsx            # Content script injected into web pages
├── background.ts              # Service worker (MV3) — lifecycle + raw message listener
├── options.tsx                # Options/settings page
├── popup.tsx                  # Extension popup
├── style.css                  # Global Tailwind CSS entry point
├── tailwind.config.js         # Tailwind configuration
├── tsconfig.json              # TypeScript configuration
└── package.json
```

Plasmo uses **file-based routing**: the location and name of each file tells the framework what role it plays — no manual `manifest.json` required.

---

## Architecture

The extension is split into four isolated JavaScript contexts that communicate via messages:

```
┌─────────────────────────────────────────────────────────────┐
│  Browser Tab (web page)                                      │
│  └── contents/overlay.tsx  ──── sendMessage ──────────────┐ │
└─────────────────────────────────────────────────────────────┘ │
                                                                 │
┌─────────────────────────────────────────────────────────────┐ │
│  Extension Popup (popup.tsx)  ── sendMessage ──────────────┤ │
└─────────────────────────────────────────────────────────────┘ │
                                                                 ▼
┌─────────────────────────────────────────────────────────────────┐
│  Background Service Worker (background.ts)                       │
│  ├── chrome.runtime.onMessage  (raw listener for GET_STATUS)     │
│  └── background/messages/getData.ts  (Plasmo messaging handler)  │
└─────────────────────────────────────────────────────────────────┘
                          │
                          ▼
                  chrome.storage.sync
                  (shared between all contexts)
```

---

## Files in detail

### `popup.tsx`

The UI that opens when the user clicks the extension icon in the toolbar.

- Simple click counter using `useState`
- "Options" link calls `chrome.runtime.openOptionsPage()` to open `options.tsx`
- Styled with Tailwind (width fixed at `w-64` to constrain the popup size)

**Plasmo convention:** the default export of `popup.tsx` must be a React component.

---

### `options.tsx`

A full-page settings screen opened via `chrome.runtime.openOptionsPage()` or through `chrome://extensions` → Details → Extension options.

- Loads `apiKey` from `chrome.storage.sync` on mount
- Saves back to `chrome.storage.sync` on button click
- Shows a "Saved!" confirmation for 2 seconds after saving

**Plasmo convention:** the default export of `options.tsx` must be a React component.

---

### `background.ts`

The Manifest V3 **service worker** — the extension's backend. Runs in its own isolated context (no DOM access). Gets terminated when idle and restarted on demand, so do not rely on in-memory state.

Responsibilities in this template:

1. **`onInstalled`** — seeds `chrome.storage.sync` with default values (`apiKey: ""`, `enabled: true`) when the extension is first installed.
2. **`onMessage` listener** — handles the `GET_STATUS` message type, reading `enabled` from storage and sending it back. Returns `true` to keep the message channel open for the async `sendResponse` call.

---

### `background/messages/getData.ts`

A **Plasmo messaging handler** — a higher-level abstraction over `chrome.runtime.onMessage` provided by `@plasmohq/messaging`.

```ts
const handler: PlasmoMessaging.MessageHandler = async (req, res) => {
  const data = await fetchSomeData(req.body.url)
  res.send({ data })
}
export default handler
```

**How it works:** Plasmo discovers any file under `background/messages/` and automatically registers it as a named message handler. To call this handler from a popup or content script:

```ts
import { sendToBackground } from "@plasmohq/messaging"

const response = await sendToBackground({
  name: "getData",        // matches the filename
  body: { url: "https://api.example.com/data" }
})
console.log(response.data)
```

---

### `contents/overlay.tsx`

A **content script** injected into matching web pages. Runs in the context of the page (has DOM access) but in an isolated JavaScript environment.

```ts
export const config: PlasmoCSConfig = {
  matches: ["https://*/*"],  // injected on all HTTPS pages
  all_frames: false,          // top frame only
}
```

On load, it asks the background worker if the extension is enabled via `chrome.runtime.sendMessage({ type: "GET_STATUS" })`. If so, it outlines all links on the page with an indigo border.

**To add a React UI overlay** (e.g. a floating sidebar), change the file to export a React component as default — Plasmo will mount it into a shadow DOM automatically:

```tsx
// contents/overlay.tsx
const Overlay = () => <div>Hello from content script</div>
export default Overlay
```

---

### `style.css`

Global stylesheet imported by `popup.tsx` and `options.tsx`. Contains only the three Tailwind directives. Plasmo runs PostCSS/Tailwind on this file automatically — no extra config needed.

---

### `tailwind.config.js`

Tailwind is configured in JIT mode, scanning all `.tsx` files for class names. Extend `theme.extend` here to add custom colors, fonts, or spacing.

---

### `package.json` — manifest section

Plasmo reads the `manifest` key from `package.json` to generate `manifest.json` at build time:

```json
"manifest": {
  "permissions": ["storage", "activeTab"],
  "host_permissions": ["https://*/*"]
}
```

Add any additional Chrome permissions here (e.g. `"tabs"`, `"scripting"`, `"notifications"`).

---

## Development

```bash
npm install
npm run dev
```

Then load the unpacked extension in Chrome:

1. Open `chrome://extensions`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked** and select the `build/chrome-mv3-dev/` folder

Plasmo watches for file changes and reloads the extension automatically.

---

## Build & package

```bash
# Production build (output → build/chrome-mv3-prod/)
npm run build

# Create a .zip ready to submit to the Chrome Web Store
npm run package
```

---

## Common starting points

**Add a new messaging handler**
Create `background/messages/myAction.ts` exporting a `PlasmoMessaging.MessageHandler`. Call it from any context with `sendToBackground({ name: "myAction", body: {...} })`.

**Persist data reactively**
Use `@plasmohq/storage` instead of raw `chrome.storage`:
```ts
import { Storage } from "@plasmohq/storage"
const storage = new Storage()
await storage.set("key", value)
const value = await storage.get("key")
```

**Inject on specific sites only**
Update the `matches` array in `contents/overlay.tsx`:
```ts
export const config: PlasmoCSConfig = {
  matches: ["https://github.com/*"]
}
```

**Add a new permission**
Add it to the `manifest` section in `package.json` — Plasmo will include it in the generated manifest.
