import { useCallback, useEffect, useState } from 'react';
import { CheckCircle2, ExternalLink, XCircle } from 'lucide-react';
import { paymentsApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, formatPKR, unwrapList } from '../../utils/formatters';

export default function VerificationQueuePage() {
  const { activeSocietyId } = useAuth();
  const [submissions, setSubmissions] = useState([]);
  const [filterStatus, setFilterStatus] = useState('PENDING');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const loadSubmissions = useCallback(async () => {
    if (!activeSocietyId) return;
    try {
      const res = await paymentsApi.listSubmissions({ status: filterStatus || undefined });
      setSubmissions(unwrapList(res));
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId, filterStatus]);

  useEffect(() => { loadSubmissions(); }, [loadSubmissions]);

  const handleApprove = async (sub) => {
    if (!window.confirm(`Approve payment submission #${sub.id} for ${formatPKR(sub.amount)}?`)) return;
    setErr(''); setMsg('');
    try {
      const res = await paymentsApi.approveSubmission(sub.id);
      setMsg(`Approved! Receipt ${res.receipt.receipt_number} generated.`);
      await loadSubmissions();
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleViewSlip = async (sub) => {
    setErr('');
    try {
      const blob = await paymentsApi.downloadProofBlob(sub.id);
      const url = URL.createObjectURL(blob);
      window.open(url, '_blank', 'noopener,noreferrer');
      setTimeout(() => URL.revokeObjectURL(url), 60000);
    } catch (e2) {
      setErr(formatError(e2));
    }
  };

  const handleReject = async (e) => {
    e.preventDefault();
    if (!rejectTarget) return;
    setErr(''); setMsg('');
    try {
      await paymentsApi.rejectSubmission(rejectTarget.id, rejectReason);
      setRejectTarget(null);
      setRejectReason('');
      setMsg('Submission rejected and buyer notified.');
      await loadSubmissions();
    } catch (e2) { setErr(formatError(e2)); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      {rejectTarget ? (
        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Reject Submission #{rejectTarget.id}</h3>
            <button type="button" className="zp-btn zp-btn-outline" onClick={() => setRejectTarget(null)}>Cancel</button>
          </div>
          <form onSubmit={handleReject} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <textarea
              required
              minLength={3}
              placeholder="Enter mandatory rejection reason (visible to buyer)..."
              className="zp-textarea"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />
            <div><button type="submit" className="zp-btn zp-btn-danger">Confirm Rejection</button></div>
          </form>
        </section>
      ) : null}

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">Deposit Slip Verification Queue</h3>
          <select className="zp-select" style={{ width: 200 }} value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
            <option value="PENDING">Pending Verification</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="">All Submissions</option>
          </select>
        </div>

        <div className="zp-table-wrap">
          <table className="zp-table">
            <thead>
              <tr><th>Date</th><th>Plot</th><th>Buyer</th><th>Method &amp; Ref</th><th>Amount</th><th>Proof</th><th>Status</th><th>Decision</th></tr>
            </thead>
            <tbody>
              {submissions.map((s) => (
                <tr key={s.id}>
                  <td>{s.payment_date}</td>
                  <td>{s.plot_number}</td>
                  <td>{s.buyer_name}</td>
                  <td>{s.method_label} <div className="zp-mono">{s.transaction_reference || 'No Ref'}</div></td>
                  <td className="zp-financial" style={{ fontWeight: 700 }}>{formatPKR(s.amount)}</td>
                  <td>
                    {s.proof_url ? (
                      <button type="button" onClick={() => handleViewSlip(s)} className="zp-btn zp-btn-outline">
                        <ExternalLink size={15} /> View Slip
                      </button>
                    ) : '—'}
                  </td>
                  <td>
                    <StatusBadge status={s.status} label={s.status_label} />
                    {s.rejection_reason ? <div style={{ fontSize: '0.75rem', color: 'var(--zp-red)', marginTop: 4 }}>{s.rejection_reason}</div> : null}
                  </td>
                  <td>
                    {s.status === 'PENDING' ? (
                      <div style={{ display: 'flex', gap: '0.5rem' }}>
                        <button type="button" className="zp-btn zp-btn-success" onClick={() => handleApprove(s)}>
                          <CheckCircle2 size={15} /> Approve
                        </button>
                        <button type="button" className="zp-btn zp-btn-danger" onClick={() => { setRejectTarget(s); setRejectReason(''); }}>
                          <XCircle size={15} /> Reject
                        </button>
                      </div>
                    ) : 'Completed'}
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
