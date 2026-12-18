import { defineConfig } from 'vite';

// three.js and the scenes live behind a dynamic import (src/webgl/stage.js),
// so they land in their own chunk and never block the first paint.
export default defineConfig({
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 650 },
  server: { port: 5179 },
});
