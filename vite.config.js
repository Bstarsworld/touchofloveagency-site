import { defineConfig } from 'vite';
import { cpSync, readdirSync, copyFileSync, mkdirSync } from 'node:fs';
import { resolve } from 'node:path';

// The site is plain static HTML (a copy of the Wix site). Vite only serves it in
// dev, and the build copies the files through untouched so nothing gets rewritten.
const root = import.meta.dirname;

function copyStaticSite() {
  return {
    name: 'copy-static-site',
    apply: 'build',
    closeBundle() {
      const out = resolve(root, 'dist');
      mkdirSync(resolve(out, 'm'), { recursive: true });
      for (const f of readdirSync(root).filter((f) => f.endsWith('.html'))) copyFileSync(resolve(root, f), resolve(out, f));
      for (const f of readdirSync(resolve(root, 'm'))) copyFileSync(resolve(root, 'm', f), resolve(out, 'm', f));
      cpSync(resolve(root, 'assets'), resolve(out, 'assets'), { recursive: true });
    },
  };
}

export default defineConfig({
  appType: 'mpa',
  server: { port: 3000, host: true },
  build: {
    // nothing to bundle: emit an empty entry, then copy the site as-is
    rollupOptions: { input: resolve(root, 'build-entry.js') },
    emptyOutDir: true,
  },
  plugins: [copyStaticSite()],
});
