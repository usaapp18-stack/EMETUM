import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig, loadEnv, Plugin } from 'vite';
import { buildPrerenderedHtml, PRERENDER_ROUTES } from './src/config/seo';

function emetumSeoPrerenderPlugin(siteUrl: string): Plugin {
  return {
    name: 'emetum-seo-prerender',
    apply: 'build',
    closeBundle() {
      const distDir = path.resolve(process.cwd(), 'dist');
      const indexPath = path.join(distDir, 'index.html');
      if (!fs.existsSync(indexPath)) return;

      const baseHtml = fs.readFileSync(indexPath, 'utf-8');
      const seoRootDir = path.join(distDir, '_seo');
      fs.mkdirSync(seoRootDir, { recursive: true });

      for (const routePath of PRERENDER_ROUTES) {
        const renderedHtml = buildPrerenderedHtml(baseHtml, routePath, siteUrl);
        if (routePath === '/') {
          fs.writeFileSync(indexPath, renderedHtml, 'utf-8');
          continue;
        }

        const relSlug = routePath.replace(/^\/+/, '');
        const outPath = path.join(seoRootDir, `${relSlug}.html`);
        fs.mkdirSync(path.dirname(outPath), { recursive: true });
        fs.writeFileSync(outPath, renderedHtml, 'utf-8');
      }
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const siteUrl = (env.VITE_SITE_URL || 'https://emetum.ru').replace(/\/+$/, '');

  return {
    plugins: [react(), tailwindcss(), emetumSeoPrerenderPlugin(siteUrl)],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('.', import.meta.url)),
      },
    },
    build: {
      rolldownOptions: {
        output: {
          codeSplitting: {
            groups: [
              {
                name: 'react-vendor',
                test: /node_modules[\\/](react|react-dom|scheduler)[\\/]/,
                priority: 20,
              },
              {
                name: 'three-vendor',
                test: /node_modules[\\/]three[\\/]/,
                priority: 15,
              },
            ],
          },
        },
      },
    },
    server: {
      // HMR is disabled in AI Studio via DISABLE_HMR env var.
      // Do not modify—file watching is disabled to prevent flickering during agent edits.
      hmr: process.env.DISABLE_HMR !== 'true',
      // Disable file watching when DISABLE_HMR is true to save CPU during agent edits.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
