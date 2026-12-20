---
name: cycle-seam
description: "A check at minute 0 repeats every 300 minutes. Which jobs fall through the gap at wraparound?"
---

Check: cycle seam. A check at minute 0 repeats every 300 minutes. Which jobs fall through the gap at wraparound?

Write the first check again one full period later. Measure from the final check through that repeated first check. If you stop at the end of the list, a one-check plan has no measured gaps and may look perfect.

A job arrives at minute 1 with 180 minutes to deliver. The next poll sees it at 300. With 15 minutes of work it finishes at 315, well past minute 181. The last failing arrival is minute 135, whose deadline is exactly 315. Minute 136 succeeds.

Report the uncovered starting minutes, including the last interval. Show one timeline with unwrapped times before presenting it on a repeating clock.
