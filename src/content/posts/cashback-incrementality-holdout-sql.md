---
author: Anurag Das
pubDatetime: 2026-12-24T23:56:00+05:30
title: "You Spent ₹10 Crore on Cashback. How Much Revenue Did You Actually Create?"
thumbnail: ../../assets/images/cashback-thumbnail.webp
ogImage: ../../assets/images/cashback-social.jpg
slug: cashback-incrementality-holdout-sql
difficulty: Medium
featured: true
draft: false
tags:
  - experimentation
  - product-analytics
  - ecommerce
  - sql
  - case-study
description: "A grocery app paid ₹10 crore in cashback on ₹250 crore of orders. Use a holdout group and SQL to work out how much customers spent because of the offer."
---

You've added everything you need for the week to your grocery cart. The bill comes to ₹1,250. Just as you're about to pay, you notice a banner.

> Get ₹50 back on your first order of ₹1,000 or more this week.

You'd already picked a delivery slot. You place the order, collect your ₹50 and carry on with your Sunday.

On Monday morning, someone on the growth team opens a dashboard. Your entire ₹1,250 order is sitting under “Sales from cashback”.

How much of that ₹1,250 did the offer actually bring in?

## 1. Would you approve another ₹10 crore?

Imagine you handle analytics for this grocery app. The offer ran for seven days and the team wants to run it again next month. Here's the campaign report they send you.

| Campaign metric                      |     Result |
| ------------------------------------ | ---------: |
| Customers offered cashback           |    1 crore |
| Customers who earned it              |    20 lakh |
| Average qualifying order             |     ₹1,250 |
| Value of orders that earned cashback | ₹250 crore |
| Cashback paid by the retailer        |  ₹10 crore |

The arithmetic is fine. Twenty lakh qualifying orders at ₹1,250 each add up to ₹250 crore. Pay ₹50 back on each one and you've spent ₹10 crore.

The trouble starts when someone divides the two numbers and says, “Every rupee we spent brought in ₹25.”

Before you read on, think about what you'd need to know to defend that claim.

_This is a fictional case. The app sells its own inventory. Throughout the example, sales mean the retailer's merchandise revenue after returns, excluding taxes and before this cashback. We deduct the reward separately, once. For a marketplace earning a commission, the order value and the platform's revenue would be different numbers._

## 2. What would customers have spent anyway?

Take three people who all earned ₹50 on a ₹1,250 basket.

![One shopper would have spent ₹1,250 anyway, one would have spent ₹950, and one would have bought elsewhere. The extra sales for the retailer are ₹0, ₹300 and ₹1,250.](@/assets/images/cashback-three-baskets.svg)

The second shopper is the one I'd spend some time on. She had ₹950 in her cart, saw the offer and added a ₹300 bottle of detergent to qualify. At first glance, the offer brought in ₹300.

What if she'd planned to buy that same bottle next Sunday?

We'll come back to her. For now we have a measurement problem. We know what she bought. We can't see the basket she would have checked out with if she hadn't seen the offer.

One tempting shortcut is to compare the 20 lakh customers who earned cashback with the 80 lakh who didn't. To join the first group you had to spend at least ₹1,000. The second group includes people who never opened the app. We've built a spending difference into the comparison.

### Keep a small group out of the campaign

In this example, the team identified 1.1 crore eligible customers before launch and randomly split them into two groups.

- **Offer group** — 1 crore customers were eligible for the ₹50 reward.
- **Holdout group** — 10 lakh customers continued shopping as usual, without this offer or its messages.

