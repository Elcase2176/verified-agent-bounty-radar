---
name: inventory-count
description: "Inventory count: compare raw rows with distinct stable IDs."
---

Inventory count: compare raw rows with distinct stable IDs.

This contract uses totals before filtering. A snapshot with total three, raw rows A, A, B and two unique IDs has incomplete coverage. Silently deduplicating A hides a missing record. Two identical titles with different IDs are distinct. A total that changes across pages is inconsistent even if all cursors line up.

For an endpoint with an approximate count, no persistent IDs or no reliable pre-filter total, report unknown under this strict contract. Do not substitute row positions or hashes of titles. Count first, then apply eligibility.

