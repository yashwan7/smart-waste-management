import {
  ClipboardList,
  Flame,
  LayoutDashboard,
  Leaf,
  Menu,
  PlusCircle,
  ShieldCheck,
  X,
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'report', label: 'Report Issue', icon: PlusCircle },
  { id: 'track', label: 'Track Reports', icon: ClipboardList },
  { id: 'hotspots', label: 'Waste Hotspots', icon: Flame },
  { id: 'admin', label: 'Admin Panel', icon: ShieldCheck },
];

export function Sidebar({ activeTab, onSelectTab, apiHealthy, mobileOpen, onToggleMobile }) {
  return (
    <>
      <header className="mobile-header">
        <div className="brand-inline">
          <div className="brand-icon">
            <Leaf size={18} />
          </div>
          <div>
            <span className="brand-name">EcoTrack</span>
          </div>
        </div>
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleMobile}
          aria-label="Toggle navigation menu"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </header>

      {mobileOpen && <div className="sidebar-backdrop" onClick={onToggleMobile} />}

      <aside className={`sidebar ${mobileOpen ? 'sidebar-open' : ''}`}>
        <div className="sidebar-brand">
          <div className="brand-icon">
            <Leaf size={22} />
          </div>
          <div>
            <h1 className="brand-title">EcoTrack</h1>
            <p className="brand-tagline">Cleaner Cities, Better Tomorrow.</p>
          </div>
        </div>

        <nav className="sidebar-nav" aria-label="Primary navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                className={`nav-item ${isActive ? 'nav-item-active' : ''}`}
                onClick={() => {
                  onSelectTab(item.id);
                  if (mobileOpen) onToggleMobile();
                }}
              >
                <Icon size={18} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <div className="api-status">
            <span className={`status-dot ${apiHealthy ? 'dot-online' : 'dot-offline'}`} />
            <span>{apiHealthy ? 'API & SQLite Connected' : 'API Disconnected'}</span>
          </div>
        </div>
      </aside>
    </>
  );
}
