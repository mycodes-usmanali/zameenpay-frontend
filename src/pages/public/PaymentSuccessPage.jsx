import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { CheckCircle2, ShieldAlert, XCircle } from 'lucide-react';
import { societiesApi } from '../../api/domainApi';
import PublicFooter from '../../components/layout/PublicFooter';
import PublicHeader from '../../components/layout/PublicHeader';
import { formatError, formatPKR } from '../../utils/formatters';

export default function PaymentSuccessPage() {
  const [params] = useSearchParams();
  const orderNumber = params.get('order') || params.get('order_id') || '';
  const tracker = params.get('tracker') || params.get('beacon') || '';
  const sig = params.get('sig') || '';

  const [state, setState] = useState({
    loading: true,
    order: null,
    error: '',
  });

  useEffect(() => {
    if (!orderNumber || !tracker) {
      setState({
        loading: false,
        order: null,
        error: 'Missing Safepay order or tracker parameters. Complete checkout via /pricing to verify a payment.',
      });
      return;
    }

    societiesApi
      .verifySubscriptionPayment({ order_number: orderNumber, tracker, sig })
      .then((res) => {
        setState({ loading: false, order: res.order, error: '' });
      })
      .catch((err) => {
        setState({ loading: false, order: null, error: formatError(err) });
      });
  }, [orderNumber, tracker, sig]);

  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--zp-mist)', color: 'var(--zp-navy)' }}>
      <PublicHeader />

      <main style={{ flex: 1, maxWidth: 680, width: '100%', margin: '0 auto', padding: '2.5rem 1.25rem' }}>
        <section className="zp-card" style={{ padding: '2rem', borderTop: '4px solid var(--zp-green)' }}>
          {state.loading ? (
            <div style={{ textAlign: 'center', padding: '1.5rem 0' }}>
              Verifying payment with Safepay Sandbox server...
            </div>
          ) : state.error ? (
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', color: 'var(--zp-red)', marginBottom: '0.75rem' }}>
                <XCircle size={28} />
                <h1 style={{ margin: 0, fontSize: '1.45rem', color: 'var(--zp-red)' }}>Payment Verification Incomplete</h1>
              </div>
              <div className="zp-alert zp-alert--error" style={{ marginBottom: '1.25rem' }}>
                {state.error}
              </div>
              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/pricing" className="zp-btn zp-btn-outline">Back to Pricing</Link>
                <Link to="/dashboard" className="zp-btn zp-btn-primary">Go to Dashboard</Link>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem', marginBottom: '1rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
                  <CheckCircle2 size={30} color="#0A8537" />
                  <h1 style={{ margin: 0, fontSize: '1.5rem' }}>Payment Verified Successfully</h1>
                </div>
                {state.order?.is_test_mode ? (
                  <span className="zp-badge zp-badge--warning">
                    <ShieldAlert size={14} /> TEST MODE
                  </span>
                ) : null}
              </div>

              <p style={{ color: 'var(--zp-slate)', margin: '0 0 1.25rem' }}>
                Your housing society subscription has been verified server-side via Safepay Sandbox and recorded in your Admin Dashboard.
              </p>

              <div style={{ background: 'var(--zp-mist)', borderRadius: '10px', padding: '1rem', border: '1px solid var(--zp-border)', display: 'grid', gap: '0.6rem', marginBottom: '1.5rem' }}>
                <div><strong>Order Number:</strong> <span className="zp-mono">{state.order.order_number}</span></div>
                <div><strong>Society:</strong> {state.order.society_name}</div>
                <div><strong>Plan:</strong> {state.order.plan_name}</div>
                <div><strong>Amount Paid:</strong> <span className="zp-financial" style={{ fontWeight: 700, color: 'var(--zp-green)' }}>{formatPKR(state.order.amount_pkr)}</span></div>
                <div><strong>Safepay Tracker:</strong> <span className="zp-mono">{state.order.tracker_token}</span></div>
                <div><strong>Status:</strong> {state.order.status_label}</div>
              </div>

              <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
                <Link to="/dashboard" className="zp-btn zp-btn-success">Open Admin Dashboard</Link>
                <Link to="/societies" className="zp-btn zp-btn-outline">Manage Society &amp; Staff</Link>
              </div>
            </div>
          )}
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
