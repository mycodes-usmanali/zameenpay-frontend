import { useCallback, useEffect, useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { notificationsApi } from '../../api/domainApi';
import StatusBadge from '../../components/ui/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import { formatError, unwrapList } from '../../utils/formatters';

export default function NotificationsPage() {
  const { activeSocietyId, activeRole } = useAuth();
  const [items, setItems] = useState([]);
  const [prefs, setPrefs] = useState(null);
  const [msg, setMsg] = useState('');
  const [err, setErr] = useState('');

  const loadData = useCallback(async () => {
    try {
      const [list, pref] = await Promise.all([
        notificationsApi.list(),
        notificationsApi.getPreferences(),
      ]);
      setItems(unwrapList(list));
      setPrefs(pref);
    } catch (e) { setErr(formatError(e)); }
  }, [activeSocietyId]);

  useEffect(() => { loadData(); }, [loadData]);

  const handleDispatch = async () => {
    setErr(''); setMsg('');
    try {
      const res = await notificationsApi.dispatchReminders();
      setMsg(`Dispatched ${res.reminders_created} payment reminder notifications.`);
      await loadData();
    } catch (e) { setErr(formatError(e)); }
  };

  const togglePref = async (key) => {
    if (!prefs) return;
    try {
      const updated = await notificationsApi.updatePreferences({ [key]: !prefs[key] });
      setPrefs(updated);
    } catch (e) { setErr(formatError(e)); }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {err ? <div className="zp-alert zp-alert--error">{err}</div> : null}
      {msg ? <div className="zp-alert zp-alert--success">{msg}</div> : null}

      <section className="zp-card">
        <div className="zp-card-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Bell size={19} color="#2368D4" />
            <h3 className="zp-card-title">Notifications</h3>
          </div>
          <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap' }}>
            <button type="button" className="zp-btn zp-btn-outline" onClick={() => notificationsApi.markAllRead().then(loadData)}>
              <CheckCheck size={16} /> Mark All Read
            </button>
            {activeRole === 'ADMIN_OWNER' ? (
              <button type="button" className="zp-btn zp-btn-primary" onClick={handleDispatch}>
                Send Due-Soon &amp; Overdue Reminders
              </button>
            ) : null}
          </div>
        </div>

        {items.length ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {items.map((n) => (
              <div
                key={n.id}
                style={{
                  padding: '0.9rem 1rem',
                  borderRadius: '10px',
                  border: '1px solid var(--zp-border)',
                  background: n.is_read ? 'var(--zp-white)' : 'var(--zp-mist)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '1rem',
                  flexWrap: 'wrap',
                }}
              >
                <div>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center', flexWrap: 'wrap' }}>
                    <strong>{n.title}</strong>
                    <StatusBadge status={n.is_read ? 'PAID' : 'DUE_SOON'} label={n.is_read ? 'Read' : 'Unread'} />
                    <span className="zp-badge zp-badge--info">{n.email_status_label}</span>
                  </div>
                  <p style={{ margin: '0.35rem 0 0', color: 'var(--zp-slate)', fontSize: '0.88rem' }}>{n.message}</p>
                </div>
                {!n.is_read ? (
                  <button type="button" className="zp-btn zp-btn-outline" onClick={() => notificationsApi.markRead(n.id).then(loadData)}>
                    Mark Read
                  </button>
                ) : null}
              </div>
            ))}
          </div>
        ) : (
          <p style={{ margin: 0, color: 'var(--zp-slate)' }}>No notifications yet.</p>
        )}
      </section>

      {prefs ? (
        <section className="zp-card">
          <h3 className="zp-card-title" style={{ marginBottom: '0.85rem' }}>Notification Preferences</h3>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
            {[
              ['in_app_enabled', 'In-App Alerts'],
              ['email_upcoming_installments', 'Email Upcoming Due'],
              ['email_overdue_alerts', 'Email Overdue Alerts'],
              ['email_payment_updates', 'Email Payment Updates'],
            ].map(([key, label]) => (
              <button
                key={key}
                type="button"
                className={`zp-btn ${prefs[key] ? 'zp-btn-success' : 'zp-btn-outline'}`}
                onClick={() => togglePref(key)}
              >
                {label}: {prefs[key] ? 'ON' : 'OFF'}
              </button>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
