import { useCallback, useEffect, useState } from 'react';
import { inventoryApi, societiesApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, unwrapList } from '../../utils/formatters';

export default function ProjectsBlocksPage() {
  const { activeSocietyId } = useAuth();
  const [projects, setProjects] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [phases, setPhases] = useState([]);
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const [projForm, setProjForm] = useState({ name: '', code: '', location: '', total_area: '', status: 'ACTIVE' });
  const [blockForm, setBlockForm] = useState({ project: '', phase: '', name: '', code: '' });
  const [catForm, setCatForm] = useState({ name: '', premium_percent: '0.00', description: '' });

  const loadData = useCallback(async () => {
    if (!activeSocietyId) return;
    try {
      const [p, b, c, ph] = await Promise.all([
        inventoryApi.listProjects(),
        inventoryApi.listBlocks(),
        inventoryApi.listCategories(),
        societiesApi.listPhases(),
      ]);
      setProjects(unwrapList(p));
      setBlocks(unwrapList(b));
      setCategories(unwrapList(c));
      setPhases(unwrapList(ph));
    } catch (e) {
      setErr(formatError(e));
    }
  }, [activeSocietyId]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await inventoryApi.createProject(projForm);
      setProjForm({ name: '', code: '', location: '', total_area: '', status: 'ACTIVE' });
      await loadData();
      setMsg('Project created.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleCreateBlock = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await inventoryApi.createBlock({ ...blockForm, phase: blockForm.phase || null });
      setBlockForm({ project: '', phase: '', name: '', code: '' });
      await loadData();
      setMsg('Block created.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await inventoryApi.createCategory(catForm);
      setCatForm({ name: '', premium_percent: '0.00', description: '' });
      await loadData();
      setMsg('Plot category created.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      <div className="zp-grid-2">
        <section className="zp-card">
          <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>New Real-Estate Project</h3>
          <form onSubmit={handleCreateProject} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <input required placeholder="Project Name" className="zp-input" value={projForm.name} onChange={(e) => setProjForm({ ...projForm, name: e.target.value })} />
            <div className="zp-form-grid">
              <input required placeholder="Code (e.g. GV-P1)" className="zp-input" value={projForm.code} onChange={(e) => setProjForm({ ...projForm, code: e.target.value })} />
              <select className="zp-select" value={projForm.status} onChange={(e) => setProjForm({ ...projForm, status: e.target.value })}>
                <option value="ACTIVE">Active</option>
                <option value="PLANNING">Planning</option>
                <option value="ON_HOLD">On Hold</option>
                <option value="COMPLETED">Completed</option>
              </select>
            </div>
            <div className="zp-form-grid">
              <input placeholder="Location" className="zp-input" value={projForm.location} onChange={(e) => setProjForm({ ...projForm, location: e.target.value })} />
              <input placeholder="Total Area (e.g. 500 Kanals)" className="zp-input" value={projForm.total_area} onChange={(e) => setProjForm({ ...projForm, total_area: e.target.value })} />
            </div>
            <button type="submit" className="zp-btn zp-btn-primary">Create Project</button>
          </form>
        </section>

        <section className="zp-card">
          <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>New Block / Sector</h3>
          <form onSubmit={handleCreateBlock} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <select required className="zp-select" value={blockForm.project} onChange={(e) => setBlockForm({ ...blockForm, project: e.target.value })}>
              <option value="">Select Project</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
            </select>
            <select className="zp-select" value={blockForm.phase} onChange={(e) => setBlockForm({ ...blockForm, phase: e.target.value })}>
              <option value="">Phase (Optional)</option>
              {phases.map((ph) => <option key={ph.id} value={ph.id}>{ph.name}</option>)}
            </select>
            <div className="zp-form-grid">
              <input required placeholder="Block Name" className="zp-input" value={blockForm.name} onChange={(e) => setBlockForm({ ...blockForm, name: e.target.value })} />
              <input required placeholder="Code (e.g. BLK-A)" className="zp-input" value={blockForm.code} onChange={(e) => setBlockForm({ ...blockForm, code: e.target.value })} />
            </div>
            <button type="submit" className="zp-btn zp-btn-success">Create Block</button>
          </form>
        </section>
      </div>

      <section className="zp-card">
        <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Projects &amp; Blocks Directory</h3>
        <div className="zp-grid-2">
          <div className="zp-table-wrap">
            <table className="zp-table" style={{ minWidth: 360 }}>
              <thead><tr><th>Code</th><th>Project</th><th>Status</th><th>Plots</th></tr></thead>
              <tbody>
                {projects.map((p) => (
                  <tr key={p.id}>
                    <td className="zp-mono">{p.code}</td>
                    <td>{p.name}</td>
                    <td><StatusBadge status={p.status} /></td>
                    <td>{p.plots_count}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="zp-table-wrap">
            <table className="zp-table" style={{ minWidth: 360 }}>
              <thead><tr><th>Code</th><th>Block</th><th>Project</th><th>Phase</th></tr></thead>
              <tbody>
                {blocks.map((b) => (
                  <tr key={b.id}>
                    <td className="zp-mono">{b.code}</td>
                    <td>{b.name}</td>
                    <td>{b.project_name}</td>
                    <td>{b.phase_name || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">Plot Categories</h3>
        </div>
        <form onSubmit={handleCreateCategory} className="zp-form-grid" style={{ marginBottom: '1rem' }}>
          <input required placeholder="Category Name (e.g. Corner / Commercial)" className="zp-input" value={catForm.name} onChange={(e) => setCatForm({ ...catForm, name: e.target.value })} />
          <div style={{ display: 'flex', gap: '0.6rem' }}>
            <input type="number" step="0.01" placeholder="Premium %" className="zp-input" value={catForm.premium_percent} onChange={(e) => setCatForm({ ...catForm, premium_percent: e.target.value })} />
            <button type="submit" className="zp-btn zp-btn-primary">Add</button>
          </div>
        </form>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          {categories.map((c) => (
            <span key={c.id} className="zp-badge zp-badge--info">{c.name} (+{c.premium_percent}%)</span>
          ))}
        </div>
      </section>
    </div>
  );
}
