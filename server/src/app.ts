import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiRouter } from './routes/api.js';
import { getDb } from './data/store.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get(['/api/health', '/health'], (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Elwell App API (Elwell Hub x Domari)',
    platform: process.env.VERCEL ? 'vercel-services' : 'node-server',
    storage: process.env.DATABASE_URL ? 'postgresql' : 'json-store',
    timestamp: new Date().toISOString()
  });
});

app.use('/api', apiRouter);
app.use('/', apiRouter);

// Serve built React client when running standalone Node server (non-Vercel)
if (!process.env.VERCEL) {
  const clientDist = path.resolve(__dirname, '../../client/dist');
  if (fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }
}

// Warm up seeded state
getDb();

export default app;
