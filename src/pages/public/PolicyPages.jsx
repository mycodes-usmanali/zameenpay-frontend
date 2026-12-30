import { Link } from 'react-router-dom';
import PublicFooter from '../../components/layout/PublicFooter';
import PublicHeader from '../../components/layout/PublicHeader';

function PolicyShell({ title, updated, sections }) {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--zp-mist)', color: 'var(--zp-navy)' }}>
      <PublicHeader />
      <main style={{ flex: 1, maxWidth: 920, width: '100%', margin: '0 auto', padding: '2.25rem 1.25rem' }}>
        <article className="zp-card" style={{ padding: '2rem' }}>
          <div style={{ marginBottom: '1.25rem', borderBottom: '1px solid var(--zp-border)', paddingBottom: '1rem' }}>
            <span className="zp-badge zp-badge--info" style={{ marginBottom: '0.6rem' }}>
              ZameenPay Official Policy
            </span>
            <h1 style={{ margin: '0.25rem 0 0.4rem', fontSize: 'clamp(1.6rem, 3vw, 2.15rem)' }}>
              {title}
            </h1>
            <p style={{ margin: 0, fontSize: '0.85rem', color: 'var(--zp-slate)' }}>
              Effective Date: {updated} • Contact: support@zameenpay.pk
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {sections.map((sec) => (
              <section key={sec.heading}>
                <h2 style={{ margin: '0 0 0.4rem', fontSize: '1.15rem' }}>{sec.heading}</h2>
                <p style={{ margin: 0, color: 'var(--zp-slate)', lineHeight: 1.7 }}>{sec.body}</p>
              </section>
            ))}
          </div>

          <div style={{ marginTop: '2rem', paddingTop: '1.25rem', borderTop: '1px solid var(--zp-border)', display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            <Link to="/" className="zp-btn zp-btn-outline">Back to Home</Link>
            <Link to="/privacy" className="zp-btn zp-btn-outline">Privacy Policy</Link>
            <Link to="/terms" className="zp-btn zp-btn-outline">Terms of Service</Link>
            <Link to="/refund-policy" className="zp-btn zp-btn-outline">Refund &amp; Cancellation</Link>
          </div>
        </article>
      </main>
      <PublicFooter />
    </div>
  );
}

export function PrivacyPolicyPage() {
  return (
    <PolicyShell
      title="Privacy Policy"
      updated="December 2026"
      sections={[
        {
          heading: '1. Information We Collect',
          body: 'ZameenPay collects account details (full name, email address, phone number), Plot Buyer KYC details (CNIC, city, address, nominee next-of-kin details), housing society inventory records, and uploaded payment deposit slips submitted through the platform.',
        },
        {
          heading: '2. CNIC & Financial Data Protection',
          body: 'All data is stored in PostgreSQL with strict society-level tenant isolation (SocietyMembership & X-Society-ID checks). Buyer CNIC numbers are masked in general staff views and official PDF receipts. Passwords are hashed using Django PBKDF2 and are never stored in plain text.',
        },
        {
          heading: '3. Payment Proof & Gateway Handling',
          body: 'Deposit slip images and PDFs are validated for file integrity and size before storage. Online plan checkout uses hosted gateway sessions so raw card or wallet credentials are never stored on ZameenPay servers.',
        },
        {
          heading: '4. Data Sharing & Retention',
          body: 'Your buyer and installment data is accessible only to authorized Admin/Owner and Accountant/Staff members of the housing society you belong to. ZameenPay does not sell personal records to third-party advertisers. For access or correction requests, email support@zameenpay.pk.',
        },
      ]}
    />
  );
}

export function TermsOfServicePage() {
  return (
    <PolicyShell
      title="Terms of Service"
      updated="December 2026"
      sections={[
        {
          heading: '1. Platform Scope',
          body: 'ZameenPay provides software tools for housing societies, developers, and plot buyers in Pakistan to manage plot inventory, installment schedules, payment deposit verification, receipts, and financial ledgers.',
        },
        {
          heading: '2. Roles & Account Responsibility',
          body: 'Society Admin/Owners are responsible for accuracy of plot pricing, buyer allocations, staff invitations, and payment verification approvals. Plot Buyers are responsible for submitting authentic deposit proofs and protecting their login credentials.',
        },
        {
          heading: '3. Financial Accuracy & Audit Trail',
          body: 'Confirmed installment payments and adjustments generate immutable ledger records and audit log entries. Users must not attempt cross-society access, duplicate transaction submission, or unauthorized privilege escalation.',
        },
        {
          heading: '4. Availability & Support',
          body: 'ZameenPay strives for reliable service availability and transparent notifications. For onboarding, technical support, or dispute escalation, contact support@zameenpay.pk.',
        },
      ]}
    />
  );
}

export function RefundPolicyPage() {
  return (
    <PolicyShell
      title="Refund & Cancellation Policy"
      updated="December 2026"
      sections={[
        {
          heading: '1. Housing Society SaaS Subscriptions',
          body: 'Housing societies may cancel upcoming subscription renewals at any time before the next billing cycle. Duplicate or erroneous SaaS plan charges in PKR are eligible for a full refund within 7 business days after verification via support@zameenpay.pk.',
        },
        {
          heading: '2. Plot Installments & Booking Refunds',
          body: 'ZameenPay acts as the financial record and verification platform for participating housing societies. All plot booking cancellations, transfer fees, and installment refunds between a Plot Buyer and a Housing Society are governed by the respective Housing Society allotment agreement.',
        },
        {
          heading: '3. Rejected Deposit Slips',
          body: 'If a buyer-uploaded payment proof is rejected by a society accountant (e.g., unclear image or mismatching bank reference), no ledger credit is posted and the buyer may re-submit corrected proof or contact their society office directly.',
        },
      ]}
    />
  );
}
