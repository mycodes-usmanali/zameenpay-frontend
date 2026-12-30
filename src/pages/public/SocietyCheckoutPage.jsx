import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Building2, CreditCard, ShieldAlert } from 'lucide-react';
import { societiesApi } from '../../api/domainApi';
import PublicFooter from '../../components/layout/PublicFooter';
import PublicHeader from '../../components/layout/PublicHeader';
import { useAuth } from '../../context/AuthContext';
import { formatPKR, parseFieldErrors } from '../../utils/formatters';
import { setActiveSocietyId, setTokens } from '../../utils/tokenStorage';

export default function SocietyCheckoutPage() {
  const [params] = useSearchParams();
  const { isAuthenticated, activeRole, activeMembership, refreshProfile } = useAuth();
  const [plans, setPlans] = useState([]);
  const [selectedPlan, setSelectedPlan] = useState(() => (params.get('plan') || 'PRO').toUpperCase());
  const [form, setForm] = useState({
    full_name: '',
    email: '',
    phone: '',
    society_name: '',
    city: '',
    password: '',
    confirm_password: '',
  });
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [pendingInfo, setPendingInfo] = useState(null);

  useEffect(() => {
    societiesApi
      .getPlans()
      .then((res) => setPlans(res.plans || []))
      .catch(() => setPlans([]));
  }, []);

  const currentPlan = plans.find((p) => p.code === selectedPlan) || plans[0];

  const handleCheckout = async (e) => {
    e.preventDefault();
    setErrors({});
    setPendingInfo(null);
    setSubmitting(true);

    try {
      if (isAuthenticated && activeRole === 'ADMIN_OWNER') {
        const res = await societiesApi.createSubscriptionCheckout(selectedPlan);
        if (res.checkout_url) {
          window.location.href = res.checkout_url;
          return;
        }
      } else {
        if (form.password !== form.confirm_password) {
          setErrors({ confirm_password: 'Passwords do not match.' });
          setSubmitting(false);
          return;
        }
        const res = await societiesApi.onboardWithPlan({
          ...form,
          plan_code: selectedPlan,
        });
        setTokens({ access: res.access, refresh: res.refresh });
        if (res.memberships?.[0]?.society_id) {
          setActiveSocietyId(res.memberships[0].society_id);
        }
        await refreshProfile();

        if (res.safepay_configured && res.checkout_url) {
          window.location.href = res.checkout_url;
          return;
        }
        setPendingInfo({
          order: res.order,
          message: res.gateway_message,
        });
      }
    } catch (err) {
      const data = err?.response?.data;
      if (data && data.safepay_configured === false && data.order) {
        setPendingInfo({ order: data.order, message: data.detail });
      } else {
        setErrors(parseFieldErrors(err));
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--zp-mist)', color: 'var(--zp-navy)' }}>
      <PublicHeader />

      <main style={{ flex: 1, maxWidth: 820, width: '100%', margin: '0 auto', padding: '2rem 1.25rem' }}>
        <div className="zp-card" style={{ padding: '1.75rem', borderTop: '4px solid var(--zp-green)' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
            <div>
              <h1 style={{ margin: '0 0 0.25rem', fontSize: '1.55rem' }}>
                Housing Society Onboarding &amp; Safepay Checkout
              </h1>
              <p style={{ margin: 0, color: 'var(--zp-slate)', fontSize: '0.92rem' }}>
                Select a PKR monthly plan and complete payment through Safepay Sandbox.
              </p>
            </div>
            <span className="zp-badge zp-badge--warning">
              <ShieldAlert size={14} /> TEST MODE
            </span>
          </div>

          {errors._form ? <div className="zp-alert zp-alert--error" style={{ marginBottom: '1rem' }}>{errors._form}</div> : null}

          {pendingInfo ? (
            <div className="zp-alert zp-alert--info" style={{ marginBottom: '1rem' }}>
              <strong>Order {pendingInfo.order.order_number} Saved (Pending Safepay Keys)</strong>
              <p style={{ margin: '0.35rem 0 0.6rem' }}>{pendingInfo.message}</p>
              <Link to="/dashboard" className="zp-btn zp-btn-primary">
                View Pending Order in Admin Dashboard
              </Link>
            </div>
          ) : null}

          <form onSubmit={handleCheckout} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
            <div className="zp-field">
              <label htmlFor="plan-select" className="zp-label">Selected Plan (Monthly PKR)</label>
              <select
                id="plan-select"
                className="zp-select"
                value={selectedPlan}
                onChange={(e) => setSelectedPlan(e.target.value)}
              >
                {plans.map((p) => (
                  <option key={p.code} value={p.code}>
                    {p.name} — {formatPKR(p.price_pkr).replace('.00', '')}/mo ({p.plots_label}, {p.staff_label})
                  </option>
                ))}
              </select>
            </div>

            {currentPlan ? (
              <div style={{ padding: '0.9rem 1rem', borderRadius: '10px', background: 'var(--zp-mist)', border: '1px solid var(--zp-border)', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem' }}>
                <div>
                  <strong>{currentPlan.name} Plan</strong> ({currentPlan.plots_label}, {currentPlan.staff_label})
                </div>
                <div className="zp-financial" style={{ fontWeight: 700, color: 'var(--zp-green)' }}>
                  {formatPKR(currentPlan.price_pkr)} / month
                </div>
              </div>
            ) : null}

            {isAuthenticated && activeRole === 'ADMIN_OWNER' ? (
              <div className="zp-alert zp-alert--info">
                Subscribing active society: <strong>{activeMembership?.society_name}</strong>
              </div>
            ) : (
              <>
                <div className="zp-form-grid">
                  <div className="zp-field">
                    <label htmlFor="sc-soc" className="zp-label">Housing Society Name *</label>
                    <input id="sc-soc" required className="zp-input" placeholder="e.g. Green Valley Housing Society" value={form.society_name} onChange={(e) => setForm({ ...form, society_name: e.target.value })} />
                    {errors.society_name ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.society_name}</span> : null}
                  </div>
                  <div className="zp-field">
                    <label htmlFor="sc-city" className="zp-label">City *</label>
                    <input id="sc-city" required className="zp-input" placeholder="Lahore" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
                    {errors.city ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.city}</span> : null}
                  </div>
                  <div className="zp-field">
                    <label htmlFor="sc-name" className="zp-label">Admin / Owner Full Name *</label>
                    <input id="sc-name" required className="zp-input" placeholder="Usman Tariq" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
                    {errors.full_name ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.full_name}</span> : null}
                  </div>
                  <div className="zp-field">
                    <label htmlFor="sc-email" className="zp-label">Admin Email *</label>
                    <input id="sc-email" type="email" required className="zp-input" placeholder="admin@society.pk" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    {errors.email ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.email}</span> : null}
                  </div>
                  <div className="zp-field">
                    <label htmlFor="sc-phone" className="zp-label">Phone Number</label>
                    <input id="sc-phone" className="zp-input" placeholder="+923001234567" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    {errors.phone ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.phone}</span> : null}
                  </div>
                </div>

                <div className="zp-form-grid">
                  <div className="zp-field">
                    <label htmlFor="sc-p1" className="zp-label">Password *</label>
                    <input id="sc-p1" type="password" required minLength={8} className="zp-input" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                    {errors.password ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.password}</span> : null}
                  </div>
                  <div className="zp-field">
                    <label htmlFor="sc-p2" className="zp-label">Confirm Password *</label>
                    <input id="sc-p2" type="password" required minLength={8} className="zp-input" value={form.confirm_password} onChange={(e) => setForm({ ...form, confirm_password: e.target.value })} />
                    {errors.confirm_password ? <span style={{ color: 'var(--zp-red)', fontSize: '0.8rem' }}>{errors.confirm_password}</span> : null}
                  </div>
                </div>
              </>
            )}

            <button type="submit" disabled={submitting} className="zp-btn zp-btn-success">
              <CreditCard size={18} />
              {submitting ? 'Preparing Safepay Sandbox Session...' : 'Proceed to Safepay Sandbox (TEST MODE)'}
            </button>
          </form>

          <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '0.5rem', fontSize: '0.85rem', color: 'var(--zp-slate)' }}>
            <Link to="/pricing" style={{ color: 'var(--zp-royal-blue)', fontWeight: 600 }}>
              <Building2 size={14} style={{ verticalAlign: 'middle' }} /> Back to Plans
            </Link>
            <span>Already registered? <Link to="/login" style={{ color: 'var(--zp-royal-blue)', fontWeight: 600 }}>Sign In</Link></span>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
