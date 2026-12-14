import { AlertCircle, Edit3, Eye, Save, Trash2, X } from 'lucide-react';
import { useState } from 'react';
import { deleteReport, updateReport } from '../api/client.js';
import { PRIORITIES, STATUSES, WASTE_CATEGORIES, formatDate } from '../constants.js';
import { PriorityBadge, StatusBadge } from './Badges.jsx';

export function AdminView({ reports, stats, onDataChanged, onNotify, onSelectReport }) {
  const [editingReport, setEditingReport] = useState(null);
  const [editForm, setEditForm] = useState({});
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const summary = stats?.summary || {
    total: 0,
    pending: 0,
    inProgress: 0,
    resolved: 0,
    resolutionRate: 0,
  };

  function openEditModal(report) {
    setEditingReport(report);
    setEditForm({
      title: report.title,
      category: report.category,
      location: report.location,
      priority: report.priority,
      status: report.status,
      description: report.description,
      resolution_notes: report.resolution_notes || '',
    });
  }

  async function handleQuickStatusChange(report, nextStatus) {
    try {
      await updateReport(report.id, { status: nextStatus });
      onNotify(`Updated ${report.tracking_id} to "${nextStatus}".`, 'success');
      onDataChanged();
    } catch (err) {
      onNotify(err.message || 'Failed to update status.', 'error');
    }
  }

  async function handleSaveEdit(e) {
    e.preventDefault();
    if (!editingReport) return;
    setSaving(true);
    try {
      await updateReport(editingReport.id, editForm);
      onNotify(`Saved changes for ${editingReport.tracking_id}.`, 'success');
      setEditingReport(null);
      onDataChanged();
    } catch (err) {
      onNotify(err.message || 'Failed to save changes.', 'error');
    } finally {
      setSaving(false);
    }
  }

  async function handleConfirmDelete() {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      await deleteReport(confirmDelete.id);
      onNotify(`Deleted report ${confirmDelete.tracking_id}.`, 'success');
      setConfirmDelete(null);
      onDataChanged();
    } catch (err) {
      onNotify(err.message || 'Failed to delete report.', 'error');
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2>Admin Management</h2>
          <p className="page-subtitle">
            Manage reported waste issues, update collection statuses, record resolution notes, and monitor performance.
          </p>
        </div>
      </div>

      <div className="demo-notice" role="note">
        <AlertCircle size={18} />
        <div>
          <strong>Local Demonstration Mode:</strong> Admin management actions (editing, status updates, and
          deletions) are not protected by authentication in this local college project build.
        </div>
      </div>

      <section className="admin-stats-strip">
        <div className="mini-stat">
          <span>Total Issues</span>
          <strong>{summary.total}</strong>
        </div>
        <div className="mini-stat">
          <span>Pending</span>
          <strong>{summary.pending}</strong>
        </div>
        <div className="mini-stat">
          <span>In Progress</span>
          <strong>{summary.inProgress}</strong>
        </div>
        <div className="mini-stat">
          <span>Resolved</span>
          <strong>{summary.resolved}</strong>
        </div>
        <div className="mini-stat">
          <span>Resolution Rate</span>
          <strong>{summary.resolutionRate}%</strong>
        </div>
      </section>

      <section className="panel">
        <div className="panel-header">
          <div>
            <h3>All Waste Reports ({reports.length})</h3>
            <p className="panel-subtitle">Use the status dropdown for quick updates or Edit for full details and notes</p>
          </div>
        </div>

        {reports.length === 0 ? (
          <div className="empty-state-inline">No reports in the database yet.</div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tracking ID</th>
                  <th>Title & Location</th>
                  <th>Category</th>
                  <th>Priority</th>
                  <th>Status</th>
                  <th>Submitted</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {reports.map((report) => (
                  <tr key={report.id}>
                    <td>
                      <span className="tracking-chip">{report.tracking_id}</span>
                    </td>
                    <td>
                      <div className="cell-title">{report.title}</div>
                      <div className="cell-sub">{report.location}</div>
                    </td>
                    <td>{report.category}</td>
                    <td>
                      <PriorityBadge priority={report.priority} />
                    </td>
                    <td>
                      <div className="status-control">
                        <StatusBadge status={report.status} />
                        <select
                          aria-label={`Change status for ${report.tracking_id}`}
                          value={report.status}
                          onChange={(e) => handleQuickStatusChange(report, e.target.value)}
                          className="inline-select"
                        >
                          {STATUSES.map((s) => (
                            <option key={s} value={s}>
                              {s}
                            </option>
                          ))}
                        </select>
                      </div>
                    </td>
                    <td>{formatDate(report.submitted_at)}</td>
                    <td>
                      <div className="action-buttons">
                        <button
                          type="button"
                          className="icon-btn"
                          title="View Details"
                          onClick={() => onSelectReport(report)}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn"
                          title="Edit Report & Notes"
                          onClick={() => openEditModal(report)}
                        >
                          <Edit3 size={16} />
                        </button>
                        <button
                          type="button"
                          className="icon-btn icon-btn-danger"
                          title="Delete Report"
                          onClick={() => setConfirmDelete(report)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {editingReport && (
        <div className="modal-backdrop" onClick={() => setEditingReport(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header">
              <div>
                <span className="tracking-chip">{editingReport.tracking_id}</span>
                <h3 className="modal-title">Edit Report & Resolution Notes</h3>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setEditingReport(null)}
                aria-label="Close edit dialog"
              >
                <X size={20} />
              </button>
            </div>

            <form className="modal-body" onSubmit={handleSaveEdit}>
              <div className="form-grid">
                <div className="form-field form-field-full">
                  <label htmlFor="edit-title">Issue Title</label>
                  <input
                    id="edit-title"
                    type="text"
                    value={editForm.title}
                    onChange={(e) => setEditForm((p) => ({ ...p, title: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-category">Category</label>
                  <select
                    id="edit-category"
                    value={editForm.category}
                    onChange={(e) => setEditForm((p) => ({ ...p, category: e.target.value }))}
                  >
                    {WASTE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="edit-location">Location</label>
                  <input
                    id="edit-location"
                    type="text"
                    value={editForm.location}
                    onChange={(e) => setEditForm((p) => ({ ...p, location: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-field">
                  <label htmlFor="edit-priority">Priority</label>
                  <select
                    id="edit-priority"
                    value={editForm.priority}
                    onChange={(e) => setEditForm((p) => ({ ...p, priority: e.target.value }))}
                  >
                    {PRIORITIES.map((pr) => (
                      <option key={pr} value={pr}>
                        {pr}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="edit-status">Status</label>
                  <select
                    id="edit-status"
                    value={editForm.status}
                    onChange={(e) => setEditForm((p) => ({ ...p, status: e.target.value }))}
                  >
                    {STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-field form-field-full">
                  <label htmlFor="edit-desc">Description</label>
                  <textarea
                    id="edit-desc"
                    rows={3}
                    value={editForm.description}
                    onChange={(e) => setEditForm((p) => ({ ...p, description: e.target.value }))}
                    required
                  />
                </div>

                <div className="form-field form-field-full">
                  <label htmlFor="edit-notes">Resolution Notes</label>
                  <textarea
                    id="edit-notes"
                    rows={3}
                    placeholder="Add dispatch details, crew notes, or cleanup confirmation..."
                    value={editForm.resolution_notes}
                    onChange={(e) => setEditForm((p) => ({ ...p, resolution_notes: e.target.value }))}
                  />
                </div>
              </div>

              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setEditingReport(null)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={saving}>
                  <Save size={15} />
                  <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {confirmDelete && (
        <div className="modal-backdrop" onClick={() => setConfirmDelete(null)}>
          <div className="modal-card modal-sm" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
            <div className="modal-header">
              <h3 className="modal-title">Confirm Deletion</h3>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setConfirmDelete(null)}
                aria-label="Close confirmation"
              >
                <X size={20} />
              </button>
            </div>
            <div className="modal-body">
              <p>
                Are you sure you want to permanently delete report{' '}
                <strong>{confirmDelete.tracking_id}</strong> ({confirmDelete.title})?
              </p>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setConfirmDelete(null)}>
                  Cancel
                </button>
                <button
                  type="button"
                  className="btn btn-danger"
                  onClick={handleConfirmDelete}
                  disabled={deleting}
                >
                  <Trash2 size={15} />
                  <span>{deleting ? 'Deleting...' : 'Delete Report'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
