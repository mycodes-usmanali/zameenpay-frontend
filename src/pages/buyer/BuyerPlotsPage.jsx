import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { installmentsApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, formatPKR, unwrapList } from '../../utils/formatters';

export default function BuyerPlotsPage() {
  const { activeSocietyId } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!activeSocietyId) return;
    Promise.all([installmentsApi.listAssignments(), installmentsApi.listSchedule()])
      .then(([a, s]) => {
        setAssignments(unwrapList(a));
        setSchedule(unwrapList(s));
      })
      .catch((e) => setErr(formatError(e)));
  }, [activeSocietyId]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">My Assigned Plots</h3>
          <Link to="/pay-upload" className="zp-btn zp-btn-success">Upload Payment Proof</Link>
        </div>
        {assignments.length ? (
          <div className="zp-grid-2">
            {assignments.map((a) => (
              <div key={a.id} className="zp-card" style={{ background: 'var(--zp-mist)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <strong>Plot {a.plot_number} ({a.block_name})</strong>
                  <StatusBadge status={a.status} />
                </div>
                <div style={{ fontSize: '0.84rem', color: 'var(--zp-slate)', margin: '0.35rem 0' }}>
                  {a.project_name} • Booking: <span className="zp-mono">{a.booking_number}</span>
                </div>
                <div className="zp-financial" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.6rem', fontSize: '0.88rem' }}>
                  <span>Paid: <strong style={{ color: 'var(--zp-green)' }}>{formatPKR(a.total_paid)}</strong></span>
                  <span>Remaining: <strong>{formatPKR(a.remaining_balance)}</strong></span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--zp-slate)' }}>No plots are assigned to your profile in this society yet.</p>
        )}
      </section>

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>My Installment Schedule</h3>
        <div className="zp-table-wrap">
          <table className="zp-table">
            <thead><tr><th>Plot</th><th>Installment</th><th>Due Date</th><th>Payable</th><th>Paid</th><th>Remaining</th><th>Status</th></tr></thead>
            <tbody>
              {schedule.map((i) => (
                <tr key={i.id}>
                  <td>Plot {i.plot_number}</td>
                  <td>{i.title}</td>
                  <td>{i.due_date}</td>
                  <td className="zp-financial">{formatPKR(i.total_payable)}</td>
                  <td className="zp-financial" style={{ color: 'var(--zp-green)' }}>{formatPKR(i.amount_paid)}</td>
                  <td className="zp-financial" style={{ fontWeight: 700 }}>{formatPKR(i.remaining_balance)}</td>
                  <td><StatusBadge status={i.status} label={i.status_label} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
