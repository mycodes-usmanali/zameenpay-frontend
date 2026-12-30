import { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { confirmPasswordReset } from '../../api/authApi';
import AuthLayout from '../../components/layout/AuthLayout';
import { parseFieldErrors } from '../../utils/formatters';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [uid, setUid] = useState(() => params.get('uid') || '');
  const [token, setToken] = useState(() => params.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [success, setSuccess] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSuccess('');
    if (newPassword !== confirmPassword) {
      setErrors({ confirm_password: 'Passwords do not match.' });
      return;
    }
    setSubmitting(true);
    try {
      const res = await confirmPasswordReset({
        uid: uid.trim(),
        token: token.trim(),
        new_password: newPassword,
        confirm_password: confirmPassword,
      });
      setSuccess(res.detail);
    } catch (err) {
      setErrors(parseFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Reset Password"
      subtitle="Enter your reset details and new password."
      showMainTabs={false}
    >
      {errors._form ? <div className="zp-alert zp-alert--error" style={{ marginBottom: '1rem' }}>{errors._form}</div> : null}
      {success ? (
        <div className="zp-alert zp-alert--success" style={{ marginBottom: '1rem' }}>
          {success}{' '}
          <Link to="/login" style={{ textDecoration: 'underline', fontWeight: 700 }}>
            Sign In Now
          </Link>
        </div>
      ) : null}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
        <div className="zp-form-grid">
          <div className="zp-field">
            <label htmlFor="rp-uid" className="zp-label">User UID</label>
            <input id="rp-uid" required className="zp-input" value={uid} onChange={(e) => setUid(e.target.value)} />
            {errors.uid ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.uid}</span> : null}
          </div>
          <div className="zp-field">
            <label htmlFor="rp-token" className="zp-label">Reset Token</label>
            <input id="rp-token" required className="zp-input" value={token} onChange={(e) => setToken(e.target.value)} />
            {errors.token ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.token}</span> : null}
          </div>
        </div>
        <div className="zp-form-grid">
          <div className="zp-field">
            <label htmlFor="rp-p1" className="zp-label">New Password</label>
            <input id="rp-p1" type="password" required minLength={8} className="zp-input" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
            {errors.new_password ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.new_password}</span> : null}
          </div>
          <div className="zp-field">
            <label htmlFor="rp-p2" className="zp-label">Confirm Password</label>
            <input id="rp-p2" type="password" required minLength={8} className="zp-input" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} />
            {errors.confirm_password ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.confirm_password}</span> : null}
          </div>
        </div>
        <button type="submit" disabled={submitting} className="zp-btn zp-btn-primary">
          <KeyRound size={16} />
          {submitting ? 'Updating...' : 'Reset Password'}
        </button>
      </form>

      <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.85rem' }}>
        <Link to="/login" style={{ color: 'var(--zp-royal-blue)', fontWeight: 600 }}>Back to Sign In</Link>
      </div>
    </AuthLayout>
  );
}
