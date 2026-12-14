export const statuses = [
  "Pending",
  "In Progress",
  "Resolved"
];

export function updateStatus(report, status) {
  if (!statuses.includes(status)) {
    throw new Error("Invalid status");
  }

  return {
    ...report,
    status,
    updatedAt: new Date().toISOString()
  };
}
