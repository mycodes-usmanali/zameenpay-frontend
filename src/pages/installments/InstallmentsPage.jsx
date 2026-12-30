import { useCallback, useEffect, useState } from 'react';
import { buyersApi, installmentsApi, inventoryApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, formatPKR, unwrapList } from '../../utils/formatters';

export default function InstallmentsPage() {
  const { activeSocietyId, activeRole } = useAuth();
  const [plans, setPlans] = useState([]);
  const [assignments, setAssignments] = useState([]);
  const [schedule, setSchedule] = useState([]);
  const [plots, setPlots] = useState([]);
  const [buyers, setBuyers] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState('');
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [adjustForm, setAdjustForm] = useState({ new_amount_due: '', new_surcharge: '', new_due_date: '', reason: '' });
  const [err, setErr] = useState('');
  const [msg, setMsg] = useState('');

  const [planForm, setPlanForm] = useState({
    name: '',
    frequency: 'MONTHLY',
    duration_months: 24,
    down_payment_percent: '20.00',
    installment_count: 24,
    grace_period_days: 5,
    late_surcharge_percent: '2.00',
  });

  const [assignForm, setAssignForm] = useState({
    plot: '',
    buyer: '',
    installment_plan: '',
    booking_date: new Date().toISOString().slice(0, 10),
    total_price: '',
    discount_amount: '0.00',
    down_payment_amount: '',
    frequency: 'MONTHLY',
    installment_count: 12,
  });

  const loadData = useCallback(async () => {
    if (!activeSocietyId) return;
    try {
      const [pl, asg, sch, avPlots, byr] = await Promise.all([
        installmentsApi.listPlans(),
        installmentsApi.listAssignments(),
        installmentsApi.listSchedule(selectedAssignment ? { assignment: selectedAssignment } : {}),
        inventoryApi.listPlots({ status: 'AVAILABLE' }),
        buyersApi.list(),
      ]);
      setPlans(unwrapList(pl));
      setAssignments(unwrapList(asg));
      setSchedule(unwrapList(sch));
      setPlots(unwrapList(avPlots));
      setBuyers(unwrapList(byr));
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId, selectedAssignment]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleCreatePlan = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await installmentsApi.createPlan(planForm);
      setPlanForm({ ...planForm, name: '' });
      await loadData();
      setMsg('Installment plan created.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleAssignPlot = async (e) => {
    e.preventDefault();
    setErr(''); setMsg('');
    try {
      await installmentsApi.createAssignment({
        ...assignForm,
        plot: Number(assignForm.plot),
        buyer: Number(assignForm.buyer),
        installment_plan: assignForm.installment_plan ? Number(assignForm.installment_plan) : null,
      });
      setAssignForm({ ...assignForm, plot: '', buyer: '', total_price: '', down_payment_amount: '' });
      await loadData();
      setMsg('Plot assigned and installment schedule generated.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleAdjust = async (e) => {
    e.preventDefault();
    if (!adjustTarget) return;
    setErr(''); setMsg('');
    try {
      await installmentsApi.adjustInstallment(adjustTarget.id, {
        new_amount_due: adjustForm.new_amount_due || undefined,
        new_surcharge: adjustForm.new_surcharge || undefined,
        new_due_date: adjustForm.new_due_date || undefined,
        reason: adjustForm.reason,
      });
      setAdjustTarget(null);
      await loadData();
      setMsg('Installment adjusted with audit entry.');
    } catch (e2) { setErr(formatError(e2)); }
  };

  const handleRefreshSurcharges = async (applyFees) => {
    setErr(''); setMsg('');
    try {
      const res = await installmentsApi.refreshSurcharges(applyFees);
      await loadData();
      setMsg(`Updated ${res.statuses_updated} statuses; applied surcharges to ${res.surcharges_applied} installments.`);
    } catch (e2) { setErr(formatError(e2)); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      {activeRole === 'ADMIN_OWNER' ? (
        <div className="zp-grid-2">
          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Assign Plot &amp; Generate Schedule</h3>
            <form onSubmit={handleAssignPlot} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <select
                required
                className="zp-select"
                value={assignForm.plot}
                onChange={(e) => {
                  const chosen = plots.find((p) => String(p.id) === e.target.value);
                  setAssignForm({
                    ...assignForm,
                    plot: e.target.value,
                    total_price: chosen ? chosen.base_price : assignForm.total_price,
                    down_payment_amount: chosen ? (Number(chosen.base_price) * 0.2).toFixed(2) : assignForm.down_payment_amount,
                  });
                }}
              >
                <option value="">Select Available Plot</option>
                {plots.map((p) => (
                  <option key={p.id} value={p.id}>Plot {p.plot_number} ({p.block_name}) — {formatPKR(p.base_price)}</option>
                ))}
              </select>
              <select required className="zp-select" value={assignForm.buyer} onChange={(e) => setAssignForm({ ...assignForm, buyer: e.target.value })}>
                <option value="">Select Buyer</option>
                {buyers.map((b) => <option key={b.id} value={b.id}>{b.full_name} ({b.masked_cnic})</option>)}
              </select>
              <div className="zp-form-grid">
                <input required type="date" className="zp-input" value={assignForm.booking_date} onChange={(e) => setAssignForm({ ...assignForm, booking_date: e.target.value })} />
                <select className="zp-select" value={assignForm.installment_plan} onChange={(e) => setAssignForm({ ...assignForm, installment_plan: e.target.value })}>
                  <option value="">Custom Count / Plan</option>
                  {plans.map((pl) => <option key={pl.id} value={pl.id}>{pl.name}</option>)}
                </select>
                <input required type="number" step="0.01" placeholder="Total Price (PKR)" className="zp-input" value={assignForm.total_price} onChange={(e) => setAssignForm({ ...assignForm, total_price: e.target.value })} />
                <input required type="number" step="0.01" placeholder="Down Payment (PKR)" className="zp-input" value={assignForm.down_payment_amount} onChange={(e) => setAssignForm({ ...assignForm, down_payment_amount: e.target.value })} />
                <select className="zp-select" value={assignForm.frequency} onChange={(e) => setAssignForm({ ...assignForm, frequency: e.target.value })}>
                  <option value="MONTHLY">Monthly</option>
                  <option value="QUARTERLY">Quarterly</option>
                </select>
                <input type="number" min={1} max={240} placeholder="Installment Count" className="zp-input" value={assignForm.installment_count} onChange={(e) => setAssignForm({ ...assignForm, installment_count: Number(e.target.value) })} />
              </div>
              <button type="submit" className="zp-btn zp-btn-success">Allocate Plot &amp; Create Schedule</button>
            </form>
          </section>

          <section className="zp-card">
            <h3 className="zp-card-title" style={{ marginBottom: '1rem' }}>Create Installment Plan Template</h3>
            <form onSubmit={handleCreatePlan} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
              <input required placeholder="Plan Name (e.g. 3-Year Monthly)" className="zp-input" value={planForm.name} onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })} />
              <div className="zp-form-grid">
                <select className="zp-select" value={planForm.frequency} onChange={(e) => setPlanForm({ ...planForm, frequency: e.target.value })}>
                  <option value="MONTHLY">Monthly</option>
                  <option value="QUARTERLY">Quarterly</option>
                </select>
                <input required type="number" min={1} placeholder="Installments" className="zp-input" value={planForm.installment_count} onChange={(e) => setPlanForm({ ...planForm, installment_count: Number(e.target.value) })} />
                <input required type="number" step="0.01" placeholder="Down Payment %" className="zp-input" value={planForm.down_payment_percent} onChange={(e) => setPlanForm({ ...planForm, down_payment_percent: e.target.value })} />
                <input required type="number" step="0.01" placeholder="Late Surcharge %" className="zp-input" value={planForm.late_surcharge_percent} onChange={(e) => setPlanForm({ ...planForm, late_surcharge_percent: e.target.value })} />
              </div>
              <button type="submit" className="zp-btn zp-btn-primary">Save Plan Template</button>
            </form>
          </section>
        </div>
      ) : null}

      {adjustTarget ? (
        <section className="zp-card">
          <div className="zp-card-header">
            <h3 className="zp-card-title">Adjust Installment — {adjustTarget.title}</h3>
            <button type="button" className="zp-btn zp-btn-outline" onClick={() => setAdjustTarget(null)}>Cancel</button>
          </div>
          <form onSubmit={handleAdjust} style={{ display: 'flex', flexDirection: 'column', gap: '0.8rem' }}>
            <div className="zp-form-grid">
              <input type="number" step="0.01" placeholder="New Amount Due" className="zp-input" value={adjustForm.new_amount_due} onChange={(e) => setAdjustForm({ ...adjustForm, new_amount_due: e.target.value })} />
              <input type="number" step="0.01" placeholder="New Surcharge" className="zp-input" value={adjustForm.new_surcharge} onChange={(e) => setAdjustForm({ ...adjustForm, new_surcharge: e.target.value })} />
              <input type="date" className="zp-input" value={adjustForm.new_due_date} onChange={(e) => setAdjustForm({ ...adjustForm, new_due_date: e.target.value })} />
              <input required placeholder="Mandatory Audit Reason" className="zp-input" value={adjustForm.reason} onChange={(e) => setAdjustForm({ ...adjustForm, reason: e.target.value })} />
            </div>
            <div><button type="submit" className="zp-btn zp-btn-primary">Save Adjustment</button></div>
          </form>
        </section>
      ) : null}

      <section className="zp-card">
        <div className="zp-card-header">
          <h3 className="zp-card-title">Installment Schedule</h3>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <select className="zp-select" style={{ width: 240 }} value={selectedAssignment} onChange={(e) => setSelectedAssignment(e.target.value)}>
              <option value="">All Plot Assignments</option>
              {assignments.map((a) => <option key={a.id} value={a.id}>{a.booking_number} — Plot {a.plot_number}</option>)}
            </select>
            <button type="button" className="zp-btn zp-btn-outline" onClick={() => handleRefreshSurcharges(false)}>Refresh Statuses</button>
            {activeRole === 'ADMIN_OWNER' ? (
              <button type="button" className="zp-btn zp-btn-primary" onClick={() => handleRefreshSurcharges(true)}>Apply Late Surcharges</button>
            ) : null}
          </div>
        </div>

        <div className="zp-table-wrap">
          <table className="zp-table">
            <thead>
              <tr><th>Booking</th><th>Plot</th><th>Buyer</th><th>Installment</th><th>Due Date</th><th>Payable</th><th>Paid</th><th>Remaining</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {schedule.map((i) => (
                <tr key={i.id}>
                  <td className="zp-mono">{i.booking_number}</td>
                  <td>{i.plot_number}</td>
                  <td>{i.buyer_name}</td>
                  <td>{i.title}</td>
                  <td>{i.due_date}</td>
                  <td className="zp-financial">{formatPKR(i.total_payable)}</td>
                  <td className="zp-financial" style={{ color: 'var(--zp-green)' }}>{formatPKR(i.amount_paid)}</td>
                  <td className="zp-financial" style={{ fontWeight: 700 }}>{formatPKR(i.remaining_balance)}</td>
                  <td><StatusBadge status={i.status} label={i.status_label} /></td>
                  <td>
                    {activeRole === 'ADMIN_OWNER' && i.status !== 'PAID' ? (
                      <button
                        type="button"
                        className="zp-btn zp-btn-outline"
                        onClick={() => {
                          setAdjustTarget(i);
                          setAdjustForm({
                            new_amount_due: i.amount_due,
                            new_surcharge: i.surcharge_amount,
                            new_due_date: i.due_date,
                            reason: '',
                          });
                        }}
                      >
                        Adjust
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
