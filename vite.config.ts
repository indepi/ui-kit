import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { quasar, transformAssetUrls } from '@quasar/vite-plugin';
import dts from 'vite-plugin-dts';
import pkg from './package.json' with { type: 'json' };

const externals = [
  ...Object.keys(pkg.dependencies),
  ...Object.keys(pkg.peerDependencies),
];

// Un import es externo si es un paquete declarado o un subpath suyo (p. ej. 'ol/Map').
const isExternal = (id: string) =>
  externals.some((e) => id === e || id.startsWith(e + '/'));

export default defineConfig({
  plugins: [
    vue({ template: { transformAssetUrls } }),
    quasar(),
    dts({ tsconfigPath: './tsconfig.json', entryRoot: 'src' }),
  ],
  build: {
    lib: {
      entry: 'src/index.ts',
      formats: ['es', 'cjs'],
      fileName: (format) => (format === 'es' ? 'quasar-kit.js' : 'quasar-kit.cjs'),
    },
    sourcemap: true,
    rollupOptions: {
      external: isExternal,
      output: { exports: 'named' },
    },
  },
});
