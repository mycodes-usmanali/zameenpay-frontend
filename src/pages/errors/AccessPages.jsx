import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, LogOut, ShieldAlert } from 'lucide-react';
import { societiesApi } from '../../api/domainApi';
import { useAuth } from '../../context/AuthContext';
import { formatError } from '../../utils/formatters';

export function UnauthorizedPage() {
  return (
    <div className="zp-card" style={{ maxWidth: 520, margin: '2rem auto', textAlign: 'center', padding: '2rem' }}>
      <ShieldAlert size={40} color="#C0392B" style={{ marginBottom: '0.75rem' }} />
      <h2 style={{ margin: '0 0 0.5rem' }}>Access Restricted</h2>
      <p style={{ color: 'var(--zp-slate)', marginBottom: '1.25rem' }}>
        Your active role in this society does not have permission to open this page.
      </p>
      <Link to="/dashboard" className="zp-btn zp-btn-primary">Return to Dashboard</Link>
    </div>
  ); II
}

export function NoSocietyPage() {
  const { user, refreshProfile, logout } = useAuth();
  const navigate = useNavigate();
  const [openSocieties, setOpenSocieties] = useState([]);
  const [err, setErr] = useState('');
  const [joining, setJoining] = useState('');

  useEffect(() => {
    societiesApi.listPublic().then(setOpenSocieties).catch(() => setOpenSocieties([]));
  }, []);

  const handleJoin = async (slug) => {
    setErr('');
    setJoining(slug);
    try {
      await societiesApi.joinAsBuyer(slug);
      await refreshProfile();
      navigate('/dashboard', { replace: true });
    } catch (e) {
      setErr(formatError(e));
    } finally {
      setJoining('');
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div style={{ maxWidth: 680, margin: '1rem auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <div className="zp-card" style={{ padding: '1.75rem' }}>
        <h2 style={{ margin: '0 0 0.4rem' }}>Account Signed In — No Active Society Yet</h2>
        <p style={{ color: 'var(--zp-slate)', margin: '0 0 1rem' }}>
          You are signed in as <strong>{user?.email}</strong>, but no housing society is linked to this account yet.
        </p>

        {err ? <div className="zp-alert zp-alert--error" style={{ marginBottom: '1rem' }}>{err}</div> : null}

        {openSocieties.length > 0 ? (
          <div style={{ marginBottom: '1.25rem' }}>
            <h3 className="zp-card-title" style={{ marginBottom: '0.65rem' }}>Join an Open Housing Society as Plot Buyer</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              {openSocieties.map((s) => (
                <div
                  key={s.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.75rem',
                    padding: '0.85rem 1rem',
                    borderRadius: '10px',
                    background: 'var(--zp-mist)',
                    border: '1px solid var(--zp-border)',
                    flexWrap: 'wrap',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                      <Building2 size={16} color="#2368D4" /> {s.name}
                    </div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--zp-slate)' }}>{s.city}</div>
                  </div>
                  <button
                    type="button"
                    disabled={joining === s.slug}
                    className="zp-btn zp-btn-success"
                    onClick={() => handleJoin(s.slug)}
                  >
                    {joining === s.slug ? 'Joining...' : 'Join as Plot Buyer'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="zp-alert zp-alert--info" style={{ marginBottom: '1.25rem' }}>
            <strong>First-Time Setup Tip:</strong> No housing societies exist in the database yet.
            To create your first Society &amp; Admin/Owner account, run{' '}
            <span className="zp-mono">manage.py onboard_society_owner</span> in PowerShell, then sign in as that Admin/Owner.
          </div>
        )}

        <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
          <Link to="/accept-invitation" className="zp-btn zp-btn-primary">Accept Invitation Token</Link>
          <Link to="/settings" className="zp-btn zp-btn-outline">Profile &amp; Settings</Link>
          <button type="button" onClick={handleLogout} className="zp-btn zp-btn-outline">
            <LogOut size={16} /> Sign Out
          </button>
        </div>
      </div>
    </div>
  );
}
