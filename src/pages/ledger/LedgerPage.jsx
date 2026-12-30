import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { ledgerApi, paymentsApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { downloadBlobFile, formatError, formatPKR, unwrapList } from '../../utils/formatters';

export default function LedgerPage() {
  const { activeSocietyId, activeRole } = useAuth();
  const [entries, setEntries] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [reconciliation, setReconciliation] = useState(null);
  const [search, setSearch] = useState('');
  const [err, setErr] = useState('');

  const loadData = useCallback(async () => {
    if (!activeSocietyId) return;
    try {
      const [led, recList] = await Promise.all([
        ledgerApi.list({ search: search || undefined }),
        paymentsApi.listReceipts(),
      ]);
      setEntries(unwrapList(led));
      setReceipts(unwrapList(recList));
      if (activeRole !== 'PLOT_BUYER') {
        const rec = await ledgerApi.reconciliation();
        setReconciliation(rec);
      } else {
        setReconciliation(null);
      }
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId, activeRole, search]);

  useEffect(() => { loadData(); }, [loadData]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}

      {reconciliation ? (
        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Society Ledger &amp; Installment Reconciliation</h3>
            <StatusBadge
              status={reconciliation.is_reconciled ? 'PAID' : 'OVERDUE'}
              label={reconciliation.is_reconciled ? 'Reconciled (100% Match)' : 'Variance Detected'}
            />
          </div>
          <div className="zp-grid-kpi">
            <div><span style={{ fontSize: '0.8rem', color: 'var(--zp-slate)' }}>Ledger Debits</span><div className="zp-financial" style={{ fontWeight: 700 }}>{formatPKR(reconciliation.ledger_total_debits)}</div></div>
            <div><span style={{ fontSize: '0.8rem', color: 'var(--zp-slate)' }}>Ledger Credits</span><div className="zp-financial" style={{ fontWeight: 700, color: 'var(--zp-green)' }}>{formatPKR(reconciliation.ledger_total_credits)}</div></div>
            <div><span style={{ fontSize: '0.8rem', color: 'var(--zp-slate)' }}>Ledger Outstanding</span><div className="zp-financial" style={{ fontWeight: 700 }}>{formatPKR(reconciliation.ledger_outstanding)}</div></div>
            <div><span style={{ fontSize: '0.8rem', color: 'var(--zp-slate)' }}>Installment Outstanding</span><div className="zp-financial" style={{ fontWeight: 700 }}>{formatPKR(reconciliation.installment_outstanding)}</div></div>
          </div>
        </section>
      ) : null}

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">Digital Financial Ledger</h3>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <input placeholder="Search booking / plot / buyer..." className="zp-input" style={{ width: 220 }} value={search} onChange={(e) => setSearch(e.target.value)} />
            <button
              type="button"
              className="zp-btn zp-btn-outline"
              onClick={() => ledgerApi.exportCsvBlob().then((b) => downloadBlobFile(b, 'zameenpay-ledger.csv'))}
            >
              <Download size={16} /> Export CSV
            </button>
          </div>
        </div>
        <div className="zp-table-wrap">
          <table className="zp-table">
            <thead>
              <tr><th>Date</th><th>Booking</th><th>Plot</th><th>Buyer</th><th>Category</th><th>Type</th><th>Amount</th><th>Balance</th><th>Description</th></tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e.id}>
                  <td>{new Date(e.created_at).toLocaleDateString()}</td>
                  <td className="zp-mono">{e.booking_number}</td>
                  <td>{e.plot_number}</td>
                  <td>{e.buyer_name}</td>
                  <td>{e.category_label}</td>
                  <td><StatusBadge status={e.entry_type === 'CREDIT' ? 'PAID' : 'DUE_SOON'} label={e.entry_type} /></td>
                  <td className="zp-financial" style={{ color: e.entry_type === 'CREDIT' ? 'var(--zp-green)' : 'var(--zp-navy)', fontWeight: 600 }}>
                    {formatPKR(e.amount)}
                  </td>
                  <td className="zp-financial" style={{ fontWeight: 700 }}>{formatPKR(e.running_balance)}</td>
                  <td>{e.description}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Verified PDF Receipts</h3>
        {receipts.length ? (
          <div className="zp-table-wrap">
            <table className="zp-table">
              <thead><tr><th>Receipt #</th><th>Payment Ref</th><th>Date</th><th>Plot</th><th>Buyer</th><th>Amount</th><th>Download</th></tr></thead>
              <tbody>
                {receipts.map((r) => (
                  <tr key={r.id}>
                    <td className="zp-mono">{r.receipt_number}</td>
                    <td className="zp-mono">{r.payment_reference}</td>
                    <td>{r.payment_date}</td>
                    <td>Plot {r.plot_number}</td>
                    <td>{r.buyer_name}</td>
                    <td className="zp-financial" style={{ color: 'var(--zp-green)', fontWeight: 700 }}>{formatPKR(r.amount)}</td>
                    <td>
                      <button type="button" className="zp-btn zp-btn-outline" onClick={() => paymentsApi.downloadReceiptBlob(r.id).then((b) => downloadBlobFile(b, `${r.receipt_number}.pdf`))}>
                        <Download size={15} /> PDF
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--zp-slate)' }}>No verified receipts generated yet.</p>
        )}
      </section>
    </div>
  );
}
