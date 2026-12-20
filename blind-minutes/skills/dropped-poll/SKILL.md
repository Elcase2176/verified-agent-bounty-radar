---
name: dropped-poll
description: "The queue is checked twice per cycle. Does the promise survive one missed inspection?"
---

Check: dropped poll. The queue is checked twice per cycle. Does the promise survive one missed inspection?

If up to K consecutive checks can fail, use the next K+1 scheduled checks starting at or after the arrival. Treat the last one as the first guaranteed success. Count the original arrival only once even if several failure patterns miss it.

For checks at 0 and 150 in a 300-minute cycle, a job arriving at 1 would normally be seen at 150. If that poll fails, detection moves to 300. With a 180-minute deadline and 15 minutes of work, 270 distinct start minutes are exposed across the cycle.

Separate a possible failure for each arrival from a prediction of failures under one fixed outage trace. Check the outage assumption with the operator.
