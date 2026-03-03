import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import { defineConfig } from "vite";

const __dirname = dirname(fileURLToPath(import.meta.url));

const externals = [
  "@fiftyone/components",
  "@fiftyone/operators",
  "@fiftyone/state",
  "@fiftyone/utilities",
  "@fiftyone/spaces",
  "@fiftyone/plugins",
  "@fiftyone/aggregations",
  "react",
  "react-dom",
  "recoil",
  "@mui/material",
  "styled-components",
];

const globals = {
  react: "React",
  "react-dom": "ReactDOM",
  recoil: "recoil",
  "@fiftyone/state": "__fos__",
  "@fiftyone/plugins": "__fop__",
  "@fiftyone/operators": "__foo__",
  "@fiftyone/components": "__foc__",
  "@fiftyone/utilities": "__fou__",
  "@fiftyone/spaces": "__fosp__",
  "@fiftyone/aggregations": "__foa__",
  "@mui/material": "__mui__",
  "styled-components": "__styled__",
};

export default defineConfig({
  mode: "development",
  esbuild: {
    jsx: "transform",
    jsxFactory: "React.createElement",
    jsxFragment: "React.Fragment",
  },
  build: {
    minify: true,
    lib: {
      entry: resolve(__dirname, "src/index.tsx"),
      name: "@fiftyone/doom",
      fileName: (format) => `index.${format}.js`,
      formats: ["umd"],
    },
    rollupOptions: {
      external: externals,
      output: { globals },
    },
  },
  define: {
    "process.env.NODE_ENV": '"development"',
  },
  optimizeDeps: {
    exclude: ["react", "react-dom"],
  },
});
