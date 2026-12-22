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
const app = express();
const PORT = Number(process.env.PORT) || 4000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'Elwell App API (Elwell Hub x Domari)',
    storage: process.env.DATABASE_URL ? 'postgresql' : 'local-json-store',
    timestamp: new Date().toISOString()
  });
});

app.use('/api', apiRouter);

// Serve built React client in production deployments (single-service deploy)
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// Warm up database on boot
getDb();

app.listen(PORT, () => {
  console.log(`🌿 Elwell App running on http://localhost:${PORT}`);
});
