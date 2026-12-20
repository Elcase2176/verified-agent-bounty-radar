---
name: covered-cycle
description: "Can the agent promise coverage for a single arriving job under the stated outage bound?"
---

Check: covered cycle. Can the agent promise coverage for a single arriving job under the stated outage bound?

Check every interval, including the seam, against the available wait. The largest sum of K+1 consecutive gaps must fit inside deadline minus handling. The last possible wait is one minute shorter than the gap sum because a check sees same-minute arrivals.

Four checks every 75 minutes survive one miss with a 165-minute wait budget. Each pair of gaps spans 150 minutes. Three checks cannot do it because the average two-gap span would be 200 minutes.

Report the assumptions alongside the result. Queueing, concurrent jobs, clock skew, unscheduled downtime or an extra approval can invalidate this single-job guarantee.
