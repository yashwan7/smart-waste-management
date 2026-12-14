import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { after, before, describe, it } from 'node:test';
import { createApp } from '../src/app.js';
import { initDatabase } from '../src/db.js';
import { validateCreateReport, validateUpdateReport } from '../src/validation.js';

let server;
let baseUrl;
let db;
let tmpDir;

before(async () => {
  tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), 'ecotrack-test-'));
  const dbPath = path.join(tmpDir, 'test.db');
  const uploadDir = path.join(tmpDir, 'uploads');

  db = initDatabase(dbPath);
  const app = createApp(db, { uploadDir });

  await new Promise((resolve) => {
    server = app.listen(0, () => {
      const address = server.address();
      baseUrl = `http://127.0.0.1:${address.port}`;
      resolve();
    });
  });
});

after(async () => {
  await new Promise((resolve) => server.close(resolve));
  db.close();
  fs.rmSync(tmpDir, { recursive: true, force: true });
});

describe('Waste Report Validation', () => {
  it('rejects missing required fields on create', () => {
    const result = validateCreateReport({
      reporter_name: '',
      title: 'ab',
      category: 'Invalid Category',
      location: '',
      description: 'short',
    });

    assert.equal(result.valid, false);
    assert.ok(result.errors.reporter_name);
    assert.ok(result.errors.title);
    assert.ok(result.errors.category);
    assert.ok(result.errors.location);
    assert.ok(result.errors.description);
  });

  it('accepts a valid create payload and trims whitespace', () => {
    const result = validateCreateReport({
      reporter_name: '  Maya Rao  ',
      title: '  Overflowing bin at West Gate  ',
      category: 'Garbage overflow',
      location: '  West Gate  ',
      description: 'The public bin has not been emptied for two days.',
      priority: 'High',
      submitted_at: '2026-12-14',
    });

    assert.equal(result.valid, true);
    assert.equal(result.data.reporter_name, 'Maya Rao');
    assert.equal(result.data.title, 'Overflowing bin at West Gate');
    assert.equal(result.data.priority, 'High');
  });

  it('rejects invalid status or empty update payload', () => {
    const emptyRes = validateUpdateReport({});
    assert.equal(emptyRes.valid, false);

    const badStatus = validateUpdateReport({ status: 'Archived' });
    assert.equal(badStatus.valid, false);
    assert.ok(badStatus.errors.status);
  });
});

describe('EcoTrack API End-to-End', () => {
  let createdReport;

  it('returns healthy status from GET /api/health', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.status, 'ok');
    assert.equal(body.database, 'connected');
  });

  it('creates a waste report via POST /api/reports with generated tracking ID', async () => {
    const res = await fetch(`${baseUrl}/api/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reporter_name: 'Elena Vance',
        title: 'Plastic bottles dumped near lake trail',
        category: 'Plastic waste',
        location: 'Silver Lake',
        description: 'Large pile of single-use plastic bottles dumped beside the trailhead.',
        priority: 'High',
        submitted_at: '2026-12-10',
      }),
    });

    assert.equal(res.status, 201);
    const body = await res.json();
    createdReport = body.report;

    assert.ok(createdReport.id);
    assert.match(createdReport.tracking_id, /^ECO-\d{4}-[A-F0-9]{6}$/);
    assert.equal(createdReport.status, 'Pending');
    assert.equal(createdReport.location, 'Silver Lake');
  });

  it('rejects invalid input on POST /api/reports with 400', async () => {
    const res = await fetch(`${baseUrl}/api/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reporter_name: 'Test',
        title: 'Ok',
        category: 'Unknown',
        location: '',
        description: 'Too short',
      }),
    });

    assert.equal(res.status, 400);
    const body = await res.json();
    assert.equal(body.error, 'Validation failed');
    assert.ok(body.details);
  });

  it('retrieves reports by ID, tracking ID, and filters', async () => {
    const byId = await fetch(`${baseUrl}/api/reports/${createdReport.id}`);
    assert.equal(byId.status, 200);
    const byIdBody = await byId.json();
    assert.equal(byIdBody.report.tracking_id, createdReport.tracking_id);

    const byTracking = await fetch(`${baseUrl}/api/reports/${createdReport.tracking_id}`);
    assert.equal(byTracking.status, 200);

    const filtered = await fetch(
      `${baseUrl}/api/reports?search=${encodeURIComponent('Silver Lake')}&category=${encodeURIComponent('Plastic waste')}`
    );
    assert.equal(filtered.status, 200);
    const filteredBody = await filtered.json();
    assert.equal(filteredBody.reports.length, 1);
  });

  it('updates report status and resolution notes via PATCH /api/reports/:id', async () => {
    const res = await fetch(`${baseUrl}/api/reports/${createdReport.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        status: 'Resolved',
        resolution_notes: 'Cleared by municipal cleanup team.',
      }),
    });

    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.report.status, 'Resolved');
    assert.equal(body.report.resolution_notes, 'Cleared by municipal cleanup team.');
  });

  it('calculates real dashboard statistics from database records', async () => {
    // Add a second pending report in another area
    const secondRes = await fetch(`${baseUrl}/api/reports`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        reporter_name: 'Liam Chen',
        title: 'Overflowing hazardous battery bin',
        category: 'Hazardous waste',
        location: 'Tech Park',
        description: 'Battery disposal bin is full and leaking acid near parking bay 3.',
        priority: 'Critical',
        submitted_at: '2026-12-14',
      }),
    });
    assert.equal(secondRes.status, 201);

    const statsRes = await fetch(`${baseUrl}/api/stats`);
    assert.equal(statsRes.status, 200);
    const stats = await statsRes.json();

    assert.equal(stats.summary.total, 2);
    assert.equal(stats.summary.pending, 1);
    assert.equal(stats.summary.inProgress, 0);
    assert.equal(stats.summary.resolved, 1);
    assert.equal(stats.summary.resolutionRate, 50);

    const techPark = stats.areaStats.find((a) => a.location === 'Tech Park');
    assert.ok(techPark);
    assert.equal(techPark.urgentCount, 1);
    assert.equal(techPark.attentionLevel, 'High');
  });

  it('deletes a report and returns 404 on subsequent lookup', async () => {
    const delRes = await fetch(`${baseUrl}/api/reports/${createdReport.id}`, {
      method: 'DELETE',
    });
    assert.equal(delRes.status, 200);

    const afterRes = await fetch(`${baseUrl}/api/reports/${createdReport.id}`);
    assert.equal(afterRes.status, 404);
  });
});
