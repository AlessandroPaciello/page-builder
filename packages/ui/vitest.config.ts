import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Il design system arriva con `link:` e ha il suo React: ne vale una copia sola.
    dedupe: ["react", "react-dom"],
  },
  test: {
    environment: "jsdom",
  },
});
