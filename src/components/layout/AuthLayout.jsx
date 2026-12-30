import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { ArrowLeft, Languages } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../ui/BrandLogo';

export default function AuthLayout({
  title,
  subtitle,
  showMainTabs = true,
  maxWidth = 440,
  children,
}) {
  const { toggleLanguage } = useAuth();
  const [isRtl, setIsRtl] = useState(() => document.documentElement.dir === 'rtl');

  const handleToggle = () => {
    const next = toggleLanguage();
    setIsRtl(next === 'ur');
  };

  return (
    <div className="zp-auth-bg">
      <header
        style={{
          position: 'relative',
          zIndex: 2,
          background: 'rgba(255, 255, 255, 0.88)',
          backdropFilter: 'blur(10px)',
          borderBottom: '1px solid var(--zp-border)',
          padding: '0.6rem 1.25rem',
        }}
      >
        <div
          style={{
            maxWidth: 1080,
            margin: '0 auto',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '0.75rem',
          }}
        >
          <Link to="/" aria-label="ZameenPay Home">
            <BrandLogo height={44} />
          </Link>
          <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
            <button type="button" onClick={handleToggle} className="zp-btn zp-btn-outline">
              <Languages size={16} />
              <span>{isRtl ? 'English' : 'اردو'}</span>
            </button>
            <Link to="/" className="zp-btn zp-btn-outline">
              <ArrowLeft size={16} />
              <span>Home</span>
            </Link>
          </div>
        </div>
      </header>

      <main
        style={{
          position: 'relative',
          zIndex: 1,
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '2rem 1rem',
        }}
      >
        <section className="zp-auth-card" style={{ maxWidth }}>
          {showMainTabs ? (
            <nav aria-label="Authentication mode" className="zp-auth-tabs">
              <NavLink
                to="/login"
                className={({ isActive }) => `zp-auth-tab ${isActive ? 'active' : ''}`}
              >
                Sign In
              </NavLink>
              <NavLink
                to="/register"
                className={({ isActive }) => `zp-auth-tab ${isActive ? 'active' : ''}`}
              >
                Buyer Sign Up
              </NavLink>
            </nav>
          ) : null}

          <div style={{ marginBottom: '1.25rem', textAlign: 'center' }}>
            <h1 style={{ fontSize: '1.45rem', margin: '0 0 0.25rem', letterSpacing: '-0.02em' }}>
              {title}
            </h1>
            {subtitle ? (
              <p style={{ margin: 0, fontSize: '0.86rem', color: 'var(--zp-slate)' }}>{subtitle}</p>
            ) : null}
          </div>

          {children}
        </section>

        <p
          style={{
            position: 'relative',
            zIndex: 1,
            marginTop: '1.15rem',
            fontSize: '0.78rem',
            color: 'var(--zp-slate)',
            textAlign: 'center',
          }}
        >
          ZameenPay • Every Plot. Every Installment. On Time. • Har Kist, Waqt Par.
        </p>
      </main>
    </div>
  );
}
