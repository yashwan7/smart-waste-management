import { Check, Copy, ImagePlus, Send, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { createReport } from '../api/client.js';
import { PRIORITIES, WASTE_CATEGORIES, getTodayInputDate } from '../constants.js';

const INITIAL_FORM = () => ({
  reporter_name: '',
  title: '',
  category: WASTE_CATEGORIES[0],
  location: '',
  description: '',
  priority: 'Medium',
  submitted_at: getTodayInputDate(),
});

export function ReportFormView({ onCreated, onNotify, onNavigateTrack }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submittedReport, setSubmittedReport] = useState(null);
  const [copied, setCopied] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  }

  function handleImageChange(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onNotify('Please select a valid image file (JPEG, PNG, WebP, or GIF).', 'error');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      onNotify('Image size must be 5 MB or less.', 'error');
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  function clearImage() {
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImageFile(null);
    setImagePreview('');
  }

  function validateClient() {
    const nextErrors = {};
    if (!form.reporter_name.trim()) nextErrors.reporter_name = 'Reporter name is required.';
    if (form.title.trim().length < 3) nextErrors.title = 'Title must be at least 3 characters.';
    if (!WASTE_CATEGORIES.includes(form.category)) nextErrors.category = 'Select a valid category.';
    if (!form.location.trim()) nextErrors.location = 'Location or area is required.';
    if (form.description.trim().length < 10) {
      nextErrors.description = 'Description must be at least 10 characters.';
    }
    if (!PRIORITIES.includes(form.priority)) nextErrors.priority = 'Select a valid priority.';
    if (!form.submitted_at) nextErrors.submitted_at = 'Submission date is required.';
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validateClient()) {
      onNotify('Please fix the highlighted form fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const { report } = await createReport(form, imageFile);
      setSubmittedReport(report);
      setForm(INITIAL_FORM());
      clearImage();
      setErrors({});
      onNotify(`Report submitted (${report.tracking_id}).`, 'success');
      onCreated();
    } catch (err) {
      if (err.details) setErrors(err.details);
      onNotify(err.message || 'Failed to submit waste report.', 'error');
    } finally {
      setSubmitting(false);
    }
  }

  async function copyTrackingId() {
    if (!submittedReport?.tracking_id) return;
    try {
      await navigator.clipboard.writeText(submittedReport.tracking_id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      onNotify('Copy failed; please copy the tracking ID manually.', 'info');
    }
  }

  return (
    <div className="page-stack">
      <div className="page-header">
        <div>
          <h2>Report Waste Issue</h2>
          <p className="page-subtitle">
            Submit a new waste incident for municipal dispatch and receive an automatic tracking ID.
          </p>
        </div>
      </div>

      {submittedReport && (
        <div className="success-banner" role="status">
          <div>
            <strong>Report Submitted Successfully!</strong>
            <p>
              Your tracking ID is <span className="tracking-chip">{submittedReport.tracking_id}</span>.
              Save this ID to monitor collection and resolution status.
            </p>
          </div>
          <div className="banner-actions">
            <button type="button" className="btn btn-secondary" onClick={copyTrackingId}>
              {copied ? <Check size={16} /> : <Copy size={16} />}
              <span>{copied ? 'Copied' : 'Copy ID'}</span>
            </button>
            <button type="button" className="btn btn-primary" onClick={onNavigateTrack}>
              Track Report
            </button>
          </div>
        </div>
      )}

      <form className="panel form-panel" onSubmit={handleSubmit} noValidate>
        <div className="form-grid">
          <div className="form-field">
            <label htmlFor="reporter_name">Reporter Name *</label>
            <input
              id="reporter_name"
              type="text"
              placeholder="e.g., Aarav Sharma"
              value={form.reporter_name}
              onChange={(e) => updateField('reporter_name', e.target.value)}
              className={errors.reporter_name ? 'input-error' : ''}
            />
            {errors.reporter_name && <span className="field-error">{errors.reporter_name}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="submitted_at">Submission Date *</label>
            <input
              id="submitted_at"
              type="date"
              value={form.submitted_at}
              onChange={(e) => updateField('submitted_at', e.target.value)}
              className={errors.submitted_at ? 'input-error' : ''}
            />
            {errors.submitted_at && <span className="field-error">{errors.submitted_at}</span>}
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="title">Waste Issue Title *</label>
            <input
              id="title"
              type="text"
              placeholder="e.g., Overflowing plastic recycling bin near Central Market"
              value={form.title}
              onChange={(e) => updateField('title', e.target.value)}
              className={errors.title ? 'input-error' : ''}
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="category">Waste Category *</label>
            <select
              id="category"
              value={form.category}
              onChange={(e) => updateField('category', e.target.value)}
              className={errors.category ? 'input-error' : ''}
            >
              {WASTE_CATEGORIES.map((cat) => (
                <option key={cat} value={cat}>
                  {cat}
                </option>
              ))}
            </select>
            {errors.category && <span className="field-error">{errors.category}</span>}
          </div>

          <div className="form-field">
            <label htmlFor="priority">Priority Level *</label>
            <select
              id="priority"
              value={form.priority}
              onChange={(e) => updateField('priority', e.target.value)}
              className={errors.priority ? 'input-error' : ''}
            >
              {PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            {errors.priority && <span className="field-error">{errors.priority}</span>}
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="location">Location or Area *</label>
            <input
              id="location"
              type="text"
              placeholder="e.g., Downtown Market, North Campus, Riverside Avenue"
              value={form.location}
              onChange={(e) => updateField('location', e.target.value)}
              className={errors.location ? 'input-error' : ''}
            />
            {errors.location && <span className="field-error">{errors.location}</span>}
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="description">Detailed Description *</label>
            <textarea
              id="description"
              rows={4}
              placeholder="Describe the waste issue, exact landmark, volume, and any health/safety hazards..."
              value={form.description}
              onChange={(e) => updateField('description', e.target.value)}
              className={errors.description ? 'input-error' : ''}
            />
            {errors.description && <span className="field-error">{errors.description}</span>}
          </div>

          <div className="form-field form-field-full">
            <label htmlFor="image">Optional Photo Evidence (Max 5 MB)</label>
            {!imagePreview ? (
              <label htmlFor="image" className="upload-dropzone">
                <ImagePlus size={22} />
                <span>Click to attach a photo (JPEG, PNG, WebP, GIF)</span>
                <input
                  id="image"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                  hidden
                />
              </label>
            ) : (
              <div className="image-preview-box">
                <img src={imagePreview} alt="Upload preview" className="image-preview" />
                <button type="button" className="btn btn-danger-outline" onClick={clearImage}>
                  <Trash2 size={15} />
                  <span>Remove Photo</span>
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Send size={16} />
            <span>{submitting ? 'Submitting...' : 'Submit Waste Report'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
