import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ShieldAlert } from 'lucide-react';
import { societiesApi } from '../../api/domainApi';
import PublicFooter from '../../components/layout/PublicFooter';
import PublicHeader from '../../components/layout/PublicHeader';
import { formatError, formatPKR } from '../../utils/formatters';

export default function PricingPage() {
  const [plans, setPlans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState('');

  useEffect(() => {
    societiesApi
      .getPlans()
      .then((res) => {
        setPlans(res.plans || []);
      })
      .catch((e) => setErr(formatError(e)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--zp-mist)', color: 'var(--zp-navy)' }}>
      <PublicHeader />

      <main style={{ flex: 1, maxWidth: 1240, width: '100%', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
        <div style={{ textAlign: 'center', maxWidth: 740, margin: '0 auto 2.25rem' }}>
          <span className="zp-badge zp-badge--warning" style={{ marginBottom: '0.75rem' }}>
            <ShieldAlert size={14} /> TEST MODE — Safepay Sandbox Checkout (No Real Charges)
          </span>
          <h1 style={{ margin: '0 0 0.6rem', fontSize: 'clamp(1.75rem, 3.6vw, 2.5rem)' }}>
            Simple Monthly Pricing in PKR for Housing Societies
          </h1>
          <p style={{ margin: 0, color: 'var(--zp-slate)', fontSize: '1rem' }}>
            Every plan includes isolated society ledgers, deposit slip verification, automated surcharge calculations, and official PDF receipts.
          </p>
        </div>

        {err ? <div className="zp-alert zp-alert--error" style={{ marginBottom: '1.25rem' }}>{err}</div> : null}

        {loading ? (
          <div className="zp-card" style={{ textAlign: 'center', padding: '2rem' }}>
            Loading PKR subscription plans...
          </div>
        ) : (
          <div style={{ display: 'grid', gap: '1.25rem', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))' }}>
            {plans.map((plan) => (
              <section
                key={plan.code}
                className="zp-card"
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  borderTop: plan.popular ? '4px solid var(--zp-green)' : '4px solid var(--zp-navy)',
                  boxShadow: plan.popular ? 'var(--zp-shadow-md)' : 'var(--zp-shadow-sm)',
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.65rem' }}>
                    <h2 style={{ margin: 0, fontSize: '1.35rem' }}>{plan.name}</h2>
                    {plan.popular ? (
                      <span className="zp-badge zp-badge--success">Most Popular</span>
                    ) : (
                      <span className="zp-badge zp-badge--info">Monthly</span>
                    )}
                  </div>

                  <div className="zp-financial" style={{ fontSize: '1.9rem', fontWeight: 700, color: 'var(--zp-navy)', marginBottom: '0.25rem' }}>
                    {formatPKR(plan.price_pkr).replace('.00', '')}
                    <span style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--zp-slate)' }}> / month</span>
                  </div>

                  <p style={{ margin: '0 0 1rem', fontWeight: 600, fontSize: '0.9rem', color: 'var(--zp-royal-blue)' }}>
                    {plan.plots_label} • {plan.staff_label}
                  </p>
                  <p style={{ margin: '0 0 1rem', fontSize: '0.9rem', color: 'var(--zp-slate)' }}>
                    {plan.description}
                  </p>

                  <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 1.5rem', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
                    {(plan.features || []).map((feat) => (
                      <li key={feat} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.88rem', color: 'var(--zp-navy)' }}>
                        <CheckCircle2 size={16} color="#0A8537" style={{ flexShrink: 0 }} />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to={`/society-signup?plan=${plan.code}`}
                  className={`zp-btn ${plan.popular ? 'zp-btn-success' : 'zp-btn-primary'}`}
                  style={{ width: '100%' }}
                >
                  Choose {plan.name} Plan
                  <ArrowRight size={17} />
                </Link>
              </section>
            ))}
          </div>
        )}
      </main>

      <PublicFooter />
    </div>
  );
}
