import path from 'node:path';
import { initDatabase } from './db.js';
import { SAMPLE_REPORTS, seedReports } from './seedData.js';

const dbPath = process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'ecotrack.db');
const db = initDatabase(dbPath);
const inserted = seedReports(db);

console.log(`Seed complete: ${inserted} sample report(s) added (${SAMPLE_REPORTS.length - inserted} already present).`);
db.close();
