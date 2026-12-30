import { useCallback, useEffect, useState } from 'react';
import { buyersApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, formatPKR, unwrapList } from '../../utils/formatters';

export default function BuyersPage() {
  const { activeSocietyId, activeRole } = useAuth();
  const [buyers, setBuyers] = useState([]);
  const [search, setSearch] = useState('');
  const [portalTarget, setPortalTarget] = useState(null);
  const [portalForm, setPortalForm] = useState({ email: '', password: '' });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    full_name: '',
    cnic: '',
    phone: '',
    email: '',
    city: '',
    address: '',
    nominee_name: '',
    nominee_cnic: '',
    nominee_relation: '',
  });

  const loadBuyers = useCallback(async () => {
    if (!activeSocietyId) return;
    try {
      const res = await buyersApi.list({ search: search || undefined });
      setBuyers(unwrapList(res));
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId, search]);

  useEffect(() => { loadBuyers(); }, [loadBuyers]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await buyersApi.create(form);
      setForm({ full_name: '', cnic: '', phone: '', email: '', city: '', address: '', nominee_name: '', nominee_cnic: '', nominee_relation: '' });
      await loadBuyers();
      setMsg('Buyer profile created.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleLinkPortal = async (e) => {
    e.preventDefault();
    if (!portalTarget) return;
    setErr(''); setMsg('');
    try {
      await buyersApi.linkPortal(portalTarget.id, portalForm);
      setPortalTarget(null);
      setPortalForm({ email: '', password: '' });
      await loadBuyers();
      setMsg('Buyer portal login linked.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Add New Plot Buyer</h3>
        <form onSubmit={handleCreate} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
          <div className="zp-form-grid">
            <input required placeholder="Full Name" className="zp-input" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
            <input required placeholder="CNIC (35202-1234567-1)" className="zp-input" value={form.cnic} onChange={(e) => setForm({ ...form, cnic: e.target.value })} />
            <input required placeholder="Phone (+923001234567)" className="zp-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
            <input type="email" placeholder="Email (Optional)" className="zp-input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
            <input placeholder="City" className="zp-input" value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })} />
            <input placeholder="Nominee Name" className="zp-input" value={form.nominee_name} onChange={(e) => setForm({ ...form, nominee_name: e.target.value })} />
          </div>
          <div><button type="submit" className="zp-btn zp-btn-primary">Save Buyer</button></div>
        </form>
      </section>

      {portalTarget ? (
        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Link Portal Login — {portalTarget.full_name}</h3>
            <button type="button" className="zp-btn zp-btn-outline" onClick={() => setPortalTarget(null)}>Cancel</button>
          </div>
          <form onSubmit={handleLinkPortal} className="zp-form-grid">
            <input required type="email" placeholder="Buyer Login Email" className="zp-input" value={portalForm.email} onChange={(e) => setPortalForm({ ...portalForm, email: e.target.value })} />
            <div style={{ display: 'flex', gap: '0.6rem' }}>
              <input type="password" placeholder="Password (if new user)" className="zp-input" value={portalForm.password} onChange={(e) => setPortalForm({ ...portalForm, password: e.target.value })} />
              <button type="submit" className="zp-btn zp-btn-success">Link</button>
            </div>
          </form>
        </section>
      ) : null}

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">Buyers Directory</h3>
          <input placeholder="Search buyer name / CNIC..." className="zp-input" style={{ width: 230 }} value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <div className="zp-table-wrap">
          <table className="zp-table">
            <thead>
              <tr><th>Name</th><th>CNIC</th><th>Phone</th><th>Plots</th><th>Paid</th><th>Balance</th><th>Portal</th></tr>
            </thead>
            <tbody>
              {buyers.map((b) => (
                <tr key={b.id}>
                  <td style={{ fontWeight: 600 }}>{b.full_name}</td>
                  <td className="zp-mono">{b.masked_cnic}</td>
                  <td>{b.phone}</td>
                  <td>{b.assigned_plots_count}</td>
                  <td className="zp-financial" style={{ color: 'var(--zp-green)' }}>{formatPKR(b.total_paid_amount)}</td>
                  <td className="zp-financial">{formatPKR(b.outstanding_balance)}</td>
                  <td>
                    {b.user_email ? (
                      <StatusBadge status="ACTIVE" label={b.user_email} />
                    ) : activeRole === 'ADMIN_OWNER' ? (
                      <button type="button" className="zp-btn zp-btn-outline" onClick={() => { setPortalTarget(b); setPortalForm({ email: b.email || '', password: '' }); }}>
                        Enable Portal
                      </button>
                    ) : 'Not Linked'}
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
