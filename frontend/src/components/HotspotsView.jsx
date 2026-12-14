import { AlertTriangle, Flame, MapPin } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AttentionBadge } from './Badges.jsx';

export function HotspotsView({ areaStats = [], loading }) {
  const urgentAreas = areaStats.filter(
    (area) => area.attentionLevel === 'Critical' || area.attentionLevel === 'High'
  );

  if (loading && areaStats.length === 0) {
    return (
      <div className="state-box">
        <div className="spinner" />
        <p>Analyzing area-wise waste hotspots...</p>
      </div>
    );
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2>Waste Hotspots</h2>
          <p className="page-subtitle">
            Locations with the highest complaint volume and open high-priority incidents requiring urgent attention.
          </p>
        </div>
      </div>

      {urgentAreas.length > 0 && (
        <section className="urgent-alert-box" aria-label="Urgent attention locations">
          <div className="urgent-alert-head">
            <AlertTriangle size={18} />
            <strong>Locations Requiring Urgent Attention ({urgentAreas.length})</strong>
          </div>
          <div className="urgent-chips">
            {urgentAreas.map((area) => (
              <span key={area.location} className="urgent-chip">
                <Flame size={14} />
                {area.location} ({area.urgentCount} urgent / {area.openCount} open)
              </span>
            ))}
          </div>
        </section>
      )}

      {areaStats.length === 0 ? (
        <div className="panel state-box">
          <p>No area data available yet. Submit waste reports to identify hotspots.</p>
        </div>
      ) : (
        <>
          <section className="panel">
            <div className="panel-header">
              <div>
                <h3>Area-Wise Report Volume</h3>
                <p className="panel-subtitle">Comparing open vs. resolved reports by neighborhood or campus zone</p>
              </div>
            </div>
            <div className="chart-wrap">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={areaStats} margin={{ top: 10, right: 16, left: -12, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
                  <XAxis dataKey="location" tick={{ fontSize: 12, fill: '#475569' }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 12, fill: '#475569' }} />
                  <Tooltip contentStyle={{ borderRadius: 10, borderColor: '#cbd5e1' }} />
                  <Legend />
                  <Bar dataKey="pending" name="Pending" stackId="a" fill="#d97706" />
                  <Bar dataKey="inProgress" name="In Progress" stackId="a" fill="#2563eb" />
                  <Bar dataKey="resolved" name="Resolved" stackId="a" fill="#059669" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="hotspots-grid">
            {areaStats.map((area, index) => (
              <article
                key={area.location}
                className={`panel hotspot-card ${
                  area.attentionLevel === 'Critical' || area.attentionLevel === 'High'
                    ? 'hotspot-urgent'
                    : ''
                }`}
              >
                <div className="hotspot-card-head">
                  <div className="hotspot-rank">#{index + 1}</div>
                  <AttentionBadge level={area.attentionLevel} />
                </div>

                <div className="hotspot-title">
                  <MapPin size={17} className="text-emerald" />
                  <h3>{area.location}</h3>
                </div>

                <div className="hotspot-metrics">
                  <div>
                    <span className="metric-num">{area.total}</span>
                    <span className="metric-lbl">Total</span>
                  </div>
                  <div>
                    <span className="metric-num">{area.pending}</span>
                    <span className="metric-lbl">Pending</span>
                  </div>
                  <div>
                    <span className="metric-num">{area.inProgress}</span>
                    <span className="metric-lbl">In Progress</span>
                  </div>
                  <div>
                    <span className="metric-num">{area.resolved}</span>
                    <span className="metric-lbl">Resolved</span>
                  </div>
                </div>
              </article>
            ))}
          </section>
        </>
      )}
    </div>
  );
}
