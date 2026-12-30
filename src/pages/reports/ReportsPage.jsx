import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { buyersApi, inventoryApi, reportsApi } from '../../api/domainApi';
import { useAuth } from '../../context/AuthContext';
import { downloadBlobFile, formatError, unwrapList } from '../../utils/formatters';

const REPORT_TYPES = [
  ['society_summary', 'Society Financial Summary'],
  ['monthly_collection', 'Monthly Collection Report'],
  ['daily_payment', 'Daily Payment Report'],
  ['outstanding_installments', 'Outstanding Installment Report'],
  ['overdue_payments', 'Overdue Payment Report'],
  ['payment_verification', 'Payment Verification Report'],
  ['buyer_statement', 'Buyer Statement'],
  ['plot_statement', 'Plot Statement'],
];

export default function ReportsPage() {
  const { activeSocietyId } = useAuth();
  const [reportType, setReportType] = useState('society_summary');
  const [filters, setFilters] = useState({ date_from: '', date_to: '', project: '', plot: '', buyer: '' });
  const [projects, setProjects] = useState([]);
  const [plots, setPlots] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [report, setReport] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (!activeSocietyId) return;
    Promise.all([inventoryApi.listProjects(), inventoryApi.listPlots(), buyersApi.list()])
      .then(([pr, pl, by]) => {
        setProjects(unwrapList(pr));
        setPlots(unwrapList(pl));
        setBuyers(unwrapList(by));
      })
      .catch(() => {});
  }, [activeSocietyId]);

  const fetchReport = useCallback(async () => {
    if (!activeSocietyId) return;
    setErr('');
    try {
      const data = await reportsApi.getFinancialReport({
        type: reportType,
        date_from: filters.date_from || undefined,
        date_to: filters.date_to || undefined,
        project: filters.project || undefined,
        plot: filters.plot || undefined,
        buyer: filters.buyer || undefined,
      });
      setReport(data);
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId, reportType, filters]);

  useEffect(() => { fetchReport(); }, [fetchReport]);

  const handleExport = async (fmt) => {
    try {
      const blob = await reportsApi.downloadReportBlob({
        type: reportType,
        export: fmt,
        date_from: filters.date_from || undefined,
        date_to: filters.date_to || undefined,
        project: filters.project || undefined,
        plot: filters.plot || undefined,
        buyer: filters.buyer || undefined,
      });
      downloadBlobFile(blob, `zameenpay-${reportType}.${fmt}`);
    } catch (e) { setErr(formatError(e)); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">Financial Reports &amp; Analytics</h3>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="zp-btn zp-btn-outline" onClick={() => handleExport('csv')}>
              <Download size={16} /> CSV
            </button>
            <button type="button" className="zp-btn zp-btn-primary" onClick={() => handleExport('pdf')}>
              <Download size={16} /> PDF
            </button>
          </div>
        </div>

        <div className="zp-form-grid">
          <select className="zp-select" value={reportType} onChange={(e) => setReportType(e.target.value)}>
            {REPORT_TYPES.map(([val, label]) => <option key={val} value={val}>{label}</option>)}
          </select>
          <select className="zp-select" value={filters.project} onChange={(e) => setFilters({ ...filters, project: e.target.value })}>
            <option value="">All Projects</option>
            {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select>
          <input type="date" className="zp-input" value={filters.date_from} onChange={(e) => setFilters({ ...filters, date_from: e.target.value })} />
          <input type="date" className="zp-input" value={filters.date_to} onChange={(e) => setFilters({ ...filters, date_to: e.target.value })} />
          <select className="zp-select" value={filters.plot} onChange={(e) => setFilters({ ...filters, plot: e.target.value })}>
            <option value="">All Plots</option>
            {plots.map((p) => <option key={p.id} value={p.id}>Plot {p.plot_number}</option>)}
          </select>
          <select className="zp-select" value={filters.buyer} onChange={(e) => setFilters({ ...filters, buyer: e.target.value })}>
            <option value="">All Buyers</option>
            {buyers.map((b) => <option key={b.id} value={b.id}>{b.full_name}</option>)}
          </select>
        </div>
      </section>

      {report ? (
        <section className="zp-card">
          <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>{report.title}</h3>
          <div className="zp-table-wrap">
            <table className="zp-table">
              <thead>
                <tr>{report.columns.map((c) => <th key={c}>{c}</th>)}</tr>
              </thead>
              <tbody>
                {report.rows.length ? (
                  report.rows.map((r, idx) => (
                    <tr key={idx}>
                      {r.map((cell, cIdx) => <td key={cIdx}>{cell}</td>)}
                    </tr>
                  ))
                ) : (
                  <tr><td colSpan={report.columns.length}>No records match the selected filters.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      ) : null}
    </div>
  );
}
