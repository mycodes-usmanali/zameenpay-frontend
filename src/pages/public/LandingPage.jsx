import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  FileCheck2,
  Mail,
  Receipt,
  TrendingUp,
  UploadCloud,
  Users,
} from 'lucide-react';
import { notificationsApi } from '../../api/domainApi';
import PublicFooter from '../../components/layout/PublicFooter';
import PublicHeader from '../../components/layout/PublicHeader';
import { useAuth } from '../../context/AuthContext';
import { formatError } from '../../utils/formatters';

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const [subName, setSubName] = useState('');
  const [subEmail, setSubEmail] = useState('');
  const [submittingEmail, setSubmittingEmail] = useState(false);
  const [subMsg, setSubMsg] = useState('');
  const [subErr, setSubErr] = useState('');

  const handleEmailSignup = async (e) => {
    e.preventDefault();
    setSubErr('');
    setSubMsg('');
    setSubmittingEmail(true);
    try {
      const res = await notificationsApi.subscribeEmail({
        full_name: subName.trim(),
        email: subEmail.trim(),
        source: 'landing_page',
      });
      setSubMsg(res.detail || 'Saved! Thank you for subscribing.');
      setSubName('');
      setSubEmail('');
    } catch (err) {
      setSubErr(formatError(err));
    } finally {
      setSubmittingEmail(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', background: 'var(--zp-mist)', color: 'var(--zp-navy)' }}>
      <PublicHeader />

      {/* Section 1: Hero */}
      <section
        style={{
          background: 'linear-gradient(135deg, #041C3E 0%, #0D2D5E 65%, #0A8537 130%)',
          color: 'var(--zp-white)',
          padding: '4rem 1.25rem',
        }}
      >
        <div style={{ maxWidth: 1240, margin: '0 auto', display: 'grid', gap: '2rem', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', alignItems: 'center' }}>
          <div>
            <span
              className="zp-badge"
              style={{
                background: 'rgba(10, 133, 55, 0.25)',
                color: '#A7F3D0',
                border: '1px solid rgba(167, 243, 208, 0.3)',
                marginBottom: '1rem',
              }}
            >
              Pakistani Real Estate Installment SaaS
            </span>
            <h1
              style={{
                color: 'var(--zp-white)',
                fontSize: 'clamp(1.9rem, 4vw, 3rem)',
                lineHeight: 1.15,
                margin: '0 0 0.85rem',
              }}
            >
              Every Plot. Every Installment. On Time.
            </h1>
            <p
              style={{
                fontSize: '1.1rem',
                color: '#D1FAE5',
                fontWeight: 600,
                margin: '0 0 0.45rem',
              }}
            >
              Har Kist, Waqt Par.
            </p>
            <p className="zp-urdu" lang="ur" style={{ fontSize: '1.25rem', color: '#E2E8F0', margin: '0 0 1.25rem', textAlign: 'start' }}>
              ہر پلاٹ، ہر قسط، وقت پر — ہاؤسنگ سوسائٹیز اور خریداروں کے لیے جدید ڈیجیٹل نظام
            </p>
            <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: '1rem', maxWidth: 560, margin: '0 0 1.5rem' }}>
              Centralize housing society plot inventory, automated installment schedules, deposit slip verification,
              immutable ledgers, and instant PDF payment receipts in one secure multi-society platform.
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.85rem' }}>
              <Link to={isAuthenticated ? '/dashboard' : '/login'} className="zp-btn zp-btn-success">
                Launch Platform
                <ArrowRight size={17} />
              </Link>
              <Link
                to="/register"
                className="zp-btn zp-btn-outline"
                style={{ background: 'var(--zp-white)', color: 'var(--zp-navy)' }}
              >
                Register as Plot Buyer
              </Link>
            </div>
          </div>

          <div
            className="zp-card"
            style={{
              background: 'rgba(255,255,255,0.97)',
              color: 'var(--zp-navy)',
              boxShadow: 'var(--zp-shadow-md)',
            }}
          >
            <div className="zp-card-header">
              <h3 className="zp-card-title">Live Installment Control</h3>
              <span className="zp-badge zp-badge--success">Verified Ledger</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              {[
                { label: 'Plot Inventory & Allocation', badge: 'Real-Time', variant: 'info' },
                { label: 'Due-Soon Reminders', badge: 'Due Soon', variant: 'warning' },
                { label: 'Overdue Surcharge Engine', badge: 'Overdue', variant: 'danger' },
                { label: 'Accountant Deposit Verification', badge: 'Verified PDF', variant: 'success' },
              ].map((row) => (
                <div
                  key={row.label}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    padding: '0.75rem',
                    borderRadius: '10px',
                    background: 'var(--zp-mist)',
                  }}
                >
                  <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{row.label}</span>
                  <span className={`zp-badge zp-badge--${row.variant}`}>{row.badge}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: About ZameenPay */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '3.5rem 1.25rem' }}>
        <div className="zp-card" style={{ padding: '2rem' }}>
          <h2 style={{ marginTop: 0, fontSize: '1.65rem' }}>About ZameenPay</h2>
          <p style={{ color: 'var(--zp-slate)', fontSize: '1rem', maxWidth: 860, margin: 0 }}>
            Built specifically for Pakistani housing societies, real-estate developers, and property agencies,
            ZameenPay replaces error-prone Excel sheets and paper registers with auditable decimal ledgers,
            transparent bank slip verification, multi-society role isolation, and mobile-first Urdu/English access.
          </p>
        </div>
      </section>

      {/* Section 3: Features */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '0 1.25rem 3.5rem' }}>
        <h2 style={{ fontSize: '1.65rem', marginBottom: '1.25rem' }}>Core Platform Features</h2>
        <div className="zp-grid-kpi">
          {[
            { icon: Building2, title: 'Multi-Society SaaS', desc: 'Isolated data per housing society with distinct roles per membership.' },
            { icon: FileCheck2, title: 'Installment Engine', desc: 'Down payments, monthly/quarterly schedules, and automatic late surcharges.' },
            { icon: UploadCloud, title: 'Deposit Slip Verification', desc: 'Buyers upload proof; staff verify or reject with mandatory audit reasons.' },
            { icon: Receipt, title: 'Instant PDF Receipts', desc: 'Server-generated branded receipts and immutable running PKR ledgers.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="zp-card">
              <Icon size={24} color="#2368D4" />
              <h3 style={{ margin: '0.75rem 0 0.4rem', fontSize: '1.05rem' }}>{title}</h3>
              <p style={{ margin: 0, color: 'var(--zp-slate)', fontSize: '0.9rem' }}>{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Section 4: How It Works */}
      <section style={{ background: 'var(--zp-white)', padding: '3.5rem 1.25rem', borderTop: '1px solid var(--zp-border)', borderBottom: '1px solid var(--zp-border)' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto' }}>
          <h2 style={{ fontSize: '1.65rem', marginTop: 0, marginBottom: '1.25rem' }}>How ZameenPay Works</h2>
          <div style={{ display: 'grid', gap: '1rem', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
            {[
              { step: '01', title: 'Onboard Society & Plots', desc: 'Create projects, blocks, categories, and plot inventory.' },
              { step: '02', title: 'Assign Plot & Schedule', desc: 'Allocate a plot to a buyer and auto-generate exact PKR installments.' },
              { step: '03', title: 'Submit & Verify Slips', desc: 'Buyers upload deposit proofs; accountants approve or reject.' },
              { step: '04', title: 'Track Ledgers & Reports', desc: 'Automatic PDF receipts, overdue alerts, and reconciliation.' },
            ].map((item) => (
              <div key={item.step} className="zp-card" style={{ background: 'var(--zp-mist)' }}>
                <span className="zp-badge zp-badge--info">Step {item.step}</span>
                <h3 style={{ margin: '0.75rem 0 0.35rem', fontSize: '1rem' }}>{item.title}</h3>
                <p style={{ margin: 0, color: 'var(--zp-slate)', fontSize: '0.88rem' }}>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sections 5 & 6: Benefits for Housing Societies & Plot Buyers */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '3.5rem 1.25rem' }}>
        <div className="zp-grid-2">
          <div className="zp-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
              <TrendingUp size={22} color="#0A8537" />
              <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Benefits for Housing Societies</h2>
            </div>
            <ul style={{ margin: 0, paddingInlineStart: '1.2rem', color: 'var(--zp-slate)', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <li>Eliminate duplicate deposit references and manual reconciliation errors.</li>
              <li>Separate Admin/Owner and Accountant/Staff access with complete audit trails.</li>
              <li>Real-time cashflow dashboards, overdue aging reports, and CSV/PDF exports.</li>
            </ul>
          </div>

          <div className="zp-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', marginBottom: '0.85rem' }}>
              <Users size={22} color="#2368D4" />
              <h2 style={{ margin: 0, fontSize: '1.35rem' }}>Benefits for Plot Buyers</h2>
            </div>
            <ul style={{ margin: 0, paddingInlineStart: '1.2rem', color: 'var(--zp-slate)', display: 'flex', flexDirection: 'column', gap: '0.55rem' }}>
              <li>24/7 mobile-first access to plot schedules, balances, and due-date reminders.</li>
              <li>Upload bank transfer, cheque, or pay order slips directly from your phone.</li>
              <li>Download verified official PDF payment receipts anytime, in English or Urdu RTL.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Section 7: Email Sign-Up & Footer */}
      <section style={{ maxWidth: 1240, margin: '0 auto', padding: '0 1.25rem 3.5rem' }}>
        <div className="zp-card" style={{ padding: '2rem', borderTop: '4px solid var(--zp-green)' }}>
          <div style={{ display: 'grid', gap: '1.5rem', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', alignItems: 'center' }}>
            <div>
              <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.45rem' }}>
                Get ZameenPay Updates &amp; Society Onboarding Info
              </h2>
              <p style={{ margin: 0, color: 'var(--zp-slate)', fontSize: '0.94rem' }}>
                Leave your email address to receive product updates, society onboarding guides, and release announcements directly in your inbox.
              </p>
            </div>
            <div>
              {subErr ? <div className="zp-alert zp-alert--error" style={{ marginBottom: '0.75rem' }}>{subErr}</div> : null}
              {subMsg ? <div className="zp-alert zp-alert--success" style={{ marginBottom: '0.75rem' }}>{subMsg}</div> : null}
              <form onSubmit={handleEmailSignup} style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
                <div className="zp-form-grid">
                  <input
                    type="text"
                    aria-label="Your Name"
                    className="zp-input"
                    placeholder="Your Name (Optional)"
                    value={subName}
                    onChange={(e) => setSubName(e.target.value)}
                  />
                  <input
                    type="email"
                    required
                    aria-label="Email Address"
                    className="zp-input"
                    placeholder="you@society.pk"
                    value={subEmail}
                    onChange={(e) => setSubEmail(e.target.value)}
                  />
                </div>
                <div>
                  <button type="submit" disabled={submittingEmail} className="zp-btn zp-btn-success">
                    <Mail size={17} />
                    {submittingEmail ? 'Saving...' : 'Subscribe for Updates'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      </section>

      <PublicFooter />
    </div>
  );
}
