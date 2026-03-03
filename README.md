# DOOM for FiftyOne

Play the original **DOOM** (1993 shareware) inside a
[FiftyOne](https://docs.voxel51.com/) panel — right in your browser, powered
by WebAssembly.

![FiftyOne](https://voxel51.com/wp-content/uploads/2024/01/fiftyone-icon.svg)

## Overview

This is a [FiftyOne plugin](https://docs.voxel51.com/plugins/index.html) that
embeds the classic id Software DOOM shareware as a playable panel inside the
[FiftyOne App](https://docs.voxel51.com/user_guide/app.html). The game runs
entirely locally in your browser — no remote servers, no network requests.

The DOOM engine is [Dwasm](https://github.com/GMH-Code/Dwasm), a WebAssembly
port of [PrBoom+](https://prboom-plus.sourceforge.net/) compiled with
[Emscripten](https://emscripten.org/). It provides native Web Audio output for
full sound support (music and sound effects).

## Requirements

- [FiftyOne](https://github.com/voxel51/fiftyone) >= 1.13.0
  ([install](https://docs.voxel51.com/getting_started/install.html))
- A modern browser (tested on Firefox and Chrome)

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
4. The DOOM panel opens — click the game area to capture keyboard and mouse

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
component. The panel renders the Dwasm game engine in an iframe, which loads
the WASM binary and the embedded Doom1 shareware WAD.

### Plugin Structure

```
doom/
  __init__.py          # Python operator — "Play Doom" in command palette
  fiftyone.yml         # Plugin manifest
  src/
    index.tsx          # Registers the panel component with FiftyOne
    DoomPanel.tsx      # React component — iframe + controls bar
  dist/
    index.umd.js       # Built JS bundle (loaded by FiftyOne at runtime)
  dwasm/
    index.html         # Dwasm HTML shell
    index.js           # Dwasm JS runtime
    index.wasm         # PrBoom+ WASM binary
    index.data         # Doom1 shareware WAD (embedded)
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

This plugin is MIT licensed. DOOM shareware is freely distributable. See the
[Dwasm license](https://github.com/GMH-Code/Dwasm/blob/master/LICENSE) for
PrBoom+ licensing details.
