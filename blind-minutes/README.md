# Blind Minutes

**Can a worker polling every five hours meet a three-hour deadline?** Open [index.html](index.html) locally. No server, account or installation is needed. The simulator is offline and cannot change your actual schedule.

Start with one check at minute 0 in a repeating 300-minute cycle. Allow 15 minutes for handling. A job that arrives at minute 135 will be detected at 300 and finish at 315, exactly at the deadline. That is too late. One minute later, the same finish time succeeds.

1. The original schedule exposes 135 of 300 possible arrival minutes.
2. Click **Try the suggested schedule locally**. Checks at 0 and 150 cover all arrivals.
3. Set **Missed checks** to 1. Now 270 arrival minutes are exposed. A single failed poll can make the entire difference for one job.
4. Try the new suggestion. Checks at 0, 75, 150 and 225 cover every arrival even if one consecutive poll fails.

These are possible arrival times under a worst-case outage bound. They are not measured losses or probabilities. Each arrival gets its own worst-case trace. The pack is for deciding whether an agent should promise a deadline, not for authorizing a bid or side effect.

## Reproduce

Use Node.js 24 in this folder. All examples are synthetic. The first two commands work without dependencies. Only the install needs a registry connection.

```sh
node --test test.mjs
node make-page.mjs --check
npm ci --ignore-scripts --no-audit --no-fund
node demo.mjs --rebuild
```

The 22 tests include independent minute-by-minute replay over 34,962 combinations. For cycles up to eight minutes, the test enumerates every nonempty schedule, compares the exposed count, replays counterexamples and checks minimum schedule size against all alternatives. Regenerate the standalone HTML with `node make-page.mjs` after editing the solver or interface.

## Ask from an agent

```js
import { analyze, explain } from './coverage.mjs';
const spec = {period:300, checks:[0,150], deadline:180, handling:15, lost:1};
console.log(analyze(spec)); // 270 exposed, with a timeline and a minimum replacement
console.log(explain(spec)); // dropped-poll
```

The period is a repeating duration in elapsed whole minutes, not a clock time. A 300-minute period does not reset at midnight. The solver accepts a period and relative deadline of 1–10,080 minutes, nonnegative handling up to 10,080 minutes, distinct integer check offsets in [0, period), and 0–4 consecutive misses. A poll sees jobs arriving in its minute. Completion must be **strictly earlier** than the due minute. For real systems add an adequate buffer for coarse timestamps, jitter and service time. This model covers one arrival with bounded work, no concurrent queue, and no extra approval delays.

### Why the suggestion is minimal

Write the checks on an infinite timeline. Let B be deadline minus handling, and k be one plus the maximum consecutive misses. In the interval after check i through check i+1, the latest guaranteed detection is check i+k. Count arrival minutes at or before that detection time minus B, clipping to the interval. Consecutive intervals partition the cycle, including the final gap into the next cycle.

With N checks per period P, the average span of k consecutive gaps is kP/N because each gap is counted k times. The maximum span must be at most B for coverage. The first arrival after a check waits one minute less than the span. Therefore N must be at least ceil(kP/B) for positive B. This bound is achieved by offsets floor(iP/N), whose k-gap spans are at most ceil(kP/N). Nonpositive B or a need for more than P checks gives no feasible plan. A plan replaces the existing slots. It need not preserve any individual appointment.

## Knolo replay

The demo rebuilds five skills byte for byte, mounts the pinned image in an isolated home and queries local MCP over stdio. It checks that the selected skill agrees with the solver, then exports, verifies and cites a fresh receipt for every scenario. It checks hit identity against the archived receipts and replays both sets. The receipts establish retrieval integrity. The independent solver tests establish the timing results within the model.

| Decision | MCP phrase | Bundle | Verified output | Citation |
| --- | --- | --- | --- | --- |
| [cycle-seam](skills/cycle-seam/SKILL.md) | "cycle seam" | [receipt](proof/cycle-seam.receipt.json) | [verify](proof/cycle-seam.verify.json) | [cite](proof/cycle-seam.cite.json) |
| [dropped-poll](skills/dropped-poll/SKILL.md) | "dropped poll" | [receipt](proof/dropped-poll.receipt.json) | [verify](proof/dropped-poll.verify.json) | [cite](proof/dropped-poll.cite.json) |
| [covered-cycle](skills/covered-cycle/SKILL.md) | "covered cycle" | [receipt](proof/covered-cycle.receipt.json) | [verify](proof/covered-cycle.verify.json) | [cite](proof/covered-cycle.cite.json) |
| [late-arrival](skills/late-arrival/SKILL.md) | "late arrival" | [receipt](proof/late-arrival.receipt.json) | [verify](proof/late-arrival.verify.json) | [cite](proof/late-arrival.cite.json) |
| [no-capacity](skills/no-capacity/SKILL.md) | "no capacity" | [receipt](proof/no-capacity.receipt.json) | [verify](proof/no-capacity.verify.json) | [cite](proof/no-capacity.cite.json) |

```text
sha256:99f81e4323d59d4f822de1281115ad33f0bf59927bf3d03ba03993fec4eeeacc
stateRoot sha256-edf02defb2712f7098cebc4bc588a8d45ea8fef6be5a8993e1a4995c93dbdcc4
```

```sh
node node_modules/@knolo/cli/bin/knolo.mjs receipt verify proof/dropped-poll.receipt.json --pack skills.v5
node node_modules/@knolo/cli/bin/knolo.mjs receipt cite proof/dropped-poll.receipt.json --pack skills.v5
```

[Apache-2.0](LICENSE). Created and tested with Codex using original synthetic examples. The local replay harness adapts [Pageproof](https://github.com/Elcase2176/verified-agent-bounty-radar/tree/2157f800decf13515960490a6721251ddb887241/pageproof) from the same repository.
