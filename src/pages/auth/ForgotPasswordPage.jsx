import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { requestPasswordReset } from '../../api/authApi';
import AuthLayout from '../../components/layout/AuthLayout';
import { parseFieldErrors } from '../../utils/formatters';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setMessage('');
    setSubmitting(true);
    try {
      const data = await requestPasswordReset(email.trim());
      setMessage(
        data.email_dispatched
          ? data.detail
          : `${data.detail} (SMTP is not configured on this server; ask your Admin/Owner or run password reset via CLI if needed.)`
      );
    } catch (err) {
      setErrors(parseFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Forgot Password"
      subtitle="Enter your email to request a password reset link."
      showMainTabs={false}
    >
      {errors._form ? <div className="zp-alert zp-alert--error" style={{ marginBottom: '1rem' }}>{errors._form}</div> : null}
      {message ? <div className="zp-alert zp-alert--info" style={{ marginBottom: '1rem' }}>{message}</div> : null}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="zp-field">
          <label htmlFor="fp-email" className="zp-label">Email Address</label>
          <input
            id="fp-email"
            type="email"
            required
            className="zp-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="name@society.pk"
          />
          {errors.email ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.email}</span> : null}
        </div>
        <button type="submit" disabled={submitting} className="zp-btn zp-btn-primary">
          <Mail size={16} />
          {submitting ? 'Submitting...' : 'Request Reset Link'}
        </button>
      </form>

      <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
        <Link to="/login" style={{ color: 'var(--zp-royal-blue)', fontWeight: 600 }}>Back to Sign In</Link>
        <Link to="/reset-password" style={{ color: 'var(--zp-royal-blue)', fontWeight: 600 }}>Already have UID &amp; Token?</Link>
      </div>
    </AuthLayout>
  );
}
