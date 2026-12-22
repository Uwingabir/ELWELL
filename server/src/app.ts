import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import express, { type NextFunction, type Request, type Response } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { apiRouter } from './routes/api.js';
import { getDb } from './data/store.js';

export const app = express();

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get(['/api/health', '/health'], (_req: Request, res: Response) => {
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

// Serve built React client only when running standalone Node server locally
if (!process.env.VERCEL) {
  const candidates = [
    path.resolve(process.cwd(), '../client/dist'),
    path.resolve(process.cwd(), 'client/dist')
  ];
  const clientDist = candidates.find(p => fs.existsSync(path.join(p, 'index.html')));
  if (clientDist) {
    app.use(express.static(clientDist));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  }
}

// Explicit JSON error handler so API never returns non-JSON 500 text
app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Elwell API Error:', err);
  res.status(500).json({ error: err?.message || 'Internal Server Error' });
});

// Warm up seeded state safely
getDb();

export default app;
