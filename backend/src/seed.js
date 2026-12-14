import path from 'node:path';
import { initDatabase } from './db.js';

const SAMPLE_REPORTS = [
  {
    tracking_id: 'ECO-2026-104A2B',
    reporter_name: 'Aarav Sharma',
    title: 'Overflowing plastic collection bin near Central Market',
    category: 'Plastic waste',
    location: 'Downtown Market',
    description: 'Two municipal plastic recycling bins have been overflowing for 3 days, spilling bottles onto the sidewalk.',
    priority: 'High',
    status: 'Pending',
    resolution_notes: '',
    submitted_at: '2026-12-08T09:15:00.000Z',
  },
  {
    tracking_id: 'ECO-2026-208C4D',
    reporter_name: 'Priya Nair',
    title: 'Uncollected organic kitchen waste behind cafeteria',
    category: 'Organic waste',
    location: 'North Campus',
    description: 'Compost containers behind the main cafeteria are full and attracting pests due to missed morning pickup.',
    priority: 'Critical',
    status: 'In Progress',
    resolution_notes: 'Sanitation crew dispatched; extra compost haul scheduled.',
    submitted_at: '2026-12-10T11:30:00.000Z',
  },
  {
    tracking_id: 'ECO-2026-312E6F',
    reporter_name: 'Rohan Mehta',
    title: 'Discarded monitors and circuit boards near IT Block',
    category: 'Electronic waste',
    location: 'Tech Park',
    description: 'Approximately 12 old CRT/LCD monitors and tangled cables left beside the service entrance.',
    priority: 'High',
    status: 'Resolved',
    resolution_notes: 'Collected by certified e-waste recycler on Dec 11.',
    submitted_at: '2026-11-22T14:00:00.000Z',
  },
  {
    tracking_id: 'ECO-2026-419A8C',
    reporter_name: 'Sneha Verma',
    title: 'Construction rubble blocking pedestrian walkway',
    category: 'Construction waste',
    location: 'Riverside Avenue',
    description: 'Concrete debris, broken tiles, and sandbags dumped near the bus stop.',
    priority: 'Medium',
    status: 'Pending',
    resolution_notes: '',
    submitted_at: '2026-12-12T08:45:00.000Z',
  },
  {
    tracking_id: 'ECO-2026-527B1E',
    reporter_name: 'Kabir Patel',
    title: 'Street-corner dumpster overflowing after weekend fair',
    category: 'Garbage overflow',
    location: 'Downtown Market',
    description: 'Mixed municipal waste bags piled around the corner dumpster; strong odor reported by nearby shops.',
    priority: 'Critical',
    status: 'Pending',
    resolution_notes: '',
    submitted_at: '2026-12-13T16:20:00.000Z',
  },
  {
    tracking_id: 'ECO-2026-635D3A',
    reporter_name: 'Ananya Iyer',
    title: 'Leaking paint and solvent cans near industrial lane',
    category: 'Hazardous waste',
    location: 'East Industrial Zone',
    description: 'Five unlabeled metal canisters with solvent odor spotted beside the storm drain.',
    priority: 'Critical',
    status: 'In Progress',
    resolution_notes: 'Hazmat containment team notified; area cordoned off.',
    submitted_at: '2026-12-11T10:05:00.000Z',
  },
  {
    tracking_id: 'ECO-2026-741F5B',
    reporter_name: 'Vikram Singh',
    title: 'Fallen tree branches and yard trimmings',
    category: 'Organic waste',
    location: 'Greenwood Park',
    description: 'Large pile of pruned branches obstructing the jogging path on the east side.',
    priority: 'Low',
    status: 'Resolved',
    resolution_notes: 'Mulched and cleared by parks maintenance.',
    submitted_at: '2026-10-18T07:50:00.000Z',
  },
  {
    tracking_id: 'ECO-2026-852C9D',
    reporter_name: 'Meera Krishnan',
    title: 'Mixed packaging and Styrofoam dump',
    category: 'Other',
    location: 'Downtown Market',
    description: 'Warehouse packaging foam and shrink wrap left in the alley behind Block B.',
    priority: 'Medium',
    status: 'Resolved',
    resolution_notes: 'Cleared and warning issued to commercial tenant.',
    submitted_at: '2026-11-05T13:10:00.000Z',
  },
];

const dbPath = process.env.DB_PATH || path.resolve(process.cwd(), 'data', 'ecotrack.db');
const db = initDatabase(dbPath);

const upsertStmt = db.prepare(`
  INSERT INTO reports (
    tracking_id, reporter_name, title, category, location,
    description, priority, status, image_url, resolution_notes,
    submitted_at, created_at, updated_at
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL, ?, ?, ?, ?)
  ON CONFLICT(tracking_id) DO NOTHING
`);

let inserted = 0;
for (const item of SAMPLE_REPORTS) {
  const res = upsertStmt.run(
    item.tracking_id,
    item.reporter_name,
    item.title,
    item.category,
    item.location,
    item.description,
    item.priority,
    item.status,
    item.resolution_notes,
    item.submitted_at,
    item.submitted_at,
    item.submitted_at
  );
  if (res.changes > 0) inserted += 1;
}

console.log(`Seed complete: ${inserted} sample report(s) added (${SAMPLE_REPORTS.length - inserted} already present).`);
db.close();
