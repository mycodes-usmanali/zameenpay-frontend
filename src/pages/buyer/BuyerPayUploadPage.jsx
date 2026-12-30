import { useCallback, useEffect, useState } from 'react';
import { Download, UploadCloud } from 'lucide-react';
import { installmentsApi, paymentsApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { downloadBlobFile, formatError, formatPKR, unwrapList } from '../../utils/formatters';

export default function BuyerPayUploadPage() {
  const { activeSocietyId } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [installments, setInstallments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [proofFile, setProofFile] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [form, setForm] = useState({
    assignment: '',
    installment: '',
    amount: '',
    payment_date: new Date().toISOString().slice(0, 10),
    payment_method: 'BANK_TRANSFER',
    bank_name: '',
    transaction_reference: '',
    notes: '',
  });

  const loadData = useCallback(async () => {
    if (!activeSocietyId) return;
    try {
      const [asg, sch, subs] = await Promise.all([
        installmentsApi.listAssignments({ status: 'ACTIVE' }),
        installmentsApi.listSchedule(),
        paymentsApi.listSubmissions(),
      ]);
      const aList = unwrapList(asg);
      setAssignments(aList);
      setInstallments(unwrapList(sch));
      setSubmissions(unwrapList(subs));
      if (aList.length === 1 && !form.assignment) {
        setForm((prev) => ({ ...prev, assignment: String(aList[0].id) }));
      }
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId, form.assignment]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!proofFile) {
      setErr('Please select a JPG, PNG, or PDF deposit slip.');
      return;
    }
    setErr(''); setMsg(''); setSubmitting(true);
    try {
      const fd = new FormData();
      fd.append('assignment', form.assignment);
      if (form.installment) fd.append('installment', form.installment);
      fd.append('amount', form.amount);
      fd.append('payment_date', form.payment_date);
      fd.append('payment_method', form.payment_method);
      fd.append('bank_name', form.bank_name);
      fd.append('transaction_reference', form.transaction_reference);
      fd.append('notes', form.notes);
      fd.append('proof_file', proofFile);

      await paymentsApi.submitProof(fd);
      setForm({ ...form, installment: '', amount: '', bank_name: '', transaction_reference: '', notes: '' });
      setProofFile(null);
      await loadData();
      setMsg('Payment proof submitted for verification.');
    } catch (e2) { setErr(formatError(e2)); } finally { setSubmitting(false); }
  };

  const assignmentInstallments = installments.filter(
    (i) => String(i.assignment) === String(form.assignment) && i.status !== 'PAID'
  );

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Upload Payment Deposit Slip</h3>
        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="zp-form-grid">
            <select required className="zp-select" value={form.assignment} onChange={(e) => setForm({ ...form, assignment: e.target.value, installment: '' })}>
              <option value="">Select Your Plot</option>
              {assignments.map((a) => <option key={a.id} value={a.id}>Plot {a.plot_number} ({a.booking_number})</option>)}
            </select>
            <select
              className="zp-select"
              value={form.installment}
              onChange={(e) => {
                const chosen = assignmentInstallments.find((i) => String(i.id) === e.target.value);
                setForm({
                  ...form,
                  installment: e.target.value,
                  amount: chosen ? chosen.remaining_balance : form.amount,
                });
              }}
            >
              <option value="">Auto-Allocate FIFO Across Dues</option>
              {assignmentInstallments.map((i) => (
                <option key={i.id} value={i.id}>{i.title} — Due {formatPKR(i.remaining_balance)}</option>
              ))}
            </select>
            <input required type="number" step="0.01" placeholder="Paid Amount (PKR)" className="zp-input" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
            <input required type="date" className="zp-input" value={form.payment_date} onChange={(e) => setForm({ ...form, payment_date: e.target.value })} />
            <select className="zp-select" value={form.payment_method} onChange={(e) => setForm({ ...form, payment_method: e.target.value })}>
              <option value="BANK_TRANSFER">Bank Transfer</option>
              <option value="CHEQUE">Cheque</option>
              <option value="PAY_ORDER">Pay Order</option>
              <option value="ONLINE">Online / Mobile Wallet</option>
            </select>
            <input placeholder="Bank Name (e.g. Meezan / HBL)" className="zp-input" value={form.bank_name} onChange={(e) => setForm({ ...form, bank_name: e.target.value })} />
            <input placeholder="Bank Transaction Reference" className="zp-input" value={form.transaction_reference} onChange={(e) => setForm({ ...form, transaction_reference: e.target.value })} />
            <input required type="file" accept=".jpg,.jpeg,.png,.pdf" className="zp-input" onChange={(e) => setProofFile(e.target.files?.[0] || null)} />
          </div>
          <div>
            <button type="submit" disabled={submitting} className="zp-btn zp-btn-success">
              <UploadCloud size={17} />
              {submitting ? 'Uploading...' : 'Submit Payment Proof'}
            </button>
          </div>
        </form>
      </section>

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>My Payment Verification History</h3>
        <div className="zp-table-wrap">
          <table className="zp-table">
            <thead><tr><th>Date</th><th>Plot</th><th>Ref</th><th>Amount</th><th>Status</th><th>Receipt</th></tr></thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id}>
                  <td>{s.payment_date}</td>
                  <td>Plot {s.plot_number}</td>
                  <td className="zp-mono">{s.transaction_reference || '—'}</td>
                  <td className="zp-financial">{formatPKR(s.amount)}</td>
                  <td>
                    <StatusBadge status={s.status} label={s.status_label} />
                    {s.rejection_reason ? <div style={{ fontSize: '0.75rem', color: 'var(--zp-red)', marginTop: 4 }}>{s.rejection_reason}</div> : null}
                  </td>
                  <td>
                    {s.receipt_id ? (
                      <button
                        type="button"
                        className="zp-btn zp-btn-outline"
                        onClick={() => paymentsApi.downloadReceiptBlob(s.receipt_id).then((b) => downloadBlobFile(b, `receipt-${s.receipt_id}.pdf`))}
                      >
                        <Download size={15} /> Receipt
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
