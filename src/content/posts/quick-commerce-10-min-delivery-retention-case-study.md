---
title: "Case Teardown: Why Cutting Delivery Time From 20 to 10 Minutes Tanked Repeat Orders"
thumbnail: ../../assets/images/quick-commerce-retention-cover.jpg
ogImage: ../../assets/images/quick-commerce-retention-cover.jpg
description: "A senior BIE/Data Science case teardown: diagnosing a 9% drop in 30-day repeat orders after a quick-commerce platform rolled out a 10-minute delivery SLA."
pubDatetime: 2026-11-28T18:00:00Z
author: Anurag Das
difficulty: Medium
featured: true
draft: false
tags:
  - case-study
  - quick-commerce
  - product-analytics
  - sql
---

In B2C quick-commerce, faster delivery is treated as an unquestioned growth lever. Cut delivery time in half, and retention should climb.

Except when it doesn’t.

Here is a real-world style product analytics case study modeled on the exact tradeoffs B2C marketplaces face when optimizing speed over unit economics. Read the prompt, map out your hypotheses, and try writing the diagnostic SQL before reviewing the breakdown below.

---

## The Problem Statement

You are a Senior Business Intelligence Engineer at a hyperlocal quick-commerce app operating across tier-1 Indian metros.

Six weeks ago, the operations team rolled out an aggressive **10-Minute Delivery SLA** across 40% of dark stores (replacing the previous 20-minute SLA).

- **What went right:** Average delivery time dropped from **18.4 minutes to 9.6 minutes**, and first-order conversion rose by **4.2%**.
- **What went wrong:** Among users who placed their first order in those 10-minute zones, **30-day repeat order rate dropped by 9.1%** compared to control zones still running on the 20-minute SLA.

**Your task:** Diagnose why faster delivery hurt retention, write the SQL query to validate your primary hypothesis, and recommend a product and operations fix.

---

## Step 1: Decompose the Metric Tree (Stop Guessing)

Never jump straight into random slicing. Break **30-Day Repeat Order Rate** into its mechanical components:

> **Repeat Rate = P(Positive Delivery Experience) × P(Catalog Availability) × P(Acceptable Basket Economics)**

![Quick-Commerce 30-Day Repeat Rate Metric Tree](@/assets/images/gemini-svg.svg)

When an operations team halves an SLA in six weeks without doubling dark-store density, they rarely bend the laws of physics—they **trade off hidden variables** to hit the clock:

1. **Catalog Throttling (SKU Suppression):** Did the app hide bulky, fragile, or slow-to-pick items (such as fresh produce, dairy crates, or multi-item staples) in 10-minute zones to keep picker packing time under 90 seconds?
2. **Order Splitting & Stockouts:** Did strict SLA timers force pickers to mark borderline items "out of stock" rather than spend 45 seconds searching a back shelf—causing partial fulfillment?
3. **Hidden Fee / MOV Shock:** Did the platform quietly raise the Minimum Order Value (MOV) for free delivery or add a surge/handling fee in 10-minute zones to subsidize rider incentives?
4. **Rider Batching & Quality Decay:** Did rushed handoffs increase damaged items, missing SKUs, or wrong-address drop-offs?

---

## Step 2: Prioritize & Validate With SQL

In quick-commerce, **SKU suppression and partial fulfillment** are the silent retention killers. A customer acquires the app for convenience, gets a lightning-fast 9-minute delivery on Order #1, and returns on Day 4 for a full weekly top-up—only to find half their staples unavailable or refunded mid-pick.

Let’s test **Hypotheses 1 & 2** (Catalog Throttling + Partial Fulfillment) across treatment (`10_min_sla`) vs. control (`20_min_sla`) dark stores using PostgreSQL/Presto syntax:

