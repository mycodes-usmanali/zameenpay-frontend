import { useState } from 'react';

/**
 * Renders the official user-supplied ZameenPay logo asset (/logo/zameenpay-logo.png).
 * On dark Navy surfaces (`light`), wraps the Navy + Green transparent logo in a crisp
 * white container for maximum legibility and brand fidelity.
 */
export default function BrandLogo({
  logoUrl = '/logo/zameenpay-logo.png',
  light = false,
  height = 46,
}) {
  const [imgFailed, setImgFailed] = useState(false);

  if (logoUrl && !imgFailed) {
    const img = (
      <img
        src={logoUrl}
        alt="ZameenPay — Every Plot. Every Installment. On Time."
        onError={() => setImgFailed(true)}
        style={{
          height,
          width: 'auto',
          maxWidth: '100%',
          display: 'block',
          objectFit: 'contain',
        }}
      />
    );

    if (light) {
      return (
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            background: 'var(--zp-white)',
            padding: '0.45rem 0.85rem',
            borderRadius: '10px',
            boxShadow: '0 2px 10px rgba(0, 0, 0, 0.18)',
          }}
        >
          {img}
        </div>
      );
    }

    return (
      <div style={{ display: 'inline-flex', alignItems: 'center' }}>
        {img}
      </div>
    );
  }

  return (
    <span
      style={{
        fontFamily: 'var(--zp-font-heading)',
        fontWeight: 700,
        fontSize: '1.25rem',
        letterSpacing: '-0.02em',
        color: light ? 'var(--zp-white)' : 'var(--zp-navy)',
      }}
    >
      Zameen<span style={{ color: 'var(--zp-green)' }}>Pay</span>
    </span>
  );
}
