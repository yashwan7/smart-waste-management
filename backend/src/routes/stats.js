import express from 'express';
import { PRIORITIES, WASTE_CATEGORIES } from '../constants.js';

function formatMonthLabel(ym) {
  const [year, month] = ym.split('-').map(Number);
  if (!year || !month) return ym;
  return new Date(Date.UTC(year, month - 1, 1)).toLocaleDateString('en-US', {
    month: 'short',
    year: '2-digit',
    timeZone: 'UTC',
  });
}

function getAttentionLevel(area) {
  const openCount = area.pending + area.inProgress;
  if (area.urgentCount >= 2 || (openCount >= 3 && area.urgentCount >= 1)) {
    return 'Critical';
  }
  if (area.urgentCount >= 1 || openCount >= 3) {
    return 'High';
  }
  if (openCount >= 1) {
    return 'Moderate';
  }
  return 'Normal';
}

export function createStatsRouter(db) {
  const router = express.Router();

  // GET /api/stats
  router.get('/', (_req, res) => {
    const counts = db
      .prepare(`
        SELECT
          COUNT(*) AS total,
          COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
          COALESCE(SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END), 0) AS inProgress,
          COALESCE(SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END), 0) AS resolved
        FROM reports
      `)
      .get();

    const total = Number(counts.total || 0);
    const pending = Number(counts.pending || 0);
    const inProgress = Number(counts.inProgress || 0);
    const resolved = Number(counts.resolved || 0);
    const resolutionRate = total > 0 ? Math.round((resolved / total) * 1000) / 10 : 0;

    const categoryRows = db
      .prepare(`
        SELECT category, COUNT(*) AS count
        FROM reports
        GROUP BY category
      `)
      .all();

    const categoryMap = new Map(categoryRows.map((row) => [row.category, Number(row.count)]));
    const byCategory = WASTE_CATEGORIES.map((category) => ({
      category,
      count: categoryMap.get(category) || 0,
    }));

    const priorityRows = db
      .prepare(`
        SELECT priority, COUNT(*) AS count
        FROM reports
        GROUP BY priority
      `)
      .all();

    const priorityMap = new Map(priorityRows.map((row) => [row.priority, Number(row.count)]));
    const byPriority = PRIORITIES.map((priority) => ({
      priority,
      count: priorityMap.get(priority) || 0,
    }));

    const monthlyRows = db
      .prepare(`
        SELECT
          substr(submitted_at, 1, 7) AS month,
          COUNT(*) AS total,
          COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
          COALESCE(SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END), 0) AS inProgress,
          COALESCE(SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END), 0) AS resolved
        FROM reports
        GROUP BY substr(submitted_at, 1, 7)
        ORDER BY month ASC
      `)
      .all();

    const monthlyTrends = monthlyRows.map((row) => ({
      month: row.month,
      label: formatMonthLabel(row.month),
      total: Number(row.total),
      pending: Number(row.pending),
      inProgress: Number(row.inProgress),
      resolved: Number(row.resolved),
    }));

    const areaRows = db
      .prepare(`
        SELECT
          location,
          COUNT(*) AS total,
          COALESCE(SUM(CASE WHEN status = 'Pending' THEN 1 ELSE 0 END), 0) AS pending,
          COALESCE(SUM(CASE WHEN status = 'In Progress' THEN 1 ELSE 0 END), 0) AS inProgress,
          COALESCE(SUM(CASE WHEN status = 'Resolved' THEN 1 ELSE 0 END), 0) AS resolved,
          COALESCE(SUM(CASE WHEN status != 'Resolved' AND priority IN ('High', 'Critical') THEN 1 ELSE 0 END), 0) AS urgentCount
        FROM reports
        GROUP BY location
        ORDER BY total DESC, urgentCount DESC, location ASC
      `)
      .all();

    const areaStats = areaRows.map((row) => {
      const area = {
        location: row.location,
        total: Number(row.total),
        pending: Number(row.pending),
        inProgress: Number(row.inProgress),
        resolved: Number(row.resolved),
        urgentCount: Number(row.urgentCount),
      };
      return {
        ...area,
        openCount: area.pending + area.inProgress,
        attentionLevel: getAttentionLevel(area),
      };
    });

    const recentReports = db
      .prepare(`
        SELECT * FROM reports
        ORDER BY datetime(created_at) DESC, id DESC
        LIMIT 5
      `)
      .all();

    return res.json({
      summary: {
        total,
        pending,
        inProgress,
        resolved,
        resolutionRate,
      },
      byCategory,
      byPriority,
      monthlyTrends,
      areaStats,
      recentReports,
    });
  });

  return router;
}
