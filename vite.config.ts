import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// User site (dattam327.github.io) is served from the domain root.
export default defineConfig({
  base: "./",
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 1500,
    // The preview host can't serve .glb files, so the preview build inlines them as data URLs.
    assetsInlineLimit: process.env.VITE_PREVIEW ? 1_000_000 : 4096,
  },
});
