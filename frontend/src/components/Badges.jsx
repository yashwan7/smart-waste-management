export function StatusBadge({ status }) {
  const normalized = (status || 'Pending').toLowerCase().replace(/\s+/g, '-');
  return <span className={`badge badge-status-${normalized}`}>{status}</span>;
}

export function PriorityBadge({ priority }) {
  const normalized = (priority || 'Medium').toLowerCase();
  return <span className={`badge badge-priority-${normalized}`}>{priority}</span>;
}

export function AttentionBadge({ level }) {
  const normalized = (level || 'Normal').toLowerCase();
  return <span className={`badge badge-attention-${normalized}`}>{level} Attention</span>;
}
