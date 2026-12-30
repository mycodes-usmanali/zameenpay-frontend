import { useState } from 'react';
import { changePassword, requestEmailVerification, updateCurrentProfile } from '../../api/authApi';
import { societiesApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError } from '../../utils/formatters';

export default function SettingsPage() {
  const { user, memberships, activeSocietyId, switchSociety, refreshProfile, syncDirection } = useAuth();
  const [profile, setProfile] = useState({
    full_name: user?.full_name || '',
    phone: user?.phone || '',
    preferred_language: user?.preferred_language || 'en',
  });
  const [pwForm, setPwForm] = useState({ old_password: '', new_password: '', confirm_password: '' });
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await updateCurrentProfile(profile);
      syncDirection(profile.preferred_language);
      await refreshProfile();
      setMsg('Profile & language settings saved.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleChangePw = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      const res = await changePassword(pwForm);
      setPwForm({ old_password: '', new_password: '', confirm_password: '' });
      setMsg(res.detail);
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleVerifyEmail = async () => {
    setErr(''); setMsg('');
    try {
      const res = await requestEmailVerification();
      setMsg(res.detail);
    } catch (e2) { setErr(formatError(e2)); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      <div className="zp-grid-2">
        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">User Profile &amp; Language</h3>
            <StatusBadge
              status={user?.is_email_verified ? 'PAID' : 'DUE_SOON'}
              label={user?.is_email_verified ? 'Email Verified' : 'Unverified Email'}
            />
          </div>
          <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <input disabled className="zp-input" value={user?.email || ''} />
            <input required className="zp-input" placeholder="Full Name" value={profile.full_name} onChange={(e) => setProfile({ ...profile, full_name: e.target.value })} />
            <input className="zp-input" placeholder="Phone" value={profile.phone} onChange={(e) => setProfile({ ...profile, phone: e.target.value })} />
            <select className="zp-select" value={profile.preferred_language} onChange={(e) => setProfile({ ...profile, preferred_language: e.target.value })}>
              <option value="en">English (LTR)</option>
              <option value="ur">اردو (RTL)</option>
            </select>
            <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
              <button type="submit" className="zp-btn zp-btn-primary">Save Profile</button>
              {!user?.is_email_verified ? (
                <button type="button" className="zp-btn zp-btn-outline" onClick={handleVerifyEmail}>Verify Email</button>
              ) : null}
            </div>
          </form>
        </section>

        <section className="zp-card">
          <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Change Password</h3>
          <form onSubmit={handleChangePw} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <input required type="password" placeholder="Current Password" className="zp-input" value={pwForm.old_password} onChange={(e) => setPwForm({ ...pwForm, old_password: e.target.value })} />
            <input required type="password" minLength={8} placeholder="New Password" className="zp-input" value={pwForm.new_password} onChange={(e) => setPwForm({ ...pwForm, new_password: e.target.value })} />
            <input required type="password" minLength={8} placeholder="Confirm New Password" className="zp-input" value={pwForm.confirm_password} onChange={(e) => setPwForm({ ...pwForm, confirm_password: e.target.value })} />
            <button type="submit" className="zp-btn zp-btn-success">Update Password</button>
          </form>
        </section>
      </div>

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '0.85rem' }}>Active Society Selection</h3>
        {memberships.length ? (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.65rem' }}>
            {memberships.map((m) => (
              <button
                key={m.society_id}
                type="button"
                className={`zp-btn ${m.society_id === activeSocietyId ? 'zp-btn-primary' : 'zp-btn-outline'}`}
                onClick={() => {
                  switchSociety(m.society_id);
                  societiesApi.setDefault(m.society_id).then(refreshProfile).catch(() => {});
                }}
              >
                {m.society_name} ({m.role_label})
              </button>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--zp-slate)' }}>No society memberships assigned.</p>
        )}
      </section>
    </div>
  );
}
