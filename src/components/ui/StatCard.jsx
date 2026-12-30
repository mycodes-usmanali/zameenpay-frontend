export default function StatCard({ title, value, subtitle, icon: Icon, accent = 'navy' }) {
  const accentColor =
    accent === 'green'
      ? 'var(--zp-green)'
      : accent === 'amber'
        ? 'var(--zp-amber)'
        : accent === 'red'
          ? 'var(--zp-red)'
          : 'var(--zp-royal-blue)';

  return (
    <div className="zp-card" style={{ display: 'flex', justifyContent: 'space-between', gap: '1rem' }}>
      <div>
        <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--zp-slate)' }}>{title}</div>
        <div
          className="zp-financial"
          style={{
            fontSize: '1.35rem',
            fontWeight: 700,
            color: 'var(--zp-navy)',
            marginTop: '0.35rem',
          }}
        >
          {value}
        </div>
        {subtitle ? (
          <div style={{ fontSize: '0.78rem', color: 'var(--zp-text-muted)', marginTop: '0.25rem' }}>
            {subtitle}
          </div>
        ) : null}
      </div>
      {Icon ? (
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: '10px',
            background: 'var(--zp-mist)',
            display: 'grid',
            placeItems: 'center',
            color: accentColor,
            flexShrink: 0,
          }}
        >
          <Icon size={22} />
        </div>
      ) : null}
    </div>
  );
}
