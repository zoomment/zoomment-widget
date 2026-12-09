import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'url';

const src = dir => fileURLToPath(new URL(`./src/${dir}`, import.meta.url));

export default defineConfig({
  // Same aliases as tsconfig "paths" (Parcel resolves them via tsconfig)
  resolve: {
    alias: {
      components: src('components'),
      providers: src('providers'),
      utils: src('utils'),
      locales: src('locales')
    }
  },
  test: {
    environment: 'jsdom',
    include: ['tests/**/*.test.ts'],
    // Use i18next's ESM build (its CJS default export is a class instance)
    server: { deps: { inline: ['i18next'] } }
  }
});
