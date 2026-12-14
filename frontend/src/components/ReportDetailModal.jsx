import { Calendar, CheckCircle2, Clock, MapPin, Tag, User, Wrench, X } from 'lucide-react';
import { resolveAssetUrl } from '../api/client.js';
import { formatDate, formatDateTime } from '../constants.js';
import { PriorityBadge, StatusBadge } from './Badges.jsx';

const STEPS = [
  { key: 'Pending', label: 'Submitted & Pending', icon: Clock },
  { key: 'In Progress', label: 'Collection In Progress', icon: Wrench },
  { key: 'Resolved', label: 'Resolved & Verified', icon: CheckCircle2 },
];

export function ReportDetailModal({ report, onClose }) {
  if (!report) return null;

  const currentStepIdx = Math.max(
    0,
    STEPS.findIndex((s) => s.key === report.status)
  );
  const imageSrc = resolveAssetUrl(report.image_url);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-card modal-lg"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-labelledby="detail-modal-title"
      >
        <div className="modal-header">
          <div>
            <span className="tracking-chip">{report.tracking_id}</span>
            <h2 id="detail-modal-title" className="modal-title">
              {report.title}
            </h2>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            <X size={20} />
          </button>
        </div>

        <div className="modal-body">
          <div className="detail-badges">
            <StatusBadge status={report.status} />
            <PriorityBadge priority={report.priority} />
            <span className="badge badge-neutral">
              <Tag size={12} /> {report.category}
            </span>
          </div>

          <div className="stepper" aria-label="Status progression">
            {STEPS.map((step, idx) => {
              const Icon = step.icon;
              const completed = idx <= currentStepIdx;
              const active = idx === currentStepIdx;
              return (
                <div
                  key={step.key}
                  className={`stepper-step ${completed ? 'step-done' : ''} ${active ? 'step-active' : ''}`}
                >
                  <div className="step-circle">
                    <Icon size={16} />
                  </div>
                  <span className="step-label">{step.label}</span>
                </div>
              );
            })}
          </div>

          <div className="detail-meta-grid">
            <div className="meta-item">
              <User size={15} />
              <div>
                <span className="meta-label">Reporter</span>
                <span className="meta-value">{report.reporter_name}</span>
              </div>
            </div>
            <div className="meta-item">
              <MapPin size={15} />
              <div>
                <span className="meta-label">Location / Area</span>
                <span className="meta-value">{report.location}</span>
              </div>
            </div>
            <div className="meta-item">
              <Calendar size={15} />
              <div>
                <span className="meta-label">Submitted Date</span>
                <span className="meta-value">{formatDate(report.submitted_at)}</span>
              </div>
            </div>
            <div className="meta-item">
              <Clock size={15} />
              <div>
                <span className="meta-label">Last Updated</span>
                <span className="meta-value">{formatDateTime(report.updated_at)}</span>
              </div>
            </div>
          </div>

          <div className="detail-section">
            <h3>Issue Description</h3>
            <p className="detail-description">{report.description}</p>
          </div>

          {report.resolution_notes && (
            <div className="detail-section resolution-box">
              <h3>Resolution Notes</h3>
              <p>{report.resolution_notes}</p>
            </div>
          )}

          {imageSrc && (
            <div className="detail-section">
              <h3>Attached Photo</h3>
              <img src={imageSrc} alt={report.title} className="detail-image" />
            </div>
          )}

          <div className="detail-timestamps">
            <span>Created: {formatDateTime(report.created_at)}</span>
            <span>Updated: {formatDateTime(report.updated_at)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
