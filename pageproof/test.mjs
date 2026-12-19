import test from 'node:test';
import assert from 'node:assert/strict';
import { audit } from './audit.mjs';
import { asOf, page, job, mixed, sparse } from './fixtures.mjs';

const scan = pages => audit(pages, asOf);
const one = change => [page([job('X')], change)];
const terms = change => [page([job('X'), job('Y', change)])];
const time = delta => new Date(Date.parse(asOf) + delta).toISOString();

for (const [label, pages, card] of [
  ['no response', [], 'cursor-chain'],
  ['missing next', one({next: undefined}), 'cursor-chain'],
  ['expired continuation', [sparse[0], {...sparse[1], ok: false}], 'cursor-chain'],
  ['missing continuation', sparse.slice(0, 1), 'cursor-chain'],
  ['cursor coercion', [sparse[0], {...sparse[1], request: '4'}], 'cursor-chain'],
  ['trailing page', [page(), page()], 'cursor-chain'],
  ['repeated cursor', [sparse[0], {...sparse[1], next: '04'}], 'cursor-chain'],
  ['started mid-scan', sparse.slice(1), 'cursor-chain'],
  ['count agrees but B disappears', mixed, 'snapshot-drift'],
  ['changed scope', [sparse[0], {...sparse[1], scope: 'other'}], 'snapshot-drift'],
  ['no revision', one({snapshot: null}), 'snapshot-drift'],
  ['wrong count', one({total: 2}), 'inventory-count'],
  ['moving total', [sparse[0], {...sparse[1], total: 3}], 'inventory-count'],
  ['duplicate on new page', [mixed[0], page([job('A')], {request: '04', total: 2})], 'inventory-count'],
  ['duplicate with missing row', [page([job('A'),job('A'),job('B')])], 'inventory-count'],
  ['no ID', one({items: [job('')]}), 'inventory-count'],
  ['stale empty page', [page([], {observedAt: time(-900001)})], 'freshness-window'],
  ['future data', one({observedAt: time(1)}), 'freshness-window'],
  ['invalid date', one({observedAt: '2026-02-30T12:00:00.000Z'}), 'freshness-window'],
  ['unspecified funding', terms({funded: undefined}), 'eligibility-gate'],
  ['string boolean', terms({aiAllowed: 'false'}), 'eligibility-gate'],
  ['missing close', terms({close: undefined}), 'eligibility-gate'],
  ['unparseable date', terms({close: 'tomorrow'}), 'eligibility-gate'],
  ['fractional cents', terms({feeCents: 0.1}), 'eligibility-gate'],
  ['unsafe cents', terms({rewardCents: 2 ** 53}), 'eligibility-gate']
]) {
  test(label, () => {
    const finding = scan(pages);
    assert.equal(finding.status, 'UNKNOWN');
    assert.equal(finding.card, card);
    assert.deepEqual(finding.ids, []);
  });
}
test('an empty first page can hide a lead', () => {
  assert.deepEqual(scan(sparse).ids, ['B']);
});
test('exact TTL remains usable, including empty inventory', () => {
  assert.equal(scan([page([], {observedAt: time(-900000)})]).status, 'EMPTY');
});
test('invalid evaluation time cannot qualify rows', () => {
  assert.equal(audit(sparse, undefined).status, 'UNKNOWN');
});
test('unavailable rows remain in inventory', () => {
  const changes = [{open:false}, {aiAllowed:false}, {funded:false}, {inRegion:false},
    {feeCents:1}, {rewardCents:0}, {close:asOf}, {close:time(-1)}];
  const finding = scan([page(changes.map((c, i) => job(String(i), c)))]);
  assert.equal(finding.status, 'NO_MATCH');
  assert.equal(finding.observed, changes.length);
  assert.deepEqual(finding.ids, []);
});
test('all partitions of five rows across four pages, including empty pages', () => {
  const rows = [job('D'), job('B', {open:false}), job('A', {close:time(1)}),
    job('C', {feeCents:1}), job('E', {inRegion:false})];
  let cases = 0;
  for(let a=0; a<=5; a++) for(let b=a; b<=5; b++) for(let c=b; c<=5; c++) {
    const cuts = [0, a, b, c, 5];
    const tokens = [null, '04', '4', 'opaque+', null];
    const pages = tokens.slice(0, 4).map((request, i) =>
      page(rows.slice(cuts[i], cuts[i+1]), {total:5, request, next:tokens[i+1]}));
    const result = scan(pages);
    assert.equal(result.status, 'LEADS');
    assert.equal(result.observed, 5);
    assert.deepEqual(result.ids, ['A', 'D']);
    for (let i=0; i<4; i++) {
      assert.equal(scan(pages.filter((_, j) => i !== j)).status, 'UNKNOWN');
    }
    cases++;
  }
  assert.equal(cases, 56);
});

