import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { installmentsApi, paymentsApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { downloadBlobFile, formatError, formatPKR, unwrapList } from '../../utils/formatters';

export default function PaymentsPage() {
  const { activeSocietyId } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [payments, setPayments] = useState([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    assignment: '',
    amount: '',
    payment_date: new Date().toISOString().slice(0, 10),
    payment_method: 'BANK_TRANSFER',
    bank_reference: '',
    notes: '',
  });

  const loadData = useCallback(async () => {
    if (!activeSocietyId) return;
    try {
      const [asg, pays] = await Promise.all([
        installmentsApi.listAssignments({ status: 'ACTIVE' }),
        paymentsApi.listPayments(),
      ]);
      setAssignments(unwrapList(asg));
      setPayments(unwrapList(pays));
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleRecord = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await paymentsApi.recordDirect({
        ...form,
        assignment: Number(form.assignment),
      });
      setForm({ ...form, amount: '', bank_reference: '', notes: '' });
      await loadData();
      setMsg('Payment recorded, ledger updated, and PDF receipt generated.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleDownloadReceipt = async (receipt) => {
    try {
      const blob = await paymentsApi.downloadReceiptBlob(receipt.id);
      downloadBlobFile(blob, `${receipt.receipt_number}.pdf`);
    } catch (e2) { setErr(formatError(e2)); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Record Direct Payment</h3>
        <form onSubmit={handleRecord} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="zp-form-grid">
            <select required className="zp-select" value={form.assignment} onChange={(e) => setForm({ ...form, assignment: e.target.value })}>
              <option value="">Select Plot Assignment</option>
              {assignments.map((a) => (
                <option key={a.id} value={a.id}>{a.booking_number} — Plot {a.plot_number} ({a.buyer_name})</option>
              ))}
            </select>
            <input required type="number" step="0.01" placeholder="Amount (PKR)" className="zp-input" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <input required type="date" className="zp-input" value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })} />
            <select className="zp-select" value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CHEQUE">Cheque</option>
              <option value="PAY_ORDER">Pay Order</option>
              <option value="CASH">Cash</option>
              <option value="ONLINE">Online / Wallet</option>
            </select>
            <input placeholder="Bank / Tx Reference (Duplicate Protected)" className="zp-input" value={form.bank_reference} onChange={(e) => setForm({ ...form, bank_reference: e.target.value })} />
            <input placeholder="Notes" className="zp-input" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} />
          </div>
          <div><button type="submit" className="zp-btn zp-btn-success">Record Confirmed Payment</button></div>
        </form>
      </section>

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Payment Records &amp; Receipts</h3>
        <div className="zp-table-wrap">
          <table className="zp-table">
            <thead>
              <tr><th>Reference</th><th>Date</th><th>Plot</th><th>Buyer</th><th>Method</th><th>Bank Ref</th><th>Amount</th><th>Status</th><th>Receipt</th></tr>
            </thead>
            <tbody>
              {payments.map((p) => (
                <tr key={p.id}>
                  <td className="zp-mono">{p.reference_number}</td>
                  <td>{p.payment_date}</td>
                  <td>{p.plot_number}</td>
                  <td>{p.buyer_name}</td>
                  <td>{p.method_label}</td>
                  <td className="zp-mono">{p.bank_reference || '—'}</td>
                  <td className="zp-financial" style={{ fontWeight: 700, color: 'var(--zp-green)' }}>{formatPKR(p.amount)}</td>
                  <td><StatusBadge status={p.status} label={p.status_label} /></td>
                  <td>
                    {p.receipt ? (
                      <button type="button" className="zp-btn zp-btn-outline" onClick={() => handleDownloadReceipt(p.receipt)}>
                        <Download size={15} /> PDF
                      </button>
                    ) : '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