The holdout gives us an estimate of how much the offer group would have spent without the campaign. This is the same basic comparison used in [conversion lift studies](https://support.google.com/google-ads/answer/12003020?hl=en).

I'd count every assigned customer, including anyone who ignored the notification or spent ₹0. And I'd include **every order**, even a ₹200 top-up for milk and bread. The question is how the offer changed total spending at our store.

| First 7 days                |      Offer |   Holdout |
| --------------------------- | ---------: | --------: |
| Customers                   |    1 crore |   10 lakh |
| Sales across all orders     | ₹300 crore | ₹27 crore |
| Sales per assigned customer |       ₹300 |      ₹270 |

The ₹300 crore includes the ₹250 crore of qualifying orders plus ₹50 crore of other purchases. That's why the number changed from the first table.

Since the groups are different sizes, compare the last row. The difference is ₹30 per customer. Across the 1 crore people offered cashback, that's **₹30 crore in estimated extra sales during the week**.

That difference is what analysts mean by _incremental revenue_. You can estimate it for the group without having to guess which individual customers would have ordered anyway.

## 3. What happened to next Sunday's order?

The offer expired on Sunday night. We kept the original groups intact and tracked them for three more weeks. Neither group received another cashback campaign during that period.

| Sales per assigned customer |  Offer | Holdout | Difference |
| --------------------------- | -----: | ------: | ---------: |
| Days 1–7                    |   ₹300 |    ₹270 |       +₹30 |
| Days 8–28                   |   ₹700 |    ₹720 |       −₹20 |
| Full 28 days                | ₹1,000 |    ₹990 |       +₹10 |

![The offer group spent ₹30 more per person during the campaign and ₹20 less over the following three weeks. The 28-day difference is ₹10 per person.](@/assets/images/cashback-timing.svg)

Remember the detergent? If the shopper buys it this Sunday, she probably won't need it next Sunday. Bringing a future purchase forward is called **pull-forward**.

The later dip is consistent with that explanation. To investigate, I'd check whether the gap in days 8–28 is concentrated in products people can stock up on, like detergent, rice and cooking oil. I'd also check stock availability. A promotion that empties the warehouse can affect shoppers in both groups and weaken the comparison.

We don't need to settle the detergent question to update the forecast. Over 28 days, the estimated lift is down to ₹10 per customer, or **₹10 crore across the offer group**.

Why 28 days? It gives a weekly grocery shopper four shopping cycles. I'd choose that window before launch and keep tracking longer for items people buy less often. A 28-day result tells us very little about a six-month change in loyalty.

## 4. Did we earn the money back?

At this point a colleague might say, “We spent ₹10 crore and got ₹10 crore in extra sales. So we broke even?”

The retailer still had to buy the groceries, pick the orders and deliver them.

Suppose each extra ₹100 in sales leaves ₹20 after the cost of goods, picking, delivery and payment fees. That's a 20% contribution margin before cashback.

![An estimated ₹10 crore of extra sales leaves ₹2 crore after variable costs. Paying ₹10 crore in cashback reduces contribution by ₹8 crore.](@/assets/images/cashback-economics.svg)

Here's the calculation I'd take into the budget meeting.

| Over 28 days                |        Amount |
| --------------------------- | ------------: |
| Estimated incremental sales |    +₹10 crore |
| Variable costs at 80%       |     −₹8 crore |
| Contribution before rewards |     +₹2 crore |
| Cashback paid               |    −₹10 crore |
| **Change in contribution**  | **−₹8 crore** |

At that margin, the campaign needs **₹50 crore in extra sales** to cover ₹10 crore of rewards. That's ₹50 per assigned customer. Even the first week's ₹30 lift fell short.

For a real recommendation, I'd calculate contribution on each order. An extra ₹300 of detergent and an extra ₹300 of fresh fruit can have very different margins. I'd also reconcile the reward ledger with Finance to catch reversals, supplier funding or cashback already deducted from sales.

## 5. How I'd calculate this in SQL

The most consequential line in this query is the one that keeps customers who never placed an order. Starting with the orders table would quietly drop them.

Here's the PostgreSQL version. The campaign starts at midnight on 1 November in India. We use three tables.

- `campaign_assignment` has one row per campaign and customer. The two values of `arm` are `offer` and `holdout`.
- `orders` has one row per order, with the order timestamp and final merchandise sales in rupees after refunds. Cancelled orders contribute zero.
- `reward_ledger` has one row per ledger entry. Payouts are positive and reversals negative. Use a settled extract for this campaign, including credits posted after the offer expired.

First check that each customer appears exactly once in the assignment table. Then aggregate sales and rewards separately. Joining three orders to two reward entries on customer ID would give you six rows, a mistake I covered in [nine silent analytics traps](/posts/9-silent-traps-in-analytics/).

```sql
WITH cohort AS (
    SELECT customer_id, arm,
           TIMESTAMPTZ '2026-11-01 00:00:00+05:30' AS t0
    FROM campaign_assignment
    WHERE campaign_id = 'grocery_50'
),
sales AS (
    SELECT c.customer_id, c.arm,
           COALESCE(SUM(o.net_sales) FILTER (
               WHERE o.ordered_at < c.t0 + INTERVAL '168 hours'
           ), 0) AS first_week,
           COALESCE(SUM(o.net_sales), 0) AS full_period
    FROM cohort c
    LEFT JOIN orders o
      ON o.customer_id = c.customer_id
     AND o.ordered_at >= c.t0
     AND o.ordered_at < c.t0 + INTERVAL '672 hours'
    GROUP BY c.customer_id, c.arm
),
rewards AS (
    SELECT customer_id, SUM(amount) AS cashback
    FROM reward_ledger
    WHERE campaign_id = 'grocery_50'
    GROUP BY customer_id
),
per_customer AS (
    SELECT s.*, COALESCE(r.cashback, 0) AS paid
    FROM sales s
    LEFT JOIN rewards r USING (customer_id)
)
SELECT arm, COUNT(*) AS customers,
       AVG(first_week) AS week_1,
       AVG(full_period - first_week) AS weeks_2_to_4,
       AVG(full_period) AS sales_28d,
       AVG(paid) AS reward_cost,
       AVG(0.20 * full_period - paid) AS contribution,
       STDDEV_SAMP(0.20 * full_period - paid) AS contribution_sd
FROM per_customer
GROUP BY arm;
```

Read the averages as rupees per assigned customer. The offer group brings in ₹1,000 in sales, pays ₹10 in rewards on average and contributes ₹190. The holdout brings in ₹990, pays no rewards and contributes ₹198. That ₹8 gap per person reconciles to the ₹8 crore loss above.

**Why is the average reward ₹10 if we paid ₹50?** Only one in five people offered the deal earned it. That's a useful check on the denominator.

Before signing off, I'd verify the assignment counts, check that the holdout received no rewards and compare spending before launch. I'd also put an uncertainty range around the contribution difference. For independent customer assignments, the approximate standard error is the square root of the sum of each group's contribution variance divided by its customer count. Use the two `contribution_sd` values squared for those variances. The summary totals alone can't tell us how much spending varied across customers.

## 6. Who should get the next offer?

I'd decline a repeat of the blanket campaign. But before closing the budget discussion I'd ask for one more cut, based on when customers last shopped **before** the offer went out.

Suppose we randomized in the same 10:1 ratio within each group. Here's one possible breakdown of the 28-day result, using the same margin assumption.

| Last purchase    | Offered cashback | Extra sales | Rewards paid | Change in contribution |
| ---------------- | ---------------: | ----------: | -----------: | ---------------------: |
| Within 30 days   |          80 lakh |       ₹2 cr |        ₹9 cr |               −₹8.6 cr |
| Over 30 days ago |          20 lakh |       ₹8 cr |        ₹1 cr |               +₹0.6 cr |
| **Total**        |      **1 crore** |  **₹10 cr** |   **₹10 cr** |             **−₹8 cr** |

The recent shoppers collected 90% of the cashback. The people who hadn't ordered in over a month accounted for 80% of the estimated lift.

I'd use that as a reason to run a smaller test. Among customers who haven't bought in over 30 days, randomly compare no offer, ₹25 back and ₹50 back. Keep the minimum basket and message timing the same across the two offers. Decide in advance how much improvement in 28-day contribution per customer would justify another campaign, and size the test around that. If we found this group by exploring lots of possible cutoffs, I'd be especially careful to confirm the result on fresh customers.

There's a reason I'd start with people who've stopped shopping. Think back to that Sunday order. By the time you saw the ₹50 banner, you'd even chosen a delivery slot.

The next time someone asks me how much revenue the cashback campaign created, my answer would be **an estimated ₹10 crore over four weeks, at a cost of ₹8 crore in contribution**. That's enough information to make a very different decision from the one suggested by the ₹250 crore dashboard.
