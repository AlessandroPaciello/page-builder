import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Una sola copia di React, anche quando la libreria è collegata con `link:`.
    dedupe: ["react", "react-dom"],
  },
  test: {
    environment: "jsdom",
  },
});
