import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import multer from 'multer';
import { validateCreateReport, validateUpdateReport } from '../validation.js';

const ALLOWED_IMAGE_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/gif',
]);

function generateTrackingId() {
  const year = new Date().getFullYear();
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `ECO-${year}-${suffix}`;
}

function findReportByIdentifier(db, identifier) {
  if (/^\d+$/.test(String(identifier))) {
    const byId = db.prepare('SELECT * FROM reports WHERE id = ?').get(Number(identifier));
    if (byId) return byId;
  }
  return db
    .prepare('SELECT * FROM reports WHERE UPPER(tracking_id) = UPPER(?)')
    .get(String(identifier));
}

export function createReportsRouter(db, uploadDir) {
  const router = express.Router();

  fs.mkdirSync(uploadDir, { recursive: true });

  const storage = multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname || '').toLowerCase() || '.jpg';
      const safeExt = ['.jpg', '.jpeg', '.png', '.webp', '.gif'].includes(ext) ? ext : '.jpg';
      cb(null, `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${safeExt}`);
    },
  });

  const upload = multer({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 },
    fileFilter: (_req, file, cb) => {
      if (ALLOWED_IMAGE_TYPES.has(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new multer.MulterError('LIMIT_UNEXPECTED_FILE', 'Only JPEG, PNG, WebP, and GIF images are allowed.'));
      }
    },
  });

  const optionalImageUpload = (req, res, next) => {
    const contentType = req.headers['content-type'] || '';
    if (!contentType.includes('multipart/form-data')) {
      return next();
    }
    upload.single('image')(req, res, (err) => {
      if (err) {
        const message =
          err.code === 'LIMIT_FILE_SIZE'
            ? 'Image size must be 5 MB or less.'
            : err.field || err.message || 'Invalid image upload.';
        return res.status(400).json({ error: 'Invalid upload', message });
      }
      return next();
    });
  };

  // POST /api/reports
  router.post('/', optionalImageUpload, (req, res) => {
    const { valid, errors, data } = validateCreateReport(req.body);
    if (!valid) {
      if (req.file) {
        fs.rmSync(req.file.path, { force: true });
      }
      return res.status(400).json({
        error: 'Validation failed',
        details: errors,
      });
    }

    const now = new Date().toISOString();
    const imageUrl = req.file ? `/uploads/${req.file.filename}` : null;

    let trackingId = generateTrackingId();
    for (let i = 0; i < 5; i += 1) {
      const exists = db.prepare('SELECT 1 FROM reports WHERE tracking_id = ?').get(trackingId);
      if (!exists) break;
      trackingId = generateTrackingId();
    }

    const insertStmt = db.prepare(`
      INSERT INTO reports (
        tracking_id, reporter_name, title, category, location,
        description, priority, status, image_url, resolution_notes,
        submitted_at, created_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, 'Pending', ?, '', ?, ?, ?)
    `);

    const result = insertStmt.run(
      trackingId,
      data.reporter_name,
      data.title,
      data.category,
      data.location,
      data.description,
      data.priority,
      imageUrl,
      data.submitted_at,
      now,
      now
    );

    const created = db
      .prepare('SELECT * FROM reports WHERE id = ?')
      .get(Number(result.lastInsertRowid));

    return res.status(201).json({ report: created });
  });

  // GET /api/reports
  router.get('/', (req, res) => {
    const { search, category, priority, status } = req.query;
    const conditions = [];
    const params = [];

    if (typeof search === 'string' && search.trim()) {
      const term = `%${search.trim()}%`;
      conditions.push('(tracking_id LIKE ? OR title LIKE ? OR location LIKE ?)');
      params.push(term, term, term);
    }

    if (typeof category === 'string' && category.trim() && category !== 'All') {
      conditions.push('category = ?');
      params.push(category.trim());
    }

    if (typeof priority === 'string' && priority.trim() && priority !== 'All') {
      conditions.push('priority = ?');
      params.push(priority.trim());
    }

    if (typeof status === 'string' && status.trim() && status !== 'All') {
      conditions.push('status = ?');
      params.push(status.trim());
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const sql = `
      SELECT * FROM reports
      ${whereClause}
      ORDER BY datetime(created_at) DESC, id DESC
    `;

    const reports = db.prepare(sql).all(...params);
    return res.json({ reports, total: reports.length });
  });

  // GET /api/reports/:id
  router.get('/:id', (req, res) => {
    const report = findReportByIdentifier(db, req.params.id);
    if (!report) {
      return res.status(404).json({ error: 'Report not found' });
    }
    return res.json({ report });
  });

  // PATCH /api/reports/:id
  router.patch('/:id', (req, res) => {
    const existing = findReportByIdentifier(db, req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const { valid, errors, data } = validateUpdateReport(req.body);
    if (!valid) {
      return res.status(400).json({
        error: 'Validation failed',
        details: errors,
      });
    }

    const setClauses = [];
    const params = [];

    for (const [key, value] of Object.entries(data)) {
      setClauses.push(`${key} = ?`);
      params.push(value);
    }

    const now = new Date().toISOString();
    setClauses.push('updated_at = ?');
    params.push(now);
    params.push(existing.id);

    db.prepare(`UPDATE reports SET ${setClauses.join(', ')} WHERE id = ?`).run(...params);
    const updated = db.prepare('SELECT * FROM reports WHERE id = ?').get(existing.id);

    return res.json({ report: updated });
  });

  // DELETE /api/reports/:id
  router.delete('/:id', (req, res) => {
    const existing = findReportByIdentifier(db, req.params.id);
    if (!existing) {
      return res.status(404).json({ error: 'Report not found' });
    }

    db.prepare('DELETE FROM reports WHERE id = ?').run(existing.id);

    if (existing.image_url) {
      const filename = path.basename(existing.image_url);
      fs.rmSync(path.join(uploadDir, filename), { force: true });
    }

    return res.json({ deleted: true, id: existing.id, tracking_id: existing.tracking_id });
  });

  return router;
}
