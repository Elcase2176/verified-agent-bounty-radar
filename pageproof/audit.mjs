const present = value => typeof value === 'string' && value.trim().length > 0;
const count = n => Number.isSafeInteger(n) && n >= 0;
const flags = ['open', 'funded', 'aiAllowed', 'inRegion'];

function utc(value) {
  if (typeof value !== 'string') return NaN;
  const ms = Date.parse(value);
  return Number.isFinite(ms) && new Date(ms).toISOString() === value ? ms : NaN;
}

// Every result is scoped to the supplied query. The adapter owns the snapshot guarantee.
export function audit(pages, asOf) {
  const now = utc(asOf);
  const rows = new Map(), cursors = new Set();
  const fail = (card, reason) => ({
    status: 'UNKNOWN', card, reason, observed: rows.size, ids: []
  });
  if (!Number.isFinite(now)) return fail('freshness-window', 'invalid evaluation time');
  if (!Array.isArray(pages) || !pages.length) return fail('cursor-chain', 'no response');
  let expected = null;
  const first = pages[0];
  for (const [i, page] of pages.entries()) {
    if (page?.ok !== true || (i && expected === null) || page.request !== expected)
      return fail('cursor-chain', 'failed, unexpected or trailing page');
    if (page.next !== null && (!present(page.next) || cursors.has(page.next)))
      return fail('cursor-chain', 'invalid or repeated continuation');
    if (!present(page.scope) || !present(page.snapshot) ||
        page.scope !== first.scope || page.snapshot !== first.snapshot)
      return fail('snapshot-drift', 'scope or revision missing or changed');
    const age = now - utc(page.observedAt);
    if (!(age >= 0 && age <= 900000))
      return fail('freshness-window', 'stale, future or invalid observation');
    if (!count(page.total) || page.total !== first.total || !Array.isArray(page.items))
      return fail('inventory-count', 'invalid or changing inventory');
    for (const item of page.items) {
      if (!present(item?.id) || rows.has(item.id))
        return fail('inventory-count', 'missing or duplicate ID');
      rows.set(item.id, item);
    }
    expected = page.next;
    cursors.add(expected);
  }
  if (expected !== null) return fail('cursor-chain', 'continuation outstanding');
  if (rows.size !== first.total) return fail('inventory-count', 'total mismatch');

  const ids = [];
  for (const item of rows.values()) {
    const close = item.close === null ? Infinity : utc(item.close);
    if (Number.isNaN(close) || !count(item.feeCents) || !count(item.rewardCents) ||
        !flags.every(key => typeof item[key] === 'boolean'))
      return fail('eligibility-gate', 'missing or malformed terms');
    if (flags.every(key => item[key]) && item.rewardCents > 0 &&
        item.feeCents === 0 && close > now) ids.push(item.id);
  }
  const status = ids.length ? 'LEADS' : rows.size ? 'NO_MATCH' : 'EMPTY';
  return {status, card: 'zero-proof', reason: 'complete scan', observed: rows.size, ids: ids.sort()};
}