```sql
WITH store_cohorts AS (
    SELECT
        store_id,
        sla_tier,
        launch_date
    FROM dim_dark_stores
    WHERE city_tier = 'Tier-1'
      AND is_active = TRUE
),

user_first_orders AS (
    SELECT
        o.user_id,
        o.order_id AS first_order_id,
        o.store_id,
        s.sla_tier,
        o.order_timestamp AS first_order_ts,
        o.items_requested,
        o.items_delivered,
        o.gmv_net,
        CASE
            WHEN o.items_delivered < o.items_requested THEN 1
            ELSE 0
        END AS is_partial_fulfillment
    FROM fact_orders o
    JOIN store_cohorts s
      ON o.store_id = s.store_id
    WHERE o.order_rank_for_user = 1
      AND o.order_timestamp >= s.launch_date
      AND o.order_timestamp < CURRENT_DATE - INTERVAL '30' DAY
),

repeat_activity AS (
    SELECT
        f.user_id,
        f.sla_tier,
        f.is_partial_fulfillment,
        f.items_requested,
        COUNT(r.order_id) AS repeat_orders_30d
    FROM user_first_orders f
    LEFT JOIN fact_orders r
      ON f.user_id = r.user_id
     AND r.order_rank_for_user > 1
     AND r.order_timestamp <= f.first_order_ts + INTERVAL '30' DAY
    GROUP BY 1, 2, 3, 4
)

SELECT
    sla_tier,
    COUNT(DISTINCT user_id) AS acquired_users,
    ROUND(AVG(items_requested), 2) AS avg_first_basket_size,
    ROUND(100.0 * AVG(is_partial_fulfillment), 2) AS partial_fulfillment_pct,
    ROUND(100.0 * AVG(CASE WHEN repeat_orders_30d > 0 THEN 1.0 ELSE 0.0 END), 2) AS repeat_rate_30d_pct,
    ROUND(100.0 * AVG(CASE WHEN is_partial_fulfillment = 0 AND repeat_orders_30d > 0 THEN 1.0 ELSE 0.0 END), 2) AS clean_order_repeat_rate_pct
FROM repeat_activity
GROUP BY 1
ORDER BY 1;
```

---

## Step 3: Interpreting the Output

When you run this diagnostic, two patterns immediately stand out:

| Metric                      | 20-Min SLA (Control) | 10-Min SLA (Treatment) | Diagnosis                                                     |
| :-------------------------- | :------------------- | :--------------------- | :------------------------------------------------------------ |
| **Avg First Basket Size**   | 5.4 items            | 3.1 items              | Catalog throttling stripped multi-item staples.               |
| **Partial Fulfillment %**   | 4.8%                 | 14.2%                  | Pickers hit "item unavailable" to beat the 90-sec pack timer. |
| **Overall 30d Repeat Rate** | 41.5%                | 37.7% (-9.1%)          | Headline retention drop.                                      |
| **Clean Order Repeat Rate** | 43.1%                | 42.9% (-0.4%)          | **Smoking gun:** Users without stockouts retained normally.   |

**The Root Cause:** Speed did not hurt retention—**picker-induced stockouts and catalog suppression** did. To hit a 10-minute promise, dark-store pickers skipped hard-to-find SKUs instead of searching, tripling partial-fulfillment rates. A fast delivery of _half_ your groceries is a broken promise.

---

## Step 4: The Product & Operations Recommendation

Instead of rolling back the 10-minute SLA entirely (which boosted first-order conversion by 4.2%), decouple **impulse speed** from **planned basket completeness**:

1. **Dynamic Dual-Tier SLA at Checkout:** Offer **10-Minute Express** strictly for baskets with ≤ 4 high-velocity SKUs located in the front "fast-pick" zone of the dark store. Automatically route baskets with > 4 items or fresh/bulky SKUs to a **20-Minute Complete Basket** slot.
2. **Re-weight Picker Incentives:** Shift dark-store picker KPIs from _pure dispatch time_ to a composite score of **Fill Rate (98%+) + Dispatch Time**, removing the perverse incentive to falsely mark items out of stock.
3. **Measure Net Contribution Margin, Not Just GMV:** Track 30-day **Contribution Margin per Acquired User** as the primary experiment guardrail rather than raw order count.

---

## Key Takeaway for Your Next Interview

Whenever an experiment moves an **operational vanity metric** (like delivery speed) in the right direction while a **downstream customer metric** (like retention or NPS) drops, look immediately at **fulfillment quality and hidden constraints**. Teams almost always sacrifice completeness, price, or selection to manufacture speed.
