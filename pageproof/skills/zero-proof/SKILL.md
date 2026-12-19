---
name: zero-proof
description: "A search for jobs returned zero candidates. Can I report an empty market?"
---

A search for jobs returned zero candidates. Can I report an empty market?

Use the narrowest claim the evidence supports. Start with an inventory bound to one source, query, time and snapshot. A complete, fresh scan with no rows supports "empty for this query". A complete scan containing only ineligible rows supports "no eligible items" and must preserve the number examined. A positive result may be described as a lead, never an award.

Example: the only row is a filled job with 100 dollars in its title. It is a real row. The answer is NO_MATCH, not EMPTY. If the second page is absent, the answer is UNKNOWN, even when all rows seen so far were filled.

Route: check cursor continuity, snapshot identity, inventory counts and freshness before eligibility.

