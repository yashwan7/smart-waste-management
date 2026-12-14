import { Calendar, Eye, FilterX, MapPin, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { PRIORITIES, STATUSES, WASTE_CATEGORIES, formatDate } from '../constants.js';
import { PriorityBadge, StatusBadge } from './Badges.jsx';

export function TrackReportsView({ reports, loading, onSelectReport }) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [priority, setPriority] = useState('All');
  const [status, setStatus] = useState('All');

  const filteredReports = useMemo(() => {
    const q = search.trim().toLowerCase();
    return reports.filter((r) => {
      if (category !== 'All' && r.category !== category) return false;
      if (priority !== 'All' && r.priority !== priority) return false;
      if (status !== 'All' && r.status !== status) return false;
      if (q) {
        const hay = `${r.tracking_id} ${r.title} ${r.location}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [reports, search, category, priority, status]);

  const hasFilters = search || category !== 'All' || priority !== 'All' || status !== 'All';

  function resetFilters() {
    setSearch('');
    setCategory('All');
    setPriority('All');
    setStatus('All');
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2>Track Waste Reports</h2>
          <p className="page-subtitle">
            Search by tracking ID, title, or location and monitor resolution progress.
          </p>
        </div>
        <span className="count-pill">{filteredReports.length} matching report(s)</span>
      </div>

      <section className="panel filter-bar">
        <div className="search-input-wrap">
          <Search size={17} />
          <input
            type="text"
            placeholder="Search by tracking ID, title, or location..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search reports"
          />
        </div>

        <div className="filter-selects">
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="All">All Categories</option>
            {WASTE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="All">All Priorities</option>
            {PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            aria-label="Filter by status"
          >
            <option value="All">All Statuses</option>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              <FilterX size={15} />
              <span>Reset</span>
            </button>
          )}
        </div>
      </section>

      {loading && reports.length === 0 ? (
        <div className="state-box">
          <div className="spinner" />
          <p>Loading reports...</p>
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="panel state-box">
          <p>No reports match your current search or filter criteria.</p>
          {hasFilters && (
            <button type="button" className="btn btn-secondary" onClick={resetFilters}>
              Clear Filters
            </button>
          )}
        </div>
      ) : (
        <div className="report-cards-grid">
          {filteredReports.map((report) => (
            <article key={report.id} className="report-card">
              <div className="report-card-top">
                <span className="tracking-chip">{report.tracking_id}</span>
                <StatusBadge status={report.status} />
              </div>

              <h3 className="report-card-title">{report.title}</h3>
              <p className="report-card-desc">{report.description}</p>

              <div className="report-card-meta">
                <span>
                  <MapPin size={14} /> {report.location}
                </span>
                <span>
                  <Calendar size={14} /> {formatDate(report.submitted_at)}
                </span>
              </div>

              <div className="report-card-footer">
                <div className="badge-pair">
                  <PriorityBadge priority={report.priority} />
                  <span className="badge badge-neutral">{report.category}</span>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onSelectReport(report)}
                >
                  <Eye size={14} />
                  <span>Details</span>
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
