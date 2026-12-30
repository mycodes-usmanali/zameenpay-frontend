import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, UserPlus } from 'lucide-react';
import { societiesApi } from '../../api/domainApi';
import AuthLayout from '../../components/layout/AuthLayout';
import { useAuth } from '../../context/AuthContext';
import { parseFieldErrors } from '../../utils/formatters';

export default function RegisterPage() {
  const { isAuthenticated, memberships, register } = useAuth();
  const navigate = useNavigate();
  const [publicSocieties, setPublicSocieties] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    cnic: '',
    phone: '',
    city: '',
    address: '',
    nominee_name: '',
    nominee_cnic: '',
    nominee_relation: '',
    preferred_language: 'en',
    society_slug: '',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    societiesApi
      .listPublic()
      .then((list) => {
        setPublicSocieties(list);
        if (list.length === 1) {
          setForm((prev) => ({ ...prev, society_slug: list[0].slug }));
        }
      })
      .catch(() => setPublicSocieties([]));
  }, []);

  if (isAuthenticated) {
    return <Navigate to={memberships.length > 0 ? '/dashboard' : '/no-society'} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    const localErrors = {};
    if (form.full_name.trim().length < 2) {
      localErrors.full_name = 'Enter your full name (at least 2 characters).';
    }
    if (form.password.length < 8) {
      localErrors.password = 'Password must be at least 8 characters.';
    } else if (/^\d+$/.test(form.password)) {
      localErrors.password = 'Password must include letters (not numbers only).';
    }
    if (form.password !== form.confirm_password) {
      localErrors.confirm_password = 'Passwords do not match.';
    }
    if (Object.keys(localErrors).length > 0) {
      setErrors(localErrors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    try {
      const data = await register({
        ...form,
        full_name: form.full_name.trim(),
        email: form.email.trim(),
        cnic: form.cnic.trim(),
        phone: form.phone.replace(/\s+/g, '').trim(),
        city: form.city.trim(),
        address: form.address.trim(),
        nominee_name: form.nominee_name.trim(),
        nominee_cnic: form.nominee_cnic.trim(),
        nominee_relation: form.nominee_relation.trim(),
      });
      navigate(data.memberships?.length > 0 ? '/dashboard' : '/no-society', { replace: true });
    } catch (err) {
      setErrors(parseFieldErrors(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Plot Buyer Registration"
      subtitle="Enter your personal, contact, and nominee details to create your buyer account."
      maxWidth={600}
    >
      {errors._form ? (
        <div className="zp-alert zp-alert--error" style={{ marginBottom: '1rem' }}>
          {errors._form}
        </div>
      ) : null}

      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.95rem' }}>
        <div className="zp-form-grid">
          <div className="zp-field">
            <label htmlFor="reg-name" className="zp-label">Full Name *</label>
            <input
              id="reg-name"
              required
              className="zp-input"
              value={form.full_name}
              onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              placeholder="e.g. Usman Tariq"
            />
            {errors.full_name ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.full_name}</span> : null}
          </div>

          <div className="zp-field">
            <label htmlFor="reg-email" className="zp-label">Email Address *</label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              className="zp-input"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="buyer@gmail.com"
            />
            {errors.email ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.email}</span> : null}
          </div>

          <div className="zp-field">
            <label htmlFor="reg-cnic" className="zp-label">CNIC *</label>
            <input
              id="reg-cnic"
              required
              className="zp-input"
              value={form.cnic}
              onChange={(e) => setForm({ ...form, cnic: e.target.value })}
              placeholder="35202-1234567-1"
            />
            {errors.cnic ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.cnic}</span> : null}
          </div>

          <div className="zp-field">
            <label htmlFor="reg-phone" className="zp-label">Phone Number *</label>
            <input
              id="reg-phone"
              required
              className="zp-input"
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="+923001234567 or 0300-1234567"
            />
            {errors.phone ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.phone}</span> : null}
          </div>

          <div className="zp-field">
            <label htmlFor="reg-city" className="zp-label">City</label>
            <input
              id="reg-city"
              className="zp-input"
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              placeholder="Lahore"
            />
          </div>

          <div className="zp-field">
            <label htmlFor="reg-lang" className="zp-label">Preferred Language</label>
            <select
              id="reg-lang"
              className="zp-select"
              value={form.preferred_language}
              onChange={(e) => setForm({ ...form, preferred_language: e.target.value })}
            >
              <option value="en">English (LTR)</option>
              <option value="ur">اردو (RTL)</option>
            </select>
          </div>
        </div>

        <div className="zp-field">
          <label htmlFor="reg-address" className="zp-label">Address</label>
          <input
            id="reg-address"
            className="zp-input"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
            placeholder="House / Street / Sector"
          />
        </div>

        {publicSocieties.length > 0 ? (
          <div className="zp-field">
            <label htmlFor="reg-soc" className="zp-label">Housing Society</label>
            <select
              id="reg-soc"
              className="zp-select"
              value={form.society_slug}
              onChange={(e) => setForm({ ...form, society_slug: e.target.value })}
            >
              <option value="">Join via society invite later</option>
              {publicSocieties.map((s) => (
                <option key={s.id} value={s.slug}>
                  {s.name} ({s.city})
                </option>
              ))}
            </select>
            {errors.society_slug ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.society_slug}</span> : null}
          </div>
        ) : null}

        <div style={{ borderTop: '1px solid var(--zp-border)', paddingTop: '0.85rem' }}>
          <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--zp-navy)', marginBottom: '0.6rem' }}>
            Nominee Details (Optional)
          </div>
          <div className="zp-form-grid">
            <div className="zp-field">
              <label htmlFor="reg-nom-name" className="zp-label">Nominee Name</label>
              <input
                id="reg-nom-name"
                className="zp-input"
                value={form.nominee_name}
                onChange={(e) => setForm({ ...form, nominee_name: e.target.value })}
                placeholder="Next of kin full name"
              />
            </div>

            <div className="zp-field">
              <label htmlFor="reg-nom-cnic" className="zp-label">Nominee CNIC</label>
              <input
                id="reg-nom-cnic"
                className="zp-input"
                value={form.nominee_cnic}
                onChange={(e) => setForm({ ...form, nominee_cnic: e.target.value })}
                placeholder="35202-7654321-9"
              />
              {errors.nominee_cnic ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.nominee_cnic}</span> : null}
            </div>

            <div className="zp-field">
              <label htmlFor="reg-nom-rel" className="zp-label">Nominee Relation</label>
              <input
                id="reg-nom-rel"
                className="zp-input"
                value={form.nominee_relation}
                onChange={(e) => setForm({ ...form, nominee_relation: e.target.value })}
                placeholder="e.g. Father / Spouse / Brother"
              />
            </div>
          </div>
        </div>

        <div className="zp-form-grid">
          <div className="zp-field">
            <label htmlFor="reg-pass" className="zp-label">Password *</label>
            <div className="zp-password-wrap">
              <input
                id="reg-pass"
                type={showPassword ? 'text' : 'password'}
                required
                minLength={8}
                autoComplete="new-password"
                className="zp-input"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 8 chars (letters + numbers)"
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
            {errors.password ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.password}</span> : null}
          </div>

          <div className="zp-field">
            <label htmlFor="reg-pass2" className="zp-label">Confirm Password *</label>
            <input
              id="reg-pass2"
              type={showPassword ? 'text' : 'password'}
              required
              minLength={8}
              autoComplete="new-password"
              className="zp-input"
              value={form.confirm_password}
              onChange={(e) => setForm({ ...form, confirm_password: e.target.value })}
              placeholder="Re-enter password"
            />
            {errors.confirm_password ? (
              <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.confirm_password}</span>
            ) : null}
          </div>
        </div>

        <button type="submit" disabled={submitting} className="zp-btn zp-btn-success">
          <UserPlus size={17} />
          {submitting ? 'Creating Account...' : 'Create Buyer Account'}
        </button>
      </form>

      <div style={{ marginTop: '1rem', textAlign: 'center', fontSize: '0.85rem', color: 'var(--zp-slate)' }}>
        Already have an account?{' '}
        <Link to="/login" style={{ color: 'var(--zp-royal-blue)', fontWeight: 600 }}>
          Sign In
        </Link>
      </div>
    </AuthLayout>
  );
}
