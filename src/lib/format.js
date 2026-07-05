// Adaptive USD formatting: more decimals for sub-dollar assets.
export function usd(v) {
  if (v == null || Number.isNaN(v)) return '—';
  let digits;
  if (v >= 1000) digits = 2;
  else if (v >= 1) digits = 2;
  else if (v >= 0.01) digits = 4;
  else digits = 6;
  return v.toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
}

// Signed percentage, e.g. +1.25% / -0.90%.
export function pct(v) {
  if (v == null || Number.isNaN(v)) return '—';
  const sign = v > 0 ? '+' : '';
  return `${sign}${v.toFixed(2)}%`;
}

// "3:42:10 PM" style clock for the last-updated stamp.
export function clock(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('en-US');
}
