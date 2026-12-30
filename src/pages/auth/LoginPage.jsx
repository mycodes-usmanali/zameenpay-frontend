import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { Building2, Eye, EyeOff, LogIn, User } from 'lucide-react';
import AuthLayout from '../../components/layout/AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { parseFieldErrors } from '../../utils/formatters';

export default function LoginPage() {
  const { isAuthenticated, memberships, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [portalType, setPortalType] = useState('ADMIN');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={memberships.length > 0 ? '/dashboard' : '/no-society'} replace />;
  }

  const from = location.state?.from?.pathname || '/dashboard';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    setSubmitting(true);
    try {
      const data = await login({ email: email.trim(), password });
      const target = data.memberships?.length > 0 ? from : '/no-society';
      navigate(target, { replace: true });
    } catch (err) {
      setErrors(parseFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Welcome Back"
      subtitle="Sign in with your email and password to open your portal."
      maxWidth={440}
    >
      <div className="zp-segment" role="tablist" aria-label="Portal type">
        <button
          type="button"
          role="tab"
          aria-selected={portalType === 'ADMIN'}
          onClick={() => setPortalType('ADMIN')}
          className={`zp-segment-btn ${portalType === 'ADMIN' ? 'active' : ''}`}
        >
          <Building2 size={16} color={portalType === 'ADMIN' ? '#041C3E' : '#4A5B6C'} />
          Admin / Staff
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={portalType === 'BUYER'}
          onClick={() => setPortalType('BUYER')}
          className={`zp-segment-btn ${portalType === 'BUYER' ? 'active' : ''}`}
        >
          <User size={16} color={portalType === 'BUYER' ? '#0A8537' : '#4A5B6C'} />
          Plot Buyer
        </button>
      </div>

      {errors._form ? (
        <div className="zp-alert zp-alert--error" style={{ marginBottom: '1rem' }}>
          {errors._form}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
        <div className="zp-field">
          <label htmlFor="login-email" className="zp-label">Email Address</label>
          <input
            id="login-email"
            type="email"
            required
            autoComplete="email"
            className="zp-input"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={portalType === 'ADMIN' ? 'admin@society.pk' : 'buyer@gmail.com'}
          />
          {errors.email ? (
            <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.email}</span>
          ) : null}
        </div>

        <div className="zp-field">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <label htmlFor="login-password" className="zp-label">Password</label>
            <Link
              to="/forgot-password"
              style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--zp-royal-blue)' }}
            >
              Forgot password?
            </Link>
          </div>
          <div className="zp-password-wrap">
            <input
              id="login-password"
              type={showPassword ? 'text' : 'password'}
              required
              autoComplete="current-password"
              className="zp-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
            />
            <button
              type="button"
              className="zp-password-toggle"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              onClick={() => setShowPassword((prev) => !prev)}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
          {errors.password ? (
            <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.password}</span>
          ) : null}
        </div>

        <button
          type="submit"
          disabled={submitting}
          className={`zp-btn ${portalType === 'BUYER' ? 'zp-btn-success' : ''}`}
          style={
            portalType === 'ADMIN'
              ? { backgroundColor: 'var(--zp-navy)', color: 'var(--zp-white)' }
              : undefined
          }
        >
          <LogIn size={17} />
          {submitting
            ? 'Signing In...'
            : portalType === 'BUYER'
              ? 'Sign In to Buyer Portal'
              : 'Sign In to Admin Portal'}
        </button>
      </form>

      <div
        style={{
          marginTop: '1.25rem',
          paddingTop: '1rem',
          borderTop: '1px solid var(--zp-border)',
          display: 'flex',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '0.5rem',
          fontSize: '0.83rem',
          color: 'var(--zp-slate)',
        }}
      >
        <span>
          New buyer?{' '}
          <Link to="/register" style={{ color: 'var(--zp-green)', fontWeight: 700 }}>
            Create account
          </Link>
        </span>
        <Link to="/accept-invitation" style={{ color: 'var(--zp-royal-blue)', fontWeight: 600 }}>
          Staff invite token
        </Link>
      </div>
    </AuthLayout>
  );
}
