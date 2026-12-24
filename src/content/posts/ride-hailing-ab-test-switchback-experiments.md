---
author: Anurag Das
pubDatetime: 2026-12-24T22:20:00+05:30
title: "The A/B Test Won by 8%. Where Did the Extra Rides Go?"
thumbnail: ../../assets/images/ride-hailing-ab-test-thumbnail.webp
slug: ride-hailing-ab-test-switchback-experiments
featured: true
draft: false
tags:
  - product-analytics
  - experimentation
  - mobility
  - marketplaces
  - sql
description: "A ride-hailing algorithm wins an A/B test by 8%. Did it create any rides? Trace the missing trips, design a switchback experiment and audit the result in SQL."
---

It's 7:12 pm in Bengaluru. Two colleagues walk out of the same office park, open the same cab app and request a ride home. There's one free driver near the gate.

Meera gets a cab in 40 seconds. Arjun watches the little car on his screen disappear.

When Meera gets home, her trip goes into the success column for the new dispatch algorithm. Arjun gives up and takes the metro. His request goes into the failure column for the old one.

**How many extra rides did the new algorithm create?**

_This is a simulated ride-hailing case study. The numbers are illustrative and don't represent any company's internal results._

## 1. The slide that would get this shipped

The dispatch team has a promising idea. The current algorithm offers a trip to one driver at a time. The new version sends it to several nearby drivers at once and takes the first acceptance. A driver with an outstanding offer is briefly reserved.

We randomize riders 50:50. Here's a slice of the evening peak, with one request per rider for simplicity.

| Metric          | A · Current | B · New |
| --------------- | ----------: | ------: |
| Ride requests   |       1,000 |   1,000 |
| Completed rides |         750 |     810 |
| Completion rate |         75% |     81% |

That's **6 percentage points**, or an **8% relative lift**. The rollout slide practically writes itself. Apply 81% to all 2,000 requests and we get 1,620 rides, up 60 from the 1,560 we just observed.

I'd stop the review here and ask the dispatch engineer one question.

> While Meera's request had a driver reserved, could Arjun's request still reach that driver?

If the answer is no, the new algorithm has changed how the old one performs.

![The only available cab is reserved for Meera in B. Arjun in A must wait even though his dispatch code has not changed.](@/assets/images/ride-hailing-shared-driver.svg)

This is **interference**. One rider's outcome depends on another rider's assignment. It breaks the no-interference part of the Stable Unit Treatment Value Assumption (SUTVA). The rider IDs can be perfectly randomized and the driver pool can still be shared.

## 2. Follow the 60 rides

Suppose that with everyone on the old algorithm, each group would have completed 780 trips. Now replay the same hour with B enabled for half the riders. What happens if B simply gets 30 of A's rides?

![Moving 30 rides from A to B opens a 60-ride gap. All three policies still complete 1,560 rides.](@/assets/images/ride-hailing-ride-transfer.svg)

B gained 30 rides. A lost 30. Subtract one group from the other and **the same 30 rides show up twice**.

Now give everyone the ability to reserve several drivers. Meera loses her priority advantage. In this example, the city completes exactly as many trips as before, and the platform sends more offers to get them.

In production we only observe the middle row during the rider test. The other two rows are counterfactuals. You can't recover them by dividing the observed lift by two. Faster matching might genuinely free up drivers, or holding several drivers per request might leave more people stranded.

The rider test asks who gets a cab when both policies compete. The launch decision depends on what happens when **the entire driver pool runs B compared with the entire pool running A**.

### What I'd check in the dispatch logs

Before asking engineering for a second experiment, I'd reconstruct the minute around each failed match.

- **Shared supply.** Join driver candidate lists across simultaneous requests. How often does the same driver appear in both arms?
- **Reservation time.** Sum the seconds a driver was unavailable to other riders because of an offer that never became a trip. Divide by online driver-hours.
- **Supply pressure.** Split by the area's historical requests per available driver. Does B's lead widen during the evening rush while A's completion rate falls?

Those patterns would give us a mechanism to investigate. A rainy Friday can also move citywide completions, so a before-and-after chart alone won't settle the rollout question.

## 3. Run a switchback experiment

In the [food delivery ETA teardown](/posts/foodtech-eta-prediction-engine-swiggy-zomato/), I touched on grouping orders by geography and time. Here's how I'd actually draw those boundaries for cabs.

**Start with the drivers.** Take a few weeks of dispatch logs and see how often drivers in one zone receive offers from the next. If two neighbourhoods routinely draw from the same queue, group them together. If drivers move freely across the whole city, use the city as the market.

**Pair comparable windows.** Match Monday 6–8 pm in the same market across two weeks. Flip a coin to put B in one window and A in the other. Repeat independently for each market, weekday and time slot. Save the schedule before the first request arrives. A fixed pattern of A every morning and B every evening would confound the algorithm with rush hour.

![Four matched pairs of two-hour windows. Each pair gets A one week and B the other. The first 20 minutes of each window are excluded.](@/assets/images/ride-hailing-switchback-schedule.svg)

**Give the previous policy time to wear off.** At 8:00 pm, the code can change instantly. A driver taking someone to the airport at 7:58 pm is still on that trip. That's carryover.

For this example, set aside the first 20 minutes of every two-hour window, including windows where the arm stays the same. That gives us 100 comparable minutes each time. In a pilot, I'd plot available drivers and pickup distance by minutes since the switch, separately for A → B and B → A. If the previous policy still matters after 20 minutes, lengthen the buffer and the windows before the main test.

If drivers change their working hours over several weeks in response to the policy, a short switchback won't capture that adjustment. I'd follow up with a longer test across sufficiently independent markets.

## 4. Count rides against the clock

