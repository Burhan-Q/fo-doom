# DOOM for FiftyOne

Play **DOOM** inside a
[FiftyOne](https://docs.voxel51.com/) panel — right in your browser, powered
by WebAssembly.

![FiftyOne](https://voxel51.com/wp-content/uploads/2024/01/fiftyone-icon.svg)

## Overview

This is a [FiftyOne plugin](https://docs.voxel51.com/plugins/index.html) that
embeds the DOOM engine as a playable panel inside the
[FiftyOne App](https://docs.voxel51.com/user_guide/app.html). The game runs
entirely locally in your browser — no remote servers, no network requests.

The engine is [Dwasm](https://github.com/GMH-Code/Dwasm), a WebAssembly port
of [PrBoom+](https://prboom-plus.sourceforge.net/) compiled with
[Emscripten](https://emscripten.org/). It provides native Web Audio output for
full sound support (music and sound effects).

**No WAD file is bundled with this plugin.** You must provide your own WAD file
when launching the game. The WAD is cached in your browser after the first
upload, so you only need to select it once.

### Compatible WAD files

- **DOOM1.WAD** — Doom shareware (freely distributable)
- **DOOM.WAD** — Doom registered (full game)
- **DOOM2.WAD** — Doom II
- **[FreeDoom](https://freedoom.github.io/)** — Free, open-source WADs
  compatible with the Doom engine

## Requirements

- [FiftyOne](https://github.com/voxel51/fiftyone) >= 1.13.0
  ([install](https://docs.voxel51.com/getting_started/install.html))
- A modern browser (tested on Firefox and Chrome)
- A compatible WAD file (see above)

## Installation

Install directly from GitHub using the FiftyOne CLI:

```bash
fiftyone plugins download https://github.com/Burhan-Q/doom
```

Or using the Python SDK:

```python
import fiftyone.plugins as fop

fop.download_plugin("https://github.com/Burhan-Q/doom")
```

Then restart your FiftyOne server. See the
[FiftyOne plugins documentation](https://docs.voxel51.com/plugins/using_plugins.html)
for more details on managing plugins.

## Usage

1. Launch the [FiftyOne App](https://docs.voxel51.com/user_guide/app.html)
2. Open the command palette (press `` ` `` or click the search icon)
3. Search for **"Play Doom"** and execute it
4. The DOOM panel opens with a WAD file selection screen
5. Click **SELECT WAD FILE** and choose your WAD
6. The game loads and starts automatically

Your WAD file is cached in the browser (IndexedDB). On subsequent launches, the
game loads automatically from the cache — no need to re-select the file. Use
the "Clear cached WAD" link to switch to a different WAD.

## Controls

| Action   | Key              |
|----------|------------------|
| Move     | Arrow keys       |
| Strafe   | Alt + Arrow keys |
| Fire     | Ctrl             |
| Use/Open | Space            |
| Run      | Shift            |
| Weapons  | 1-7              |
| Map      | Tab              |
| Menu     | Esc              |

Click the game area to capture your mouse for aiming.

## How It Works

The plugin registers a FiftyOne
[operator](https://docs.voxel51.com/plugins/developing_plugins.html#operators)
("Play Doom") and a
[panel](https://docs.voxel51.com/plugins/developing_plugins.html#panels)
component. The panel provides a WAD upload interface, then loads the Dwasm
engine in an iframe and sends the WAD data via `postMessage`. The WAD is cached
in IndexedDB for instant subsequent loads.

### Plugin Structure

```
doom/
  __init__.py          # Python operator — "Play Doom" in command palette
  fiftyone.yml         # Plugin manifest
  src/
    index.tsx          # Registers the panel component with FiftyOne
    DoomPanel.tsx      # React component — WAD upload, iframe, controls bar
  dist/
    index.umd.js       # Built JS bundle (loaded by FiftyOne at runtime)
  dwasm/
    index.html         # Dwasm HTML shell (with postMessage WAD loading)
    index.js           # Dwasm JS runtime
    index.wasm         # PrBoom+ WASM binary
    index.data         # Engine assets (prboomx.wad + default config)
  package.json         # Build toolchain config
  vite.config.mts      # Vite build config (UMD output, FiftyOne externals)
```

## Building from Source

The `dist/index.umd.js` bundle is pre-built and included. If you modify the
source in `src/`, rebuild it with:

```bash
npm install --legacy-peer-deps
npx vite build
```

The Dwasm WASM files in `dwasm/` are also pre-built. To rebuild those from
source, see the [Dwasm repository](https://github.com/GMH-Code/Dwasm) for
build instructions.

## Credits

- **DOOM** by [id Software](https://www.idsoftware.com/) (1993)
- **Dwasm** (PrBoom+ WASM port) by [GMH-Code](https://github.com/GMH-Code/Dwasm)
- **FiftyOne** by [Voxel51](https://voxel51.com/) —
  [GitHub](https://github.com/voxel51/fiftyone) |
  [Docs](https://docs.voxel51.com/) |
  [Plugins](https://docs.voxel51.com/plugins/index.html)

## License

This plugin is MIT licensed. See the
[Dwasm license](https://github.com/GMH-Code/Dwasm/blob/master/LICENSE) for
PrBoom+ licensing details.
