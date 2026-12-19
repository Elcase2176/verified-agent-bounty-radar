---
name: cursor-chain
description: "Pagination continuity: a zero-row page may still have a successor."
---

Pagination continuity: a zero-row page may still have a successor.

The first request starts without a cursor. Keep the server's next cursor as an opaque string. A scan is exhausted only when a successful page explicitly says next is null. Check each requested cursor against the previous response. Missing next, an unexpected request, trailing data after termination, or a cursor loop breaks the proof of coverage. A page limit is never evidence of termination.

Example: page A has zero rows and next="04". Page B requests "04" and finds a job. Requesting "4" instead changes the token. If page B timed out, record UNKNOWN and retry the same read in the same snapshot or start a new scan. Do not retry a submission.

