export const asOf = '2026-12-17T12:00:00.000Z';
export const job = (id, overrides = {}) => ({
  id, open: true, funded: true, aiAllowed: true, inRegion: true,
  rewardCents: 5000, feeCents: 0, close: null, ...overrides
});
export const page = (items = [], overrides = {}) => ({
  ok: true, scope: 'demo/jobs?region=MX', snapshot: 'R1', observedAt: asOf,
  request: null, next: null, total: items.length, items, ...overrides
});
export const mixed = [
  page([job('A')], {next: '04', total: 2}),
  page([job('C')], {request: '04', total: 2, snapshot: 'R2'})
];
export const sparse = [
  page([], {next: '04', total: 1}),
  page([job('B')], {request: '04'})
];
export const walkthrough = [
  {pages: mixed, card: 'snapshot-drift', query: '"snapshot drift"'},
  {pages: sparse.slice(0, 1), card: 'cursor-chain', query: '"pagination continuity"'}
];

