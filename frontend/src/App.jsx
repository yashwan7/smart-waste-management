import { useCallback, useEffect, useState } from 'react';
import { fetchHealth, fetchReports, fetchStats } from './api/client.js';
import { AdminView } from './components/AdminView.jsx';
import { DashboardView } from './components/DashboardView.jsx';
import { HotspotsView } from './components/HotspotsView.jsx';
import { ReportDetailModal } from './components/ReportDetailModal.jsx';
import { ReportFormView } from './components/ReportFormView.jsx';
import { Sidebar } from './components/Sidebar.jsx';
import { ToastContainer } from './components/ToastContainer.jsx';
import { TrackReportsView } from './components/TrackReportsView.jsx';

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [apiHealthy, setApiHealthy] = useState(false);
  const [stats, setStats] = useState(null);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedReport, setSelectedReport] = useState(null);
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadAllData = useCallback(
    async ({ silent = false } = {}) => {
      if (!silent) setLoading(true);
      try {
        const [healthRes, statsRes, reportsRes] = await Promise.all([
          fetchHealth(),
          fetchStats(),
          fetchReports(),
        ]);
        setApiHealthy(healthRes?.status === 'ok');
        setStats(statsRes);
        setReports(reportsRes?.reports || []);
      } catch (err) {
        setApiHealthy(false);
        addToast(err.message || 'Unable to connect to EcoTrack API.', 'error');
      } finally {
        setLoading(false);
      }
    },
    [addToast]
  );

  useEffect(() => {
    let active = true;
    Promise.all([fetchHealth(), fetchStats(), fetchReports()])
      .then(([healthRes, statsRes, reportsRes]) => {
        if (!active) return;
        setApiHealthy(healthRes?.status === 'ok');
        setStats(statsRes);
        setReports(reportsRes?.reports || []);
      })
      .catch((err) => {
        if (!active) return;
        setApiHealthy(false);
        addToast(err.message || 'Unable to connect to EcoTrack API.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [addToast]);

  return (
    <div className="app-shell">
      <Sidebar
        activeTab={activeTab}
        onSelectTab={setActiveTab}
        apiHealthy={apiHealthy}
        mobileOpen={mobileMenuOpen}
        onToggleMobile={() => setMobileMenuOpen((prev) => !prev)}
      />

      <main className="main-content">
        <div className="content-container">
          {activeTab === 'dashboard' && (
            <DashboardView
              stats={stats}
              loading={loading}
              onRefresh={loadAllData}
              onSelectReport={setSelectedReport}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'report' && (
            <ReportFormView
              onCreated={loadAllData}
              onNotify={addToast}
              onNavigateTrack={() => setActiveTab('track')}
            />
          )}

          {activeTab === 'track' && (
            <TrackReportsView
              reports={reports}
              loading={loading}
              onSelectReport={setSelectedReport}
            />
          )}

          {activeTab === 'hotspots' && (
            <HotspotsView areaStats={stats?.areaStats || []} loading={loading} />
          )}

          {activeTab === 'admin' && (
            <AdminView
              reports={reports}
              stats={stats}
              onDataChanged={loadAllData}
              onNotify={addToast}
              onSelectReport={setSelectedReport}
            />
          )}
        </div>
      </main>

      <ReportDetailModal
        report={selectedReport}
        onClose={() => setSelectedReport(null)}
      />

      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
}

export default App;
