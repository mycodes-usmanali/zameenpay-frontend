const VARIANT_MAP = {
  AVAILABLE: 'success',
  PAID: 'success',
  APPROVED: 'success',
  CONFIRMED: 'success',
  ACTIVE: 'success',
  COMPLETED: 'info',
  SOLD: 'info',
  BOOKED: 'info',
  PENDING: 'info',
  PARTIAL: 'warning',
  DUE_SOON: 'warning',
  OVERDUE: 'danger',
  REJECTED: 'danger',
  CANCELLED: 'danger',
  WAIVED: 'info',
};

export default function StatusBadge({ status, label }) {
  const variant = VARIANT_MAP[status] || 'info';
  return <span className={`zp-badge zp-badge--${variant}`}>{label || status}</span>;
}
