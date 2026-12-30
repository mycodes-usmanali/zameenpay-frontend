import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArcElement,
  BarElement,
  CategoryScale,
  Chart as ChartJS,
  Legend,
  LinearScale,
  Tooltip,
} from 'chart.js';
import { Bar, Doughnut } from 'react-chartjs-2';
import {
  AlertTriangle,
  Building2,
  CheckCircle2,
  Clock,
  CreditCard,
  LayoutGrid,
  TrendingUp,
  Users,
} from 'lucide-react';
import { reportsApi } from '../../api/domainApi';
import StatCard from '../../components/ui/StatCard';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, formatPKR } from '../../utils/formatters';

ChartJS.register(CategoryScale, LinearScale, BarElement, ArcElement, Tooltip, Legend);

export default function DashboardPage() {
  const { activeSocietyId, activeRole, activeMembership } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!activeSocietyId) return;
    setLoading(true);
    setError('');
    reportsApi
      .getDashboard()
      .then(setData)
      .catch((err) => setError(formatError(err)))
      .finally(() => setLoading(false));
  }, [activeSocietyId]);

  if (loading) return <div className="zp-card">Loading live financial metrics...</div>;
  if (error) return <div className="zp-alert zp-alert--error">{error}</div>;
  if (!data) return null;

  if (activeRole === 'PLOT_BUYER') {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        <div className="zp-card" style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: '1rem' }}>
          <div>
            <h3 className="zp-card-title">{activeMembership?.society_name} — Buyer Portal</h3>
            <p style={{ margin: '0.25rem 0 0', fontSize: '0.88rem', color: 'var(--zp-slate)' }}>
              View your assigned plots, track installments, upload deposit slips, and download receipts.
            </p>
          </div>
          <Link to="/pay-upload" className="zp-btn zp-btn-success">
            <CreditCard size={17} />
            Upload Payment Proof
          </Link>
        </div>

        <div className="zp-grid-kpi">
          <StatCard title="Assigned Plots" value={data.assigned_plots} icon={Building2} accent="blue" />
          <StatCard title="Total Paid" value={formatPKR(data.total_received)} icon={CheckCircle2} accent="green" />
          <StatCard title="Due Soon" value={formatPKR(data.due_soon_amount)} subtitle={`${data.due_soon_count} installment(s)`} icon={Clock} accent="amber" />
          <StatCard title="Overdue" value={formatPKR(data.overdue_amount)} subtitle={`${data.overdue_count} installment(s)`} icon={AlertTriangle} accent="red" />
        </div>

        <div className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Recent Payment Submissions</h3>
            <Link to="/my-plots" className="zp-btn zp-btn-outline">View Installment Schedule</Link>
          </div>
          {data.recent_submissions?.length ? (
            <div className="zp-table-wrap">
              <table className="zp-table">
                <thead>
                  <tr>
                    <th>Plot</th>
                    <th>Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recent_submissions.map((s) => (
                    <tr key={s.id}>
                      <td>Plot {s.plot_number}</td>
                      <td>{s.payment_date}</td>
                      <td className="zp-financial">{formatPKR(s.amount)}</td>
                      <td><StatusBadge status={s.status} label={s.status_label} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ margin: 0, color: 'var(--zp-slate)' }}>No payment proof submissions yet.</p>
          )}
        </div>
      </div>
    );
  }

  const trend = data.monthly_collection_trend || [];
  const breakdown = data.installment_status_breakdown || {};

  const barChartData = {
    labels: trend.map((t) => t.month),
    datasets: [
      {
        label: 'Collected (PKR)',
        data: trend.map((t) => t.collected),
        backgroundColor: '#2368D4',
        borderRadius: 6,
      },
    ],
  };

  const doughnutData = {
    labels: ['Paid', 'Due Soon', 'Overdue', 'Pending / Partial'],
    datasets: [
      {
        data: [breakdown.paid || 0, breakdown.due_soon || 0, breakdown.overdue || 0, breakdown.pending || 0],
        backgroundColor: ['#0A8537', '#F5A623', '#C0392B', '#2368D4'],
      },
    ],
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      <div className="zp-grid-kpi">
        <StatCard
          title="Total Plots"
          value={data.plots?.total || 0}
          subtitle={`Avail: ${data.plots?.available || 0} • Booked: ${data.plots?.booked || 0} • Sold: ${data.plots?.sold || 0}`}
          icon={LayoutGrid}
        />
        <StatCard
          title="Total Buyers"
          value={data.total_buyers || 0}
          subtitle="Registered profiles in active society"
          icon={Users}
          accent="blue"
        />
        <StatCard
          title="Total Received"
          value={formatPKR(data.total_received)}
          subtitle={`Expected: ${formatPKR(data.total_expected)}`}
          icon={TrendingUp}
          accent="green"
        />
        <StatCard
          title="Pending Verifications"
          value={data.pending_verifications_count || 0}
          subtitle={`Overdue: ${formatPKR(data.overdue_payments_amount)}`}
          icon={AlertTriangle}
          accent="amber"
        />
      </div>

      <div className="zp-grid-kpi" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))' }}>
        <StatCard title="Available Plots" value={data.plots?.available || 0} icon={Building2} accent="green" />
        <StatCard title="Booked Plots" value={data.plots?.booked || 0} icon={Clock} accent="blue" />
        <StatCard title="Sold Plots" value={data.plots?.sold || 0} icon={CheckCircle2} accent="green" />
        <StatCard title="Pending Receivables" value={formatPKR(data.pending_payments_amount)} icon={CreditCard} accent="amber" />
      </div>

      <div className="zp-grid-2">
        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Monthly Collection Trend</h3>
          </div>
          <div style={{ height: 280 }}>
            <Bar
              data={barChartData}
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } }}
            />
          </div>
        </section>

        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Installment Status Breakdown</h3>
          </div>
          <div style={{ height: 280 }}>
            <Doughnut data={doughnutData} options={{ responsive: true, maintainAspectRatio: false }} />
          </div>
        </section>
      </div>

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">Recent Confirmed Transactions</h3>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <Link to="/verification" className="zp-btn zp-btn-outline">Review Pending Slips</Link>
            <Link to="/reports" className="zp-btn zp-btn-primary">Financial Reports</Link>
          </div>
        </div>
        {data.recent_transactions?.length ? (
          <div className="zp-table-wrap">
            <table className="zp-table">
              <thead>
                <tr>
                  <th>Reference</th>
                  <th>Date</th>
                  <th>Plot</th>
                  <th>Buyer</th>
                  <th>Method</th>
                  <th>Amount</th>
                </tr>
              </thead>
              <tbody>
                {data.recent_transactions.map((tx) => (
                  <tr key={tx.id}>
                    <td className="zp-mono">{tx.reference_number}</td>
                    <td>{tx.payment_date}</td>
                    <td>Plot {tx.plot_number}</td>
                    <td>{tx.buyer_name}</td>
                    <td>{tx.payment_method}</td>
                    <td className="zp-financial" style={{ fontWeight: 700, color: 'var(--zp-green)' }}>
                      {formatPKR(tx.amount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--zp-slate)' }}>No confirmed payments recorded yet.</p>
        )}
      </section>

      {activeRole === 'ADMIN_OWNER' ? (
        <section className="zp-card">
          <div className="zp-card-header">
            <div>
              <h3 className="zp-card-title">Society SaaS Subscription &amp; Safepay Orders</h3>
              <p style={{ margin: '0.2rem 0 0', fontSize: '0.84rem', color: 'var(--zp-slate)' }}>
                Current Plan: <strong>{data.subscription_plan || 'Not Selected'}</strong> ({data.subscription_status || 'TRIAL'})
              </p>
            </div>
            <Link to="/pricing" className="zp-btn zp-btn-outline">Upgrade / Subscribe Plan</Link>
          </div>
          {data.subscription_orders?.length ? (
            <div className="zp-table-wrap">
              <table className="zp-table">
                <thead>
                  <tr>
                    <th>Order #</th>
                    <th>Plan</th>
                    <th>Amount</th>
                    <th>Gateway</th>
                    <th>Status</th>
                    <th>Created</th>
                  </tr>
                </thead>
                <tbody>
                  {data.subscription_orders.map((ord) => (
                    <tr key={ord.id}>
                      <td className="zp-mono">{ord.order_number}</td>
                      <td>{ord.plan_name}</td>
                      <td className="zp-financial" style={{ fontWeight: 700 }}>{formatPKR(ord.amount_pkr)}</td>
                      <td>
                        {ord.gateway} {ord.is_test_mode ? <span className="zp-badge zp-badge--warning">TEST MODE</span> : null}
                      </td>
                      <td><StatusBadge status={ord.status === 'PAID' ? 'PAID' : 'DUE_SOON'} label={ord.status_label} /></td>
                      <td>{new Date(ord.created_at).toLocaleDateString()}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ margin: 0, color: 'var(--zp-slate)' }}>No SaaS subscription orders recorded for this society yet.</p>
          )}
        </section>
      ) : null}
    </div>
  );
}