Suppose a rider sees a long wait, cancels and tries twice more before getting a cab. That's three requests, one completed ride and one person who got home. A policy that reduces retries can lift completion per request without moving another passenger.

For this decision, my primary metric is **completed rides originating in each 100-minute measurement window**. The window has a fixed length even if the algorithm changes how many times people retry.

I'd keep four other numbers on the rollout slide.

| Metric                                                                                | What could go wrong?                                            |
| ------------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| Unique riders served                                                                  | Frequent users capture more of the available supply.            |
| Share of requests still without pickup after 10 minutes, including abandoned requests | The longest waits disappear from a completed-trips-only report. |
| Driver earnings per online hour                                                       | Drivers spend more unpaid time travelling to pickups.           |
| Contribution per window after incentives and dispatch costs                           | More completed trips cost more than they earn.                  |

### PostgreSQL drill

The schedule has one row per market and window. Each `pair_id` identifies two comparable windows within a market. The request table has one final row per `request_id`, including unmatched and cancelled requests. Both tables use the same timestamp convention.

Assign each trip to the window when the rider **requested** it. A 7:59 pm request that finishes at 8:24 pm belongs to the earlier window. Wait for outcomes to settle before running the query.

```sql
WITH windows AS (
    SELECT market_id, pair_id, window_start, arm,
           window_start + INTERVAL '20 minutes' AS measure_from,
           window_start + INTERVAL '2 hours' AS measure_until
    FROM dispatch_schedule
    WHERE experiment_id = 'dispatch_v2'
),
rides AS (
    SELECT w.market_id, w.pair_id, w.window_start, w.arm,
           COUNT(r.request_id) AS requests,
           COUNT(r.request_id) FILTER (
               WHERE r.status = 'completed'
           ) AS completed
    FROM windows w
    LEFT JOIN ride_requests r
      ON r.market_id = w.market_id
     AND r.requested_at >= w.measure_from
     AND r.requested_at <  w.measure_until
    GROUP BY w.market_id, w.pair_id, w.window_start, w.arm
),
pairs AS (
    SELECT market_id, pair_id,
           MAX(completed) FILTER (WHERE arm = 'A') AS rides_a,
           MAX(completed) FILTER (WHERE arm = 'B') AS rides_b,
           MIN(requests) AS fewest_requests,
           COUNT(*) = 2
             AND COUNT(*) FILTER (WHERE arm = 'A') = 1
             AND COUNT(*) FILTER (WHERE arm = 'B') = 1 AS valid_pair
    FROM rides
    GROUP BY market_id, pair_id
)
SELECT market_id, pair_id, rides_a, rides_b,
       CASE WHEN valid_pair THEN rides_b - rides_a END AS extra_rides,
       fewest_requests, valid_pair
FROM pairs
ORDER BY market_id, pair_id;
```

Two details matter here. The `LEFT JOIN` keeps a scheduled window even when zero requests arrive. And the query starts from the assigned schedule, so a fallback to the old algorithm stays in the arm we assigned.

Before averaging, reconcile the schedule against the planned pairs, check for overlapping windows and investigate every invalid pair or zero-request window. A genuine zero counts. A missing event feed needs fixing.

## 5. Would you launch it?

Assume North and South have separate driver pools. Here's a small worked example of the paired output. Each row compares the same market and time slot across two weeks.

| Pair               |   A rides |   B rides | B minus A |
| ------------------ | --------: | --------: | --------: |
| North, Mon 6–8 pm  |       782 |       770 |       −12 |
| North, Mon 8–10 pm |       690 |       696 |        +6 |
| South, Mon 6–8 pm  |       805 |       801 |        −4 |
| South, Mon 8–10 pm |       701 |       703 |        +2 |
| **Total**          | **2,978** | **2,970** |    **−8** |

The estimate is **two fewer rides per 100-minute window**. Each pair gets equal weight because we're asking about the average window in this schedule. For a citywide forecast, I'd make sure the schedule represents the actual mix of peak and off-peak hours.

How confident should we be? We counted 5,948 completed rides, but we only flipped **four coins**.

Under the sharp null that the policy changes no outcomes, we can swap A and B within each pair according to those coin flips. Swapping a pair reverses the sign of its difference. For example, the first row goes from −12 to +12.

With four independent pairs there are just 16 possible assignments. In 12 of them, the absolute average difference is at least two rides. That's a two-sided **p-value of 12/16 = 0.75**. Even the most extreme result would have a p-value of at least 2/16, or 0.125, because reversing every sign gives the same absolute difference. Four pairs can't clear a 5% threshold.

For the real test, I'd replay this randomization on historical market windows, inject the smallest lift worth shipping and estimate how many pairs we need to detect it. I'd set that target before launch and use the same assignment rules for inference. Shuffling individual rides would give us precision we never earned.

### The decision I'd send to the product team

> Hold the citywide rollout. B won by eight percent when it could reserve drivers ahead of A. Across four matched windows per policy, we saw eight fewer trips in total under B. The sample is too small to establish harm or rule out a useful gain. Test a shorter reservation timeout and run the powered switchback before expanding.

If the team can show that a shorter reservation gets Meera picked up sooner **and** leaves a driver available for Arjun, that's a change worth taking back to the launch review.

## Further reading

- [DoorDash's dispatch experiment design](https://careersatdoordash.com/blog/switchback-tests-and-randomized-experimentation-under-network-effects-at-doordash/) explains how a delivery marketplace switches policies across regions and time.
- [Experiment Rigor for Switchback Experiment Analysis](https://careersatdoordash.com/blog/experiment-rigor-for-switchback-experiment-analysis/) examines what happens when deliveries share the same experimental unit.
- [Design and Analysis of Switchback Experiments](https://arxiv.org/abs/2009.00148) by Bojinov, Simchi-Levi and Zhao covers carryover and randomization-based inference.
