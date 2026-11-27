import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { seedDatabaseIfEmpty } from './prisma/seed.js';
import { createApiApp } from './server/src/app.js';
import { env } from './server/src/config/env.js';

async function bootstrap() {
  await seedDatabaseIfEmpty();

  const app = createApiApp();
  const httpServer = http.createServer(app);

  if (env.nodeEnv !== 'production') {
    const disableHmr = process.env.DISABLE_HMR === 'true';
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: disableHmr ? false : { server: httpServer },
        ws: { server: httpServer },
        watch: disableHmr ? null : undefined,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      const indexHtml = path.join(distDir, 'index.html');
      if (fs.existsSync(indexHtml)) {
        res.sendFile(indexHtml);
      } else {
        res.status(500).send('Production build not found. Run npm run build first.');
      }
    });
  }

  httpServer.listen(env.port, '0.0.0.0', () => {
    console.log(`HunarConnect server listening on http://0.0.0.0:${env.port} (${env.nodeEnv})`);
  });
}

bootstrap().catch((err) => {
  console.error('Failed to start HunarConnect server:', err);
  process.exit(1);
});
