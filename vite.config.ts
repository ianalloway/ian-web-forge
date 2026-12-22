import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react-swc";
import path from "path";

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    host: "::",
    port: 8080,
  },
  plugins: [react()],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            // The framework every route needs. It changes far less often than
            // the site, so a content deploy no longer invalidates it in
            // visitors' caches along with the entry chunk.
            {
              name: "vendor",
              test: /node_modules[\\/](react|react-dom|react-router|react-router-dom|scheduler|react-helmet-async|react-fast-compare|invariant|shallowequal)[\\/]/,
            },
          ],
        },
      },
    },
  },
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.{test,spec}.{ts,tsx}"],
    // Reuse workers across test files instead of spawning one per file. The
    // suite is pure, deterministic unit tests with no shared global state, so
    // isolation buys nothing and costs ~130ms of worker startup per file.
    isolate: false,
  },
});
