import path from 'node:path';
import cors from 'cors';
import express from 'express';
import { createReportsRouter } from './routes/reports.js';
import { createStatsRouter } from './routes/stats.js';

export function createApp(db, options = {}) {
  const app = express();
  const uploadDir = options.uploadDir || path.resolve(process.cwd(), 'uploads');
  const corsOrigin = options.corsOrigin || process.env.CORS_ORIGIN || '*';

  app.use(
    cors({
      origin: corsOrigin === '*' ? true : corsOrigin.split(',').map((o) => o.trim()),
    })
  );
  app.use(express.json({ limit: '2mb' }));
  app.use('/uploads', express.static(uploadDir));

  app.get('/api/health', (_req, res) => {
    try {
      const row = db.prepare('SELECT COUNT(*) AS count FROM reports').get();
      res.json({
        status: 'ok',
        service: 'EcoTrack API',
        database: 'connected',
        reportCount: Number(row.count),
        timestamp: new Date().toISOString(),
      });
    } catch (error) {
      res.status(500).json({
        status: 'error',
        database: 'disconnected',
        message: error.message,
      });
    }
  });

  app.use('/api/reports', createReportsRouter(db, uploadDir));
  app.use('/api/stats', createStatsRouter(db));

  app.use((req, res) => {
    res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
  });

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('[EcoTrack API Error]', err);
    res.status(err.status || 500).json({
      error: 'Internal server error',
      message: err.message || 'An unexpected error occurred.',
    });
  });

  return app;
}
