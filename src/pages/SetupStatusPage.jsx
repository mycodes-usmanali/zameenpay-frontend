import { useCallback, useEffect, useState } from 'react';
import { RefreshCw, ShieldCheck, Server } from 'lucide-react';
import { API_BASE_URL } from '../api/client';
import { fetchApiHealth } from '../api/healthApi';
import { useAuth } from '../context/AuthContext';

export default function SetupStatusPage() {
  const { isAuthenticated } = useAuth();
  const [health, setHealth] = useState({ state: 'loading', data: null, error: null });

  const checkBackend = useCallback(async () => {
    setHealth({ state: 'loading', data: null, error: null });
    try {
      const data = await fetchApiHealth();
      setHealth({ state: 'connected', data, error: null });
    } catch (err) {
      const message =
        err.response?.data?.detail ||
        'Backend API unreachable (start Django with: python manage.py runserver)';
      setHealth({ state: 'offline', data: null, error: message });
    }
  }, []);

  useEffect(() => {
    checkBackend();
  }, [checkBackend]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <section className="zp-card">
        <div className="zp-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <Server size={20} color="#2368D4" />
            <h3 className="zp-card-title">Frontend–Backend Connection</h3>
          </div>
          <button type="button" className="zp-btn zp-btn-outline" onClick={checkBackend}>
            <RefreshCw size={15} />
            Test API Health
          </button>
        </div>

        <p style={{ margin: '0 0 1rem', color: 'var(--zp-text-secondary)', fontSize: '0.92rem' }}>
          Axios Base URL: <span className="zp-mono">{API_BASE_URL}</span>
        </p>

        {health.state === 'loading' && (
          <span className="zp-badge zp-badge--info">Checking Django API...</span>
        )}

        {health.state === 'connected' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
            <span className="zp-badge zp-badge--success">API Status: {health.data.status}</span>
            <span className="zp-badge zp-badge--success">
              PostgreSQL: {health.data.database}
            </span>
          </div>
        )}

        {health.state === 'offline' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
            <span className="zp-badge zp-badge--warning">Django Server Not Running</span>
            <span style={{ fontSize: '0.85rem', color: 'var(--zp-text-muted)' }}>
              {health.error}
            </span>
          </div>
        )}
      </section>

      <div className="zp-grid-2">
        <section className="zp-card">
          <div className="zp-card-header">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
              <ShieldCheck size={20} color="#0A8537" />
              <h3 className="zp-card-title">JWT Client Configuration</h3>
            </div>
            <span className={`zp-badge ${isAuthenticated ? 'zp-badge--success' : 'zp-badge--info'}`}>
              {isAuthenticated ? 'Session Active' : 'Guest / Unauthenticated'}
            </span>
          </div>
          <p style={{ margin: 0, color: 'var(--zp-text-secondary)', fontSize: '0.9rem' }}>
            Axios request &amp; response interceptors are configured for Bearer access tokens and
            single-flight <span className="zp-mono">/auth/token/refresh/</span> retries.
          </p>
        </section>

        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Brand Status Badge Tokens</h3>
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem' }}>
            <span className="zp-badge zp-badge--success">Verified / Paid</span>
            <span className="zp-badge zp-badge--warning">Due Soon</span>
            <span className="zp-badge zp-badge--danger">Overdue</span>
            <span className="zp-badge zp-badge--info">Pending Review</span>
          </div>
        </section>
      </div>
    </div>
  );
}
