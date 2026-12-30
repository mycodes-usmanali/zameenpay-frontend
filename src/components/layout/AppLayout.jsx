import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Activity,
  Bell,
  Building2,
  CalendarClock,
  CheckCircle2,
  CreditCard,
  FileBarChart2,
  FileSpreadsheet,
  FolderKanban,
  Languages,
  LayoutDashboard,
  LayoutGrid,
  LogOut,
  Menu,
  Settings,
  Shield,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../ui/BrandLogo';

const ADMIN_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/societies', label: 'Society & Staff', icon: Building2 },
  { to: '/projects', label: 'Projects & Blocks', icon: FolderKanban },
  { to: '/plots', label: 'Plots Inventory', icon: LayoutGrid },
  { to: '/buyers', label: 'Buyers', icon: Users },
  { to: '/installments', label: 'Installments', icon: CalendarClock },
  { to: '/payments', label: 'Payments', icon: CreditCard },
  { to: '/verification', label: 'Verification Queue', icon: CheckCircle2 },
  { to: '/ledger', label: 'Financial Ledgers', icon: FileSpreadsheet },
  { to: '/reports', label: 'Reports & Analytics', icon: FileBarChart2 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

const ACCOUNTANT_NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/plots', label: 'Plots Inventory', icon: LayoutGrid },
  { to: '/buyers', label: 'Buyers', icon: Users },
  { to: '/installments', label: 'Installments', icon: CalendarClock },
  { to: '/payments', label: 'Record Payments', icon: CreditCard },
  { to: '/verification', label: 'Verification Queue', icon: CheckCircle2 },
  { to: '/ledger', label: 'Financial Ledgers', icon: FileSpreadsheet },
  { to: '/reports', label: 'Reports & Analytics', icon: FileBarChart2 },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

const BUYER_NAV = [
  { to: '/dashboard', label: 'Buyer Dashboard', icon: LayoutDashboard },
  { to: '/my-plots', label: 'My Plots & Schedule', icon: CalendarClock },
  { to: '/pay-upload', label: 'Upload Payment Proof', icon: CreditCard },
  { to: '/ledger', label: 'My Ledger & Receipts', icon: FileSpreadsheet },
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/settings', label: 'Profile & Settings', icon: Settings },
];

export default function AppLayout({ title, children }) {
  const {
    user,
    memberships,
    activeSocietyId,
    activeMembership,
    activeRole,
    switchSociety,
    logout,
    toggleLanguage,
  } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [rtlState, setRtlState] = useState(() => document.documentElement.dir === 'rtl');
  const navigate = useNavigate();

  const navItems =
    activeRole === 'ADMIN_OWNER'
      ? ADMIN_NAV
      : activeRole === 'ACCOUNTANT_STAFF'
        ? ACCOUNTANT_NAV
        : activeRole === 'PLOT_BUYER'
          ? BUYER_NAV
          : [{ to: '/status', label: 'System Status', icon: Activity }];

  const handleToggleLang = () => {
    const next = toggleLanguage();
    setRtlState(next === 'ur');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="zp-shell">
      <div
        className={`zp-backdrop ${sidebarOpen ? 'open' : ''}`}
        onClick={() => setSidebarOpen(false)}
      />

      <aside className={`zp-sidebar ${sidebarOpen ? 'open' : ''}`}>
        <div className="zp-brand">
          <NavLink to="/" onClick={() => setSidebarOpen(false)} style={{ display: 'inline-block' }}>
            <BrandLogo light height={44} logoUrl={activeMembership?.society_logo_url || '/logo/zameenpay-logo.png'} />
          </NavLink>
          <p className="zp-brand-tagline">Every Plot. Every Installment. On Time.</p>
          <p className="zp-brand-tagline-sub">Har Kist, Waqt Par.</p>
        </div>

        {memberships.length > 0 ? (
          <div style={{ padding: '0.85rem 1rem', borderBottom: '1px solid rgba(255,255,255,0.12)' }}>
            <label
              htmlFor="society-switcher"
              style={{ display: 'block', fontSize: '0.7rem', color: 'rgba(255,255,255,0.65)', marginBottom: '0.3rem' }}
            >
              ACTIVE SOCIETY
            </label>
            <select
              id="society-switcher"
              value={activeSocietyId || ''}
              onChange={(e) => switchSociety(e.target.value)}
              className="zp-select"
              style={{ minHeight: 48, fontSize: '0.84rem', background: '#0A2A58', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.22)' }}
            >
              {memberships.map((m) => (
                <option key={m.society_id} value={m.society_id}>
                  {m.society_name} ({m.role_label})
                </option>
              ))}
            </select>
          </div>
        ) : null}

        <nav className="zp-nav" aria-label="Workspace navigation" style={{ overflowY: 'auto' }}>
          <div className="zp-nav-section">Workspace</div>
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) => `zp-nav-link ${isActive ? 'active' : ''}`}
            >
              <span className="zp-nav-link-left">
                <Icon size={17} />
                <span>{label}</span>
              </span>
            </NavLink>
          ))}
        </nav>

        <div className="zp-sidebar-footer">
          {user ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', color: '#FFFFFF' }}>
                <UserCheck size={15} />
                <span style={{ fontWeight: 600, fontSize: '0.82rem' }}>{user.full_name}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                <Shield size={13} />
                <span>{activeMembership?.role_label || 'Registered User'}</span>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="zp-btn zp-btn-outline"
                style={{ width: '100%', background: 'rgba(255,255,255,0.08)', color: '#FFFFFF', borderColor: 'rgba(255,255,255,0.25)' }}
              >
                <LogOut size={16} />
                Sign Out
              </button>
            </div>
          ) : (
            <span>ZameenPay SaaS</span>
          )}
        </div>
      </aside>

      <div className="zp-main">
        <header className="zp-topbar">
          <div className="zp-topbar-left">
            <button
              type="button"
              className="zp-menu-btn"
              onClick={() => setSidebarOpen((prev) => !prev)}
              aria-label="Toggle navigation menu"
            >
              {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
            <h2 className="zp-page-title">{title}</h2>
          </div>

          <div className="zp-topbar-actions">
            <button type="button" className="zp-btn zp-btn-outline" onClick={handleToggleLang}>
              <Languages size={16} />
              <span>{rtlState ? 'English (LTR)' : 'اردو (RTL)'}</span>
            </button>
          </div>
        </header>

        <main className="zp-content">{children}</main>
      </div>
    </div>
  );
}
