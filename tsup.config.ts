import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/cli/index.ts'],
  outDir: 'dist',
  format: ['cjs'],
  target: 'es2020',
  platform: 'node',
  external: ['zod'],
  shims: false,
  dts: false,
  clean: true,
  minify: false,
  sourcemap: false,
  bundle: true,
});