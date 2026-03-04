# The Sauce

## How It Works

The plugin registers a FiftyOne
[operator](https://docs.voxel51.com/plugins/developing_plugins.html#operators)
("Play Doom") and a
[panel](https://docs.voxel51.com/plugins/developing_plugins.html#panels)
component. The panel provides a WAD upload interface, then loads the Dwasm
engine in an iframe and sends the WAD data via `postMessage`. The WAD is cached
in IndexedDB for instant subsequent loads.

## Plugin Structure

```
doom/
  __init__.py          # Python operator - "Play Doom" in command palette
  fiftyone.yml         # Plugin manifest
  src/
    index.tsx          # Registers the panel component with FiftyOne
    DoomPanel.tsx      # React component - WAD upload, iframe, controls bar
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
build instructions. Remember, no WAD files are included in this build!