import { createApp } from './app.js';
import { initDatabase } from './db.js';
import { seedReports } from './seedData.js';

const dbPath = process.env.DB_PATH || '/tmp/ecotrack.db';
const uploadDir = process.env.UPLOAD_DIR || '/tmp/ecotrack-uploads';

const db = initDatabase(dbPath);
const row = db.prepare('SELECT COUNT(*) AS count FROM reports').get();
if (Number(row.count) === 0) {
  seedReports(db);
}

const app = createApp(db, { uploadDir });

export default app;
