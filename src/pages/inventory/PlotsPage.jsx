import { useCallback, useEffect, useState } from 'react';
import { inventoryApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, formatPKR, unwrapList } from '../../utils/formatters';

export default function PlotsPage() {
  const { activeSocietyId, activeRole } = useAuth();
  const [plots, setPlots] = useState([]);
  const [projects, setProjects] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filters, setFilters] = useState({ search: '', status: '', project: '' });
  const [transfers, setTransfers] = useState(null);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const [form, setForm] = useState({
    project: '',
    block: '',
    category: '',
    plot_number: '',
    size_value: '5.00',
    size_unit: 'MARLA',
    dimensions: '25x50',
    base_price: '',
    location_notes: '',
  });

  const loadData = useCallback(async () => {
    if (!activeSocietyId) return;
    try {
      const [pl, pr, bl, cat] = await Promise.all([
        inventoryApi.listPlots({
          search: filters.search || undefined,
          status: filters.status || undefined,
          project: filters.project || undefined,
        }),
        inventoryApi.listProjects(),
        inventoryApi.listBlocks(),
        inventoryApi.listCategories(),
      ]);
      setPlots(unwrapList(pl));
      setProjects(unwrapList(pr));
      setBlocks(unwrapList(bl));
      setCategories(unwrapList(cat));
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId, filters]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreatePlot = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await inventoryApi.createPlot({ ...form, category: form.category || null });
      setForm({ ...form, plot_number: '', base_price: '', location_notes: '' });
      await loadData();
      setMsg('Plot added to inventory.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const viewTransfers = async (plot) => {
    try {
      const list = await inventoryApi.getPlotTransfers(plot.id);
      setTransfers({ plot, items: unwrapList(list) });
    } catch (e2) { setErr(formatError(e2)); }
  };

  const filteredBlocks = blocks.filter((b) => !form.project || String(b.project) === String(form.project));

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      {activeRole === 'ADMIN_OWNER' ? (
        <section className="zp-card">
          <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Add Plot to Inventory</h3>
          <form onSubmit={handleCreatePlot} style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
            <div className="zp-form-grid">
              <select required className="zp-select" value={form.project} onChange={(e) => setForm({ ...form, project: e.target.value, block: '' })}>
                <option value="">Select Project</option>
                {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
              </select>
              <select required className="zp-select" value={form.block} onChange={(e) => setForm({ ...form, block: e.target.value })}>
                <option value="">Select Block</option>
                {filteredBlocks.map((b) => <option key={b.id} value={b.id}>{b.name} ({b.code})</option>)}
              </select>
              <input required placeholder="Plot Number (e.g. 104-A)" className="zp-input" value={form.plot_number} onChange={(e) => setForm({ ...form, plot_number: e.target.value })} />
              <select className="zp-select" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                <option value="">Category (Optional)</option>
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input required type="number" step="0.01" placeholder="Size" className="zp-input" value={form.size_value} onChange={(e) => setForm({ ...form, size_value: e.target.value })} />
                <select className="zp-select" value={form.size_unit} onChange={(e) => setForm({ ...form, size_unit: e.target.value })}>
                  <option value="MARLA">Marla</option>
                  <option value="KANAL">Kanal</option>
                  <option value="SQ_FT">Sq. Ft.</option>
                  <option value="SQ_YD">Sq. Yd.</option>
                </select>
              </div>
              <input required type="number" step="0.01" placeholder="Base Price (PKR)" className="zp-input" value={form.base_price} onChange={(e) => setForm({ ...form, base_price: e.target.value })} />
            </div>
            <div><button type="submit" className="zp-btn zp-btn-primary">Create Plot</button></div>
          </form>
        </section>
      ) : null}

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">Plot Availability &amp; Inventory</h3>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <input placeholder="Search plot #..." className="zp-input" style={{ width: 180 }} value={filters.search} onChange={(e) => setFilters({ ...filters, search: e.target.value })} />
            <select className="zp-select" style={{ width: 150 }} value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value })}>
              <option value="">All Statuses</option>
              <option value="AVAILABLE">Available</option>
              <option value="BOOKED">Booked</option>
              <option value="SOLD">Sold</option>
              <option value="CANCELLED">Cancelled</option>
            </select>
          </div>
        </div>

        <div className="zp-table-wrap">
          <table className="zp-table">
            <thead>
              <tr><th>Plot #</th><th>Project / Block</th><th>Size</th><th>Category</th><th>Base Price</th><th>Buyer</th><th>Status</th><th>History</th></tr>
            </thead>
            <tbody>
              {plots.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 700 }}>{p.plot_number}</td>
                  <td>{p.project_name} — {p.block_name}</td>
                  <td>{p.size_value} {p.size_unit}</td>
                  <td>{p.category_name || 'Standard'}</td>
                  <td className="zp-financial">{formatPKR(p.base_price)}</td>
                  <td>{p.current_buyer_name || 'Unassigned'}</td>
                  <td><StatusBadge status={p.status} label={p.status_label} /></td>
                  <td>
                    <button type="button" className="zp-btn zp-btn-outline" onClick={() => viewTransfers(p)}>
                      Transfers
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {transfers ? (
        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Transfer History — Plot {transfers.plot.plot_number}</h3>
            <button type="button" className="zp-btn zp-btn-outline" onClick={() => setTransfers(null)}>Close</button>
          </div>
          {transfers.items.length ? (
            <div className="zp-table-wrap">
              <table className="zp-table">
                <thead><tr><th>Date</th><th>From</th><th>To</th><th>Transfer Fee</th><th>Notes</th></tr></thead>
                <tbody>
                  {transfers.items.map((t) => (
                    <tr key={t.id}>
                      <td>{t.transfer_date}</td>
                      <td>{t.from_buyer_name || '—'}</td>
                      <td>{t.to_buyer_name}</td>
                      <td className="zp-financial">{formatPKR(t.transfer_fee)}</td>
                      <td>{t.notes || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ margin: 0, color: 'var(--zp-slate)' }}>No ownership transfers recorded for this plot.</p>
          )}
        </section>
      ) : null}
    </div>
  );
}
