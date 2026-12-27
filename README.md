# Power Mode

> Bring Power Mode to your browser — typing animations, click effects, and custom cursors on any webpage.

A lightweight **Manifest V3** browser extension that turns every keystroke and click into customizable visual effects across any website.

**Official Website & Live Playground:** https://vineethtrv.github.io/Power-Mode/

---

## Features

- **5 Typing Animation Presets** — Burst **Particles**, launch **Fireworks**, ignite **Flames**, cast **Magic** stars, or tear open a **Rift** right from your caret position in any input, textarea, or editable field.
- **5 Click Effects** — Trigger **Ripple**, **Spark**, **Confetti**, **Magic**, or **Pulse** animations wherever you click.
- **Custom Cursors** — Choose from a built-in gallery of custom arrow and pointer cursors, or reset back to your system cursor in one click.
- **Built-in Live Preview** — Test typing animations directly inside the extension popup before switching tabs.
- **Global Toggle & Sync** — Pause or resume Power Mode globally from the toolbar popup; preferences sync across your browser via `chrome.storage.sync`.

---

## Repository Structure

```text
.
├── ext/                # Browser extension source (load this folder in Chrome)
│   ├── manifest.json
│   ├── background.js
│   ├── content/        # Caret tracking, particle engine, and page listeners
│   ├── popup/          # Extension toolbar popup UI and cursor data
│   ├── shared/         # Shared configuration and preset definitions
│   └── images/         # Icons and flame assets
└── docs/               # Official website & live playground (GitHub Pages)
    ├── index.html
    ├── css/
    ├── js/
    └── assets/
```

---

## Installation

### Chrome Web Store (Recommended)

Install **Power Mode** in one click on Google Chrome, Microsoft Edge, Brave, Arc, and other Chromium-based browsers:

1. Open the [**Power Mode | Custom Cursor** Chrome Web Store page](https://chromewebstore.google.com/detail/power-mode-custom-cursor/mpclneealihoflbcfhodhfekkijgipfe?authuser=0&hl=en-GB).
2. Click **Add to Chrome** (or **Get** in Edge / **Add extension** in Brave).
3. Confirm by clicking **Add extension** in the browser prompt.

### Load Unpacked (For Developers)

1. **Clone or download** this repository:
   ```bash
   git clone https://github.com/vineethtrv/Power-Mode.git
   ```
2. Open `chrome://extensions` in your browser.
3. Enable **Developer mode** in the top-right corner.
4. Click **Load unpacked** and select the **`ext/`** folder inside the repository (containing `manifest.json`).

---

## How to Use

1. Pin **Power Mode** from the browser toolbar's extensions menu and click its icon.
2. Pick a **Typing Animation**, **Click Animation**, and **Custom Cursor** (you can test typing right inside the popup's preview box).
3. Start typing or clicking on any webpage — use the toggle switch at the top of the popup anytime to pause or resume effects.
