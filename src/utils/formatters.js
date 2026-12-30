export function formatPKR(value) {
  const num = Number(value || 0);
  if (Number.isNaN(num)) return 'PKR 0.00';
  return `PKR ${num.toLocaleString('en-PK', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

export function formatError(err, fallback = 'Something went wrong. Please try again.') {
  const data = err?.response?.data;
  if (!data) return err?.message || fallback;
  if (typeof data.detail === 'string') return data.detail;
  if (typeof data === 'string') return data;
  const firstKey = Object.keys(data)[0];
  if (!firstKey) return fallback;
  const val = data[firstKey];
  if (Array.isArray(val)) return `${firstKey}: ${val[0]}`;
  if (typeof val === 'string') return `${firstKey}: ${val}`;
  return fallback;
}

export function parseFieldErrors(err) {
  const data = err?.response?.data;
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return { _form: formatError(err) };
  }
  const fields = {};
  for (const [key, val] of Object.entries(data)) {
    if (key === 'detail' || key === 'non_field_errors') {
      fields._form = Array.isArray(val) ? val.join(' ') : String(val);
    } else if (Array.isArray(val)) {
      fields[key] = val.join(' ');
    } else if (typeof val === 'string') {
      fields[key] = val;
    }
  }
  if (!fields._form && Object.keys(fields).length === 0) {
    fields._form = formatError(err);
  }
  return fields;
}

export function downloadBlobFile(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function unwrapList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  return [];
}
