// Dated reference for offline calculation. Source: Frankfurter v2, INR base.
export const baseline = {
  INR: 1,
  AED: 0.039576,
  EUR: 0.010078,
  GBP: 0.0084267,
  IDR: 198.57,
  JPY: 1.7455,
  SGD: 0.014004,
  USD: 0.010776,
};
export type Unit = keyof typeof baseline;
export const snapshot = { values: baseline, asOf: '2026-12-27', fallback: true };
export const endpoint =
  'https://api.frankfurter.dev/v2/rates?base=INR&quotes=USD,GBP,AED,JPY,EUR,IDR,SGD';
export function rateTable(rows: unknown, today: string) {
  if (!Array.isArray(rows)) return snapshot;
  const values = { ...baseline };
  let asOf = today;
  for (const quote of Object.keys(values) as Unit[]) {
    if (quote === 'INR') continue;
    const row = rows.find((r) => r?.base === 'INR' && r.quote === quote);
    if (
      !row ||
      !Number.isFinite(row.rate) ||
      row.rate <= 0 ||
      !/^\d{4}-\d{2}-\d{2}$/.test(row.date) ||
      row.date > today ||
      row.date < snapshot.asOf
    )
      return snapshot;
    values[quote] = row.rate;
    if (row.date < asOf) asOf = row.date;
  }
  return { values, asOf, fallback: false };
}
