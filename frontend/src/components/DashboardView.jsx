import {
  Activity,
  CheckCircle2,
  Clock,
  FileText,
  MapPin,
  RefreshCw,
  TrendingUp,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { formatDate } from '../constants.js';
import { AttentionBadge, PriorityBadge, StatusBadge } from './Badges.jsx';

export function DashboardView({ stats, loading, onRefresh, onSelectReport, onNavigate }) {
  if (loading && !stats) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Loading environmental dashboard metrics...</p>
      </div>
    );
  }

  const summary = stats?.summary || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    resolutionRate: 0,
  };

  const categoryData = (stats?.byCategory || []).map((item) => ({
    name: item.category.replace(' waste', ''),
    fullCategory: item.category,
    count: item.count,
  }));

  const monthlyData = stats?.monthlyTrends || [];
  const areaStats = stats?.areaStats || [];
  const recentReports = stats?.recentReports || [];

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2>Environmental Overview</h2>
          <p className="page-subtitle">
            Real-time waste issue reporting, collection progress, and municipal resolution analytics.
          </p>
        </div>
        <div className="header-actions">
          <button type="button" className="btn btn-secondary" onClick={onRefresh} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spin' : ''} />
            <span>Refresh</span>
          </button>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('report')}>
            Report Waste Issue
          </button>
        </div>
      </div>

      <section className="kpi-grid" aria-label="Key metrics">
        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Total Reports</span>
            <span className="kpi-icon kpi-icon-neutral">
              <FileText size={18} />
            </span>
          </div>
          <div className="kpi-value">{summary.total}</div>
          <p className="kpi-foot">All recorded incidents</p>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Pending</span>
            <span className="kpi-icon kpi-icon-amber">
              <Clock size={18} />
            </span>
          </div>
          <div className="kpi-value">{summary.pending}</div>
          <p className="kpi-foot">Awaiting crew dispatch</p>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">In Progress</span>
            <span className="kpi-icon kpi-icon-blue">
              <Activity size={18} />
            </span>
          </div>
          <div className="kpi-value">{summary.inProgress}</div>
          <p className="kpi-foot">Active field collection</p>
        </article>

        <article className="kpi-card">
          <div className="kpi-top">
            <span className="kpi-label">Resolved</span>
            <span className="kpi-icon kpi-icon-emerald">
              <CheckCircle2 size={18} />
            </span>
          </div>
          <div className="kpi-value">{summary.resolved}</div>
          <p className="kpi-foot">Cleared & verified</p>
        </article>

        <article className="kpi-card kpi-card-highlight">
          <div className="kpi-top">
            <span className="kpi-label">Resolution Rate</span>
            <span className="kpi-icon kpi-icon-forest">
              <TrendingUp size={18} />
            </span>
          </div>
          <div className="kpi-value">{summary.resolutionRate}%</div>
          <div className="progress-track" aria-hidden="true">
            <div className="progress-fill" style={{ width: `${Math.min(100, summary.resolutionRate)}%` }} />
          </div>
        </article>
      </section>

      <section className="charts-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Waste Category Distribution</h3>
              <p className="panel-subtitle">Breakdown of reported incidents by waste type</p>
            </div>
          </div>
          {summary.total === 0 ? (
            <div className="empty-chart">Submit or seed reports to view category distribution.</div>
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={270}>
                <BarChart data={categoryData} margin={{ top: 10, right: 12, left: -12, bottom: 18 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} interval={0} angle={-15} textAnchor="end" />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip
                    formatter={(value) => [value, 'Reports']}
                    labelFormatter={(_label, payload) => payload?.[0]?.payload?.fullCategory || ''}
                    contentStyle={{ borderRadius: 10, borderColor: '#cbd5e1' }}
                  />
                  <Bar dataKey="count" fill="#059669" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Monthly Reporting Trends</h3>
              <p className="panel-subtitle">Total submissions vs. resolved issues over time</p>
            </div>
          </div>
          {monthlyData.length === 0 ? (
            <div className="empty-chart">No monthly trend data recorded yet.</div>
          ) : (
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={270}>
                <AreaChart data={monthlyData} margin={{ top: 10, right: 16, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#cbd5e1' }} />
                  <Area
                    type="monotone"
                    dataKey="total"
                    name="Total Reports"
                    stroke="#14532d"
                    fill="#dcfce7"
                    strokeWidth={2}
                  />
                  <Area
                    type="monotone"
                    dataKey="resolved"
                    name="Resolved"
                    stroke="#059669"
                    fill="#a7f3d0"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </article>
      </section>

      <section className="dashboard-bottom-grid">
        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Recent Waste Reports</h3>
              <p className="panel-subtitle">Latest submissions across all zones</p>
            </div>
            <button type="button" className="btn-link" onClick={() => onNavigate('track')}>
              View all
            </button>
          </div>
          {recentReports.length === 0 ? (
            <div className="empty-state-inline">
              No waste reports yet. Use <strong>Report Issue</strong> to log the first incident.
            </div>
          ) : (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Tracking ID</th>
                    <th>Issue</th>
                    <th>Location</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentReports.map((report) => (
                    <tr
                      key={report.id}
                      className="clickable-row"
                      onClick={() => onSelectReport(report)}
                    >
                      <td>
                        <span className="tracking-chip">{report.tracking_id}</span>
                      </td>
                      <td className="cell-title">{report.title}</td>
                      <td>{report.location}</td>
                      <td>
                        <PriorityBadge priority={report.priority} />
                      </td>
                      <td>
                        <StatusBadge status={report.status} />
                      </td>
                      <td>{formatDate(report.submitted_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </article>

        <article className="panel">
          <div className="panel-header">
            <div>
              <h3>Area-Wise Statistics</h3>
              <p className="panel-subtitle">Top reporting zones</p>
            </div>
            <button type="button" className="btn-link" onClick={() => onNavigate('hotspots')}>
              Hotspots
            </button>
          </div>
          {areaStats.length === 0 ? (
            <div className="empty-state-inline">No area statistics available yet.</div>
          ) : (
            <ul className="area-list">
              {areaStats.slice(0, 5).map((area) => (
                <li key={area.location} className="area-list-item">
                  <div className="area-info">
                    <div className="area-name-row">
                      <MapPin size={15} className="text-emerald" />
                      <strong>{area.location}</strong>
                    </div>
                    <span className="area-meta">
                      {area.total} total · {area.openCount} open · {area.resolved} resolved
                    </span>
                  </div>
                  <AttentionBadge level={area.attentionLevel} />
                </li>
              ))}
            </ul>
          )}
        </article>
      </section>
    </div>
  );
}
