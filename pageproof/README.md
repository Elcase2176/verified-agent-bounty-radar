# Pageproof

Can a job monitor safely report zero opportunities? These six Knolo skills help an agent explain what it actually observed. The companion JavaScript checker works on synthetic, normalized cursor pages. You can run it independently of Knolo.

Suppose the first revision contains A and B. Its first page returns A. A second revision contains B and C. Its second page returns C. Two distinct IDs match the advertised count of two, yet B disappeared. The demo detects the revision change, retrieves the **snapshot-drift** skill and exports a replayable receipt. It also tries a scan that stops at an empty page with a continuation token.

## Run locally

Use Node.js 24 in this directory. The tests have no dependencies. Only the install step needs registry access.

```sh
node --test test.mjs
npm ci --ignore-scripts --no-fund --no-audit
node demo.mjs --rebuild
```

The 30 tests include all 56 ways to distribute five ordered records over four pages, with empty pages allowed. Dropping any one page must yield UNKNOWN in all 224 mutations.

The demo rebuilds the image from [skills](skills/) in a fresh temporary home, compares bytes, verifies and mounts the pinned image, then queries the local MCP server over stdio. It checks each single hit against the saved receipt, exports a fresh bundle, verifies and cites both bundles, and compares the archived CLI results to the committed JSON. Fresh IDs and timestamps can differ.

| Example in [fixtures.mjs](fixtures.mjs) | Expected finding | Skill or next action |
|---|---|---|
| `mixed` | UNKNOWN | [snapshot-drift](skills/snapshot-drift/SKILL.md) • restart on one revision |
| `sparse.slice(0,1)` | UNKNOWN | [cursor-chain](skills/cursor-chain/SKILL.md) • continue with the exact token `04` |
| `sparse` | LEADS with B | review original terms |
| `[page()]` | EMPTY | [zero-proof](skills/zero-proof/SKILL.md) • qualify the result by scope and time |
| `[page([job('A',{open:false})])]` | NO_MATCH | preserve the count of one |

## Adapt your data

```js
import { audit } from './audit.mjs';
import { asOf, mixed, sparse } from './fixtures.mjs';
for (const pages of [mixed, sparse.slice(0,1), sparse]) {
  console.log(audit(pages, asOf));
}
```

* Pass pages in request order with `ok: true`, a fixed nonempty scope, a source-guaranteed snapshot and an exact unfiltered total. Include all items with unique string IDs. See [inventory-count](skills/inventory-count/SKILL.md). Unsupported guarantees must remain unknown. Never synthesize a snapshot from the local clock.
* Start with `request: null`. Echo each opaque `next` string on the following request. Only an explicit null ends the scan.
* Use UTC timestamps in JavaScript ISO format with milliseconds. Each original observation must be between zero and 900 seconds old at evaluation. See [freshness-window](skills/freshness-window/SKILL.md).
* This example requires explicit boolean flags for open, funded, AI permission and regional access. Use nonnegative safe integers in USD cents for fees and rewards. A lead requires all flags true, zero entry fee, positive reward and a future closing time or explicit null. See [eligibility-gate](skills/eligibility-gate/SKILL.md).
* With UNKNOWN, `observed` only counts distinct records processed before failure. IDs are withheld. Never report an empty market or trigger an application from that result.

## Verify independently

```text
sha256:12d317b23da53fc9ce1f71ac268731e74d6bc96e6d3e9f25b290ed82b4e96214
stateRoot sha256-50ca162a778268ffb0df559c1870df23b4ecf4b60ffea6812de7f33c96fa4c87
```

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify proof/snapshot-drift.receipt.json --pack skills.v5
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite proof/snapshot-drift.receipt.json --pack skills.v5
```

| MCP phrase | Bundle | CLI verification | Citation |
|---|---|---|---|
| "snapshot drift" | [receipt](proof/snapshot-drift.receipt.json) | [verify](proof/snapshot-drift.verify.json) | [cite](proof/snapshot-drift.cite.json) |
| "pagination continuity" | [receipt](proof/cursor-chain.receipt.json) | [verify](proof/cursor-chain.verify.json) | [cite](proof/cursor-chain.cite.json) |

Receipts establish retrieval integrity. Feed completeness depends on the source and adapter. The checker cannot attest to real job terms, funding or payment. No live jobs, credentials, private conversations or memory are included. This is a standalone example with no changes to the radar's collection process.

Built and tested by Codex for the account owner. Original Pageproof files in this directory are released under [Apache-2.0](LICENSE). Dependencies retain their own licenses.

