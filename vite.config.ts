import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';
import monkey from 'vite-plugin-monkey';

const pkg = JSON.parse(readFileSync(resolve(import.meta.dirname, 'package.json'), 'utf8')) as {
  version: string;
  description: string;
};

const iconSvg = readFileSync(resolve(import.meta.dirname, 'brand/icon.svg'), 'utf8')
  .replace(/<!--[\s\S]*?-->/g, '')
  .replace(/\s+/g, ' ')
  .replace(/>\s+</g, '><')
  .trim();
const userscriptIcon = `data:image/svg+xml;base64,${Buffer.from(iconSvg, 'utf8').toString('base64')}`;

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  server: {
    open: false,
  },
  preview: {
    open: true,
  },
  build: {
    minify: false,
    cssMinify: true,
  },
  resolve: {
    alias: {
      '@': resolve(import.meta.dirname, 'src'),
    },
  },
  plugins: [
    monkey({
      entry: 'src/main.ts',
      userscript: {
        name: 'Divine Skins Enhancer',
        namespace: 'https://github.com/jsoul-dev/divine-skins-enhancer',
        icon: userscriptIcon,
        author: 'jsoul-dev',
        license: 'MIT',
        description: pkg.description,
        homepageURL: 'https://github.com/jsoul-dev/divine-skins-enhancer',
        supportURL: 'https://github.com/jsoul-dev/divine-skins-enhancer/issues',
        match: ['https://divineskins.gg/*', 'https://*.divineskins.gg/*'],
        'run-at': 'document-start',
        // Required so scoped setTimeout/setInterval wrappers run in the page's own JS context.
        grant: 'none',
        noframes: true,
      },
      build: {
        fileName: 'divine-skins-enhancer.user.js',
        metaFileName: true,
      },
    }),
  ],
});
