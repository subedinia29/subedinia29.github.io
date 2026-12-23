import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";

/*
 * npm run dev         work on it, with live reload
 * npm run build       the real website: small files, pictures loaded as needed (dist/)
 * npm run prototypes  copies that open with a double-click, for prototypes.html
 */

/** Browsers refuse module scripts in a page opened from a file, so use a plain one. */
const plainScript: Plugin = {
  name: "plain-script",
  enforce: "post",
  transformIndexHtml: (html) => html.replace(/<script type="module" crossorigin/g, "<script defer").replace(/ crossorigin/g, ""),
};

export default defineConfig(({ mode }) => {
  const [kind, title] = mode.split("-"); // "prototype-fade", "prototype-stay" or "prototype-paint"
  const prototype = kind === "prototype";
  return {
    base: "./",
    plugins: [react(), ...(prototype ? [plainScript] : [])],
    define: { __TITLE_MODE__: JSON.stringify(title === "stay" || title === "paint" ? "stay" : "fade"), __PAINT__: JSON.stringify(title === "paint") },
    build: prototype
      ? {
          assetsInlineLimit: 100_000_000,
          modulePreload: false,
          chunkSizeWarningLimit: 10_000,
          rollupOptions: { output: { format: "iife", inlineDynamicImports: true, entryFileNames: "app.js", assetFileNames: "app[extname]" } },
        }
      : {},
  };
});
