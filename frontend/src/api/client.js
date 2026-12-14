const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/$/, '');

export function resolveAssetUrl(path) {
  if (!path) return null;
  if (path.startsWith('http://') || path.startsWith('https://')) return path;
  return `${API_BASE}${path}`;
}

async function handleResponse(res) {
  const contentType = res.headers.get('content-type') || '';
  const data = contentType.includes('application/json') ? await res.json() : null;

  if (!res.ok) {
    const err = new Error(data?.message || data?.error || `Request failed (${res.status})`);
    err.status = res.status;
    err.details = data?.details || null;
    throw err;
  }
  return data;
}

export async function fetchHealth() {
  const res = await fetch(`${API_BASE}/api/health`);
  return handleResponse(res);
}

export async function fetchStats() {
  const res = await fetch(`${API_BASE}/api/stats`);
  return handleResponse(res);
}

export async function fetchReports(filters = {}) {
  const params = new URLSearchParams();
  if (filters.search) params.set('search', filters.search);
  if (filters.category && filters.category !== 'All') params.set('category', filters.category);
  if (filters.priority && filters.priority !== 'All') params.set('priority', filters.priority);
  if (filters.status && filters.status !== 'All') params.set('status', filters.status);

  const query = params.toString();
  const res = await fetch(`${API_BASE}/api/reports${query ? `?${query}` : ''}`);
  return handleResponse(res);
}

export async function fetchReportById(idOrTrackingId) {
  const res = await fetch(`${API_BASE}/api/reports/${encodeURIComponent(idOrTrackingId)}`);
  return handleResponse(res);
}

export async function createReport(payload, imageFile = null) {
  if (imageFile) {
    const formData = new FormData();
    Object.entries(payload).forEach(([key, value]) => {
      if (value !== undefined && value !== null) {
        formData.append(key, value);
      }
    });
    formData.append('image', imageFile);

    const res = await fetch(`${API_BASE}/api/reports`, {
      method: 'POST',
      body: formData,
    });
    return handleResponse(res);
  }

  const res = await fetch(`${API_BASE}/api/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
}

export async function updateReport(id, updates) {
  const res = await fetch(`${API_BASE}/api/reports/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(updates),
  });
  return handleResponse(res);
}

export async function deleteReport(id) {
  const res = await fetch(`${API_BASE}/api/reports/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
  return handleResponse(res);
}
