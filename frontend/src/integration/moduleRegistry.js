/**
 * Teammate Feature Module Integration Registry
 *
 * Expected teammate modules (to be added via reviewed Pull Requests):
 * - frontend/src/modules/reportIssue.mjs     (branch: feature/report-issue)
 * - frontend/src/modules/statusTracking.mjs  (branch: feature/status-tracking)
 * - frontend/src/modules/dashboard.mjs       (branch: feature/admin-dashboard)
 *
 * Using Vite's import.meta.glob keeps the core app buildable and lint-clean
 * before those branches are merged, while automatically discovering them once present.
 */
const discoveredModules = import.meta.glob('../modules/*.mjs', { eager: true });

export const EXPECTED_TEAM_MODULES = [
  {
    key: 'reportIssue',
    branch: 'feature/report-issue',
    file: 'frontend/src/modules/reportIssue.mjs',
    path: '../modules/reportIssue.mjs',
  },
  {
    key: 'statusTracking',
    branch: 'feature/status-tracking',
    file: 'frontend/src/modules/statusTracking.mjs',
    path: '../modules/statusTracking.mjs',
  },
  {
    key: 'dashboard',
    branch: 'feature/admin-dashboard',
    file: 'frontend/src/modules/dashboard.mjs',
    path: '../modules/dashboard.mjs',
  },
];

export function getIntegratedModules() {
  return EXPECTED_TEAM_MODULES.map((entry) => ({
    ...entry,
    loaded: Boolean(discoveredModules[entry.path]),
    exports: discoveredModules[entry.path] || null,
  }));
}
