---
name: late-arrival
description: "The number of checks looks adequate. Can uneven spacing still leave work uncovered?"
---

Check: late arrival. The number of checks looks adequate. Can uneven spacing still leave work uncovered?

Sort distinct check offsets. For each adjacent pair, evaluate arrivals after the left check up to and including the right one. A finish exactly at the deadline fails. Count the failing prefix of that interval rather than using the mean time between checks.

In a 60-minute cycle with checks at 0 and 55, deadline 40 and work 8, an arrival at 23 finishes at 63, exactly when it is due. Minutes 1 through 23 fail. Two evenly spaced checks at 0 and 30 cover all minutes.

Record the earliest counterexample and the proposed replacement times. Never change a schedule just because the arithmetic works.
