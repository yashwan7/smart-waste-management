import path from 'node:path';
import { createApp } from './app.js';
import { initDatabase } from './db.js';

const PORT = Number(process.env.PORT || 5001);
const DB_PATH = process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'ecotrack.db');
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.resolve(process.cwd(), 'uploads');

const db = initDatabase(DB_PATH);
const app = createApp(db, { uploadDir: UPLOAD_DIR });

const server = app.listen(PORT, () => {
  console.log(`EcoTrack API running on http://localhost:${PORT}`);
});

function shutdown() {
  server.close(() => {
    db.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
