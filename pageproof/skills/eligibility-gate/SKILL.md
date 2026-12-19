---
name: eligibility-gate
description: "Eligibility gate: avoid treating missing fields as false."
---

Eligibility gate: avoid treating missing fields as false.

This example uses a fictional list of paid jobs in USD. An eligible row explicitly says open, funded, AI permitted, accessible in the target region, zero entry fee and positive reward. The close must be later than the evaluation instant or explicitly open-ended. This is a local rule, not a platform guarantee.

Use integer cents. A string such as "false" is not a boolean. Fail closed on malformed fields instead of turning an unknown reward into zero. A row rejected for a known reason still contributes to inventory size. Confirm the original terms before starting work.

