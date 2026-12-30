import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { acceptInvitation } from '../../api/authApi';
import AuthLayout from '../../components/layout/AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { parseFieldErrors } from '../../utils/formatters';
import { setTokens } from '../../utils/tokenStorage';

export default function AcceptInvitationPage() {
  const [params] = useSearchParams();
  const { isAuthenticated, user, refreshProfile } = useAuth();
  const navigate = useNavigate();
  const [token, setToken] = useState(() => params.get('token') || '');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSubmitting(true);
    try {
      const payload = isAuthenticated
        ? { token: token.trim() }
        : {
            token: token.trim(),
            full_name: fullName.trim(),
            phone: phone.replace(/\s+/g, '').trim(),
            password,
            confirm_password: confirmPassword,
          };
      const data = await acceptInvitation(payload);
      setTokens(data);
      await refreshProfile();
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setErrors(parseFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Accept Staff Invitation"
      subtitle="Paste the invitation token shared by your Society Admin."
      showMainTabs={false}
    >
      {isAuthenticated ? (
        <div className="zp-alert zp-alert--info" style={{ marginBottom: '1rem' }}>
          Signed in as <strong>{user?.email}</strong>. Paste the token sent to this email.
        </div>
      ) : null}

      {errors._form ? <div className="zp-alert zp-alert--error" style={{ marginBottom: '1rem' }}>{errors._form}</div> : null}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <div className="zp-field">
          <label htmlFor="inv-token" className="zp-label">Invitation Token *</label>
          <input
            id="inv-token"
            required
            className="zp-input"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste token from Society Admin/Owner"
          />
          {errors.token ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.token}</span> : null}
        </div>

        {!isAuthenticated ? (
          <>
            <div className="zp-form-grid">
              <div className="zp-field">
                <label htmlFor="inv-name" className="zp-label">Full Name (new account)</label>
                <input id="inv-name" className="zp-input" value={fullName} onChange={(e) => setFullName(e.target.value)} />
                {errors.full_name ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.full_name}</span> : null}
              </div>
              <div className="zp-field">
                <label htmlFor="inv-phone" className="zp-label">Mobile Number (Optional)</label>
                <input id="inv-phone" className="zp-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+923001234567" />
                {errors.phone ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.phone}</span> : null}
              </div>
            </div>
            <div className="zp-form-grid">
              <div className="zp-field">
                <label htmlFor="inv-p1" className="zp-label">Password</label>
                <input id="inv-p1" type="password" minLength={8} className="zp-input" value={password} onChange={(e) => setPassword(e.target.value)} />
                {errors.password ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.password}</span> : null}
              </div>
              <div className="zp-field">
                <label htmlFor="inv-p2" className="zp-label">Confirm Password</label>
                <input id="inv-p2" type="password" minLength={8} className="zp-input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
                {errors.confirm_password ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.confirm_password}</span> : null}
              </div>
            </div>
          </>
        ) : null}

        <button type="submit" disabled={submitting} className="zp-btn zp-btn-success">
          <CheckCircle2 size={17} />
          {submitting ? 'Accepting...' : 'Accept Invitation & Continue'}
        </button>
      </form>

      <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.85rem' }}>
        <Link to="/login" style={{ color: 'var(--zp-royal-blue)', fontWeight: 600 }}>Back to Sign In</Link>
      </div>
    </AuthLayout>
  );
}
