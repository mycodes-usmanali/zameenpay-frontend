import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Languages } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import BrandLogo from '../ui/BrandLogo';

export default function PublicHeader() {
  const { isAuthenticated, toggleLanguage } = useAuth();
  const [isRtl, setIsRtl] = useState(() => document.documentElement.dir === 'rtl');

  const handleToggleRtl = () => {
    const next = toggleLanguage();
    setIsRtl(next === 'ur');
  };

  return (
    <header
      style={{
        background: 'var(--zp-white)',
        color: 'var(--zp-navy)',
        position: 'sticky',
        top: 0,
        zIndex: 20,
        borderBottom: '1px solid var(--zp-border)',
        boxShadow: 'var(--zp-shadow-sm)',
      }}
    >
      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: '0.65rem 1.25rem',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '0.75rem',
        }}
      >
        <Link to="/" aria-label="ZameenPay Home">
          <BrandLogo height={60} />
        </Link>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
          <Link to="/pricing" className="zp-btn zp-btn-outline">
            Pricing (PKR)
          </Link>
          <button
            type="button"
            onClick={handleToggleRtl}
            className="zp-btn zp-btn-outline"
          >
            <Languages size={16} />
            <span>{isRtl ? 'English' : 'اردو RTL'}</span>
          </button>
          {isAuthenticated ? (
            <Link to="/dashboard" className="zp-btn zp-btn-success">
              Open Workspace
              <ArrowRight size={16} />
            </Link>
          ) : (
            <>
              <Link to="/login" className="zp-btn zp-btn-outline">
                Sign In
              </Link>
              <Link to="/register" className="zp-btn zp-btn-success">
                Buyer Registration
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
