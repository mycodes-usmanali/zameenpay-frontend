import { Link } from 'react-router-dom';
import { CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';

export default function PublicFooter() {
  return (
    <footer style={{ background: 'var(--zp-navy)', color: 'var(--zp-white)', padding: '3rem 1.25rem' }}>
      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          display: 'grid',
          gap: '1.5rem',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        }}
      >
        <div>
          <BrandLogo light height={60} />
          <p style={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.9rem', marginTop: '0.75rem' }}>
            Every Plot. Every Installment. On Time. • Har Kist, Waqt Par.
          </p>
        </div>

        <div>
          <h4 style={{ color: 'var(--zp-white)', marginTop: 0 }}>Platform Access</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.82)' }}>
            <Link to="/pricing">Pricing Plans (PKR)</Link>
            <Link to="/society-signup">Register Housing Society</Link>
            <Link to="/login">Sign In to Portal</Link>
            <Link to="/register">Plot Buyer Registration</Link>
            <Link to="/accept-invitation">Accept Staff/Owner Invitation</Link>
            <Link to="/status">System Health Check</Link>
          </div>
        </div>

        <div>
          <h4 style={{ color: 'var(--zp-white)', marginTop: 0 }}>Legal &amp; Policies</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.9rem', color: 'rgba(255,255,255,0.82)' }}>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
            <Link to="/refund-policy">Refund &amp; Cancellation Policy</Link>
          </div>
        </div>

        <div>
          <h4 style={{ color: 'var(--zp-white)', marginTop: 0 }}>Security &amp; Contact</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.45rem', fontSize: '0.88rem', color: 'rgba(255,255,255,0.8)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <ShieldCheck size={16} color="#0A8537" /> Role-Based Multi-Society Isolation
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <Lock size={16} color="#2368D4" /> JWT Auth &amp; Immutable Decimal Ledger
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem' }}>
              <CheckCircle2 size={16} color="#F5A623" /> support@zameenpay.pk • Lahore, Pakistan
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}
