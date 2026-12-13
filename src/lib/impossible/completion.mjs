// Each visible goal carries equal weight. Only recorded progress earns credit.
export function contribution({status, meter, ladder}) {
  if (status === 'Completed') return 1;
  if (meter) return Math.min(1, meter.value / meter.max);
  if (!ladder.length) return 0;
  return ladder.filter(s => s.state === 'Reached').length / ladder.length;
}

export function progressPercent(values) {
  return values.length ? Math.round(values.reduce((sum,n) => sum + n, 0) * 100 / values.length) : 0;
}
