import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import { createServer as createViteServer } from 'vite';

import { PRIVATE_PATHS } from '../src/routes.config';
import { buildSeoHeadTags, buildSitemapXml, getPageStatus } from './seoMeta';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const isProd = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();

  app.get('/robots.txt', (_req, res) => {
    res
      .type('text/plain')
      .send(
        [
          'User-agent: *',
          'Allow: /',
          'Allow: /decoder',
          ...PRIVATE_PATHS.map((path) => `Disallow: ${path}`),
          'Sitemap: https://homekeep.app/sitemap.xml',
        ].join('\n'),
      );
  });

  app.get('/sitemap.xml', (_req, res) => {
    res.type('application/xml').send(buildSitemapXml());
  });

  app.get('/receipts', (_req, res) => res.redirect(301, '/purchases'));

  const vite = isProd
    ? null
    : await createViteServer({
        root: rootDir,
        server: { middlewareMode: true },
        appType: 'custom',
      });

  if (vite) {
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.resolve(rootDir, 'dist/client'), { index: false }));
  }

  app.use('*all', async (req, res, next) => {
    try {
      const urlPath = req.originalUrl.split('?')[0] || '/';
      let template: string;
      let renderFn: (url: string) => { html: string; styleTag: string };

      if (vite) {
        template = await fs.readFile(path.resolve(rootDir, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(urlPath, template);
        const mod = (await vite.ssrLoadModule('/src/entry-server.tsx')) as {
          render: (url: string) => { html: string; styleTag: string };
        };
        renderFn = mod.render;
      } else {
        template = await fs.readFile(path.resolve(rootDir, 'dist/client/index.html'), 'utf-8');
        const mod = (await import(path.resolve(rootDir, 'dist/server/entry-server.js'))) as {
          render: (url: string) => { html: string; styleTag: string };
        };
        renderFn = mod.render;
      }

      const { html, styleTag } = renderFn(req.originalUrl);
      const headTags = buildSeoHeadTags(urlPath);

      const finalHtml = template
        .replace('<!--app-head-->', () => headTags)
        .replace('<!--app-styles-->', () => styleTag)
        .replace('<!--app-html-->', () => html);

      res.status(getPageStatus(urlPath)).set({ 'Content-Type': 'text/html' }).end(finalHtml);
    } catch (error) {
      if (vite && error instanceof Error) {
        vite.ssrFixStacktrace(error);
      }
      next(error);
    }
  });

  const port = Number(process.env.PORT || 3000);
  app.listen(port, () => {
    // Dev server stays in the foreground; without this line the terminal looks hung.
    console.log(`HomeKeep web ready at http://localhost:${port}`);
  });
}

startServer();
