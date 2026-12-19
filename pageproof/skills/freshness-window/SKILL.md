---
name: freshness-window
description: "Freshness window: an old empty inventory cannot answer a current question."
---

Freshness window: an old empty inventory cannot answer a current question.

Use the original source observation time and a recorded evaluation time in UTC. A cache refresh is not a new observation. For this example a sample at most 900 seconds old is usable. An older sample or one dated in the future is UNKNOWN. A missing timestamp is also unknown.

An item closing at the evaluation instant has expired. If the source supplies no deadline, distinguish an explicit null (open-ended) from an absent field (unknown in this contract). Preserve the original data and use a new run for a new decision.

