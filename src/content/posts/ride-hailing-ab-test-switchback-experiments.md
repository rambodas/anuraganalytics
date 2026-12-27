---
author: Anurag Das
pubDatetime: 2026-12-24T22:20:00+05:30
title: "Does an 8% Lift in Ride Completion Mean 8% More Rides?"
thumbnail: ../../assets/images/ride-hailing-ab-test-thumbnail.webp
ogImage: ../../assets/images/ride-hailing-ab-test-social.jpg
slug: ride-hailing-ab-test-switchback-experiments
difficulty: Hard
featured: true
draft: false
tags:
  - product-analytics
  - experimentation
  - mobility
  - marketplaces
  - sql
description: "A cab app tries asking several drivers at once. More riders in the test group finish their trips. How would you check whether the change helped the city as a whole?"
---

You're trying to book a cab home from work. The app says “Looking for a driver.” A few minutes later, it's still looking. How long do you wait before you give up and try another app?

Now imagine you're the analyst for that cab app in Bengaluru. You've been asked to figure out why so many people abandon their bookings during the evening rush.

You learn that the app offers each trip to one driver at a time. If a driver ignores the request, the app waits for the offer to expire before asking someone else. That wait adds up, especially if the first two or three drivers don't respond.

The product team suggests sending each request to several nearby drivers at once. Whoever accepts first gets the trip.

You run an A/B test to see if that helps more people complete a ride. Half the riders are randomly assigned to the old system (A) and half to the new one (B). **Both groups share the same drivers.**

## 1. Would you roll this out to everyone?

Let's use a fictional example with 2,000 riders on a weekday evening. Each person requests a cab just once.

| Metric          | A · Current | B · New |
| --------------- | ----------: | ------: |
| Ride requests   |       1,000 |   1,000 |
| Completed rides |         750 |     810 |
| Completion rate |         75% |     81% |

For every 100 people who tried to book a cab, 75 completed a ride in A and 81 in B. That's a gap of **6 percentage points**. Relative to A, the completion rate was **8% higher** in B, since 6 divided by 75 is 0.08.

Between them, the two groups completed 1,560 rides. Your product manager does a quick calculation. If everyone had used B and 81% of all 2,000 requests had turned into trips, the total would have been 1,620.

> “So if we switch everyone over, can we expect 60 more rides on an evening like this?”

### What happens when two people want the same cab?

Arjun and Meera are leaving the same office park. Arjun books first. He's in group A, so the app offers his trip to one driver and waits for a response.

While he's waiting, a cab drops someone off right outside the gate. Meera books a few seconds later. She's in group B, so her request goes out to several drivers at once, including the one at the gate. He accepts her trip.

The first driver never responds to Arjun. By the time the app tries the next driver, the cab at the gate has gone. Arjun gives up and takes the metro.

![Meera gets the cab at the gate while Arjun waits for a reply from another driver.](@/assets/images/ride-hailing-shared-driver.svg)

Now suppose the driver at the gate would have picked up Arjun if Meera's request hadn't reached him first. Either way, one person gets a cab. What changes is **which group gets credit for the ride**.

This is called **interference**. Changing how the app handles Meera's booking also changes Arjun's chances of getting a cab. In statistics, the assumption that this won't happen is one part of the Stable Unit Treatment Value Assumption (SUTVA).

## 2. How 30 rides can turn into a gap of 60

Let's say that under the old system, 780 people in each group would have completed a ride. That's 1,560 rides in total.

Now switch on the new system for group B. Suppose 30 riders like Meera get cabs that would otherwise have gone to 30 riders like Arjun.

![A falls from 780 rides to 750 while B rises from 780 to 810. The total stays at 1,560.](@/assets/images/ride-hailing-ride-transfer.svg)

Group A loses 30 rides, taking it from 780 to **750**. Group B gains those same 30 rides, taking it from 780 to **810**. That's exactly the 60-ride gap we saw in the test, and the city still completed **1,560 rides**.

Does that mean the new system did nothing? We don't know yet. We only observed the middle row of the chart. The other two rows show one way the evening could have played out.

Asking several drivers at once could genuinely help more people find a cab before they give up. It could also tie up drivers who would otherwise be free to take another booking. We need a way to tell those effects apart.

### What I'd check in the dispatch logs

I'd start by looking at the requests the app sent to drivers in the minute before each rider gave up.

- **Who was available?** Compare the lists of nearby drivers for requests made at the same time. How often does the same driver appear on both groups' lists?
- **How much time did drivers spend on offers that went nowhere?** In this example, a driver can't receive another offer while deciding on the first one. I'd add up those seconds for offers that didn't turn into trips and divide by total driver-hours online.
- **When does the gap widen?** Compare areas that usually have plenty of drivers with areas where requests often outnumber available cabs. Does A fall further behind when cabs are scarce?

Even if we find plenty of examples like Arjun's, we still need to answer the rollout question. How many rides would the city complete if everyone used A, and how many if everyone used B?

## 3. Run a switchback experiment

For a couple of hours, give everyone who shares a pool of drivers the same booking system. Then switch between A and B across comparable time slots. This is called a **switchback experiment**. I touched on the same idea in the [food delivery ETA teardown](/posts/foodtech-eta-prediction-engine-swiggy-zomato/).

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
