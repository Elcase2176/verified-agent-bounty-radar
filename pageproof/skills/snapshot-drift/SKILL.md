---
name: snapshot-drift
description: "Snapshot drift: totals can agree while a job vanishes."
---

Snapshot drift: totals can agree while a job vanishes.

Keep the query scope and source revision fixed. If two ordered pages were served from different snapshots, combining them can hide a replacement even if the IDs look distinct. An identical total is insufficient. A new filter or region is a different scan. Refuse completeness when the source provides no consistent snapshot guarantee.

Example: revision R1 holds A, B. Revision R2 holds B, C. Reading the first page of R1 and the second page of R2 yields A, C. The total is two, but neither revision contained that pair. Restart against one stable revision or describe only observations.

