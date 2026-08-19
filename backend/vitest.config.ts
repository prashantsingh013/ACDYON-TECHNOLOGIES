import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    server: {
      deps: {
        external: ['sqlite', 'node:sqlite']
      }
    }
  },
  ssr: {
    external: ['sqlite', 'node:sqlite']
  }
});
