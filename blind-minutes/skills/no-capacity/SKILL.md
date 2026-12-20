---
name: no-capacity
description: "Can checking more often help when the work uses the entire deadline?"
---

Check: no capacity. Can checking more often help when the work uses the entire deadline?

Subtract processing and delivery time from the relative deadline. A nonpositive remainder leaves no room under a strict deadline, even with immediate detection. If K consecutive polls may fail, at most one check per minute also forces a minimum possible wait of K minutes in the worst case.

A 15-minute job with a 15-minute limit cannot finish early enough. With one missed poll and a 16-minute limit, its worst completion also ties the deadline even if scheduled every minute.

Return no feasible schedule at this resolution. Confirm the actual deadline convention, reduce the handling bound or arrange a longer window before offering a guarantee.
