---
author: Anurag Das
pubDatetime: 2026-12-27T18:50:00+05:30
title: "Net GMV Fell 8%. How Would You Find the Root Cause?"
thumbnail: ../../assets/images/gmv-drop-cover.jpg
ogImage: ../../assets/images/gmv-drop-cover.jpg
slug: net-gmv-drop-root-cause-analysis
difficulty: Medium
featured: true
draft: false
tags:
  - product-analytics
  - ecommerce
  - case-study
  - sql
description: "Orders fell. So did average order value. Do we have two problems? Follow an ₹80 lakh drop from a weekly business review to one button on a shopper’s phone."
---

“People are placing fewer orders. And the ones who do order are spending less. Should we bring back ₹100 off orders over ₹1,500?”

You’re ten minutes into the weekly business review of an online marketplace. The category head has a point. Both numbers on the screen are down.

I’d hold off on the offer. There’s a very good chance we’ve misunderstood the second number.

## The interview question

> Our weekly Net GMV fell from ₹10 crore to ₹9.2 crore. You’re the analyst in the room. How would you find out what went wrong, and what would you ask the team to do today?

You can ask for any data you like. What’s the first table you’d want to see?

It’s tempting to say, “I’ll split it by city, category, new versus repeat customers, app version…” Suppose the first one comes back and says orders fell in Tier 2 cities. Would you now know whether to spend money on discounts?

I’d start by separating two questions. Which part of the business accounts for the ₹80 lakh gap? And what changed for a customer trying to place an order there?

That second question gets us to an **input we can control**. You can ask a team to grow sales by 8% and leave them wondering where to start. Ask them to get the 100 most popular products back in stock and they can get to work. Our job is to find the equivalent of that stock problem here.

_This is a fictional interview case. The figures and the incident are made up so you can reproduce the analysis._

## 1. Which inputs would have to change for GMV to fall?

First, I’d ask Finance how they get from gross merchandise value (GMV) to **Net GMV**. Here we take the value of merchandise ordered and subtract discounts, cancellations and returns. We exclude shipping and taxes. A fully cancelled order contributes ₹0 but still counts as an order placed.

There’s a small catch. A customer who ordered yesterday has had less time to return a product than someone who ordered a week ago. So we’ll compare two completed Monday–Sunday weeks in India, giving every order exactly seven days for adjustments. We’ll treat newer weeks as provisional.

I’d reconcile both totals with the order ledger and check that all seven days of traffic data arrived. Then I’d write down how a visit turns into money.

**Net GMV = sessions × order conversion rate × net value per order**

In this store, each session starts in one category and ends when the shopper places an order or leaves. That gives us at most one order per session. Conversion is the share of sessions that end in an order.

| Input                  |        Week 1 |         Week 2 |
| ---------------------- | ------------: | -------------: |
| Shopping sessions      |     10,00,000 |      10,00,000 |
| Sessions with an order |           10% |           9.6% |
| Orders placed          |      1,00,000 |         96,000 |
| Net value per order    |        ₹1,000 |        ₹958.33 |
| **Net GMV**            | **₹10 crore** | **₹9.2 crore** |

At the original average of ₹1,000, losing 4,000 orders explains ₹40 lakh. We’d still expect 96,000 orders to give us ₹9.6 crore. We got ₹9.2 crore.

So another ₹40 lakh shows up in the lower average.

This is where I’d pause in an interview. **Can the average bill fall even if the average bill in every single category stays the same?**

## 2. Which 4,000 orders are missing?

Imagine ten people in a queue at a supermarket. Two are buying mixer grinders and the other eight are buying groceries. The two with the mixers get tired of waiting and leave.

What happens to the average bill at that counter? It falls. Did anyone take anything out of their basket?

That’s why my first cut would be by category. I want to know how much the missing orders were worth.

| Category    | Week 1 orders | Week 2 orders | Net per order, both weeks |
| ----------- | ------------: | ------------: | ------------------------: |
| Grocery     |        50,000 |        50,000 |                      ₹480 |
| Fashion     |        30,000 |        30,000 |                    ₹1,200 |
| Electronics |        20,000 |        16,000 |                    ₹2,000 |

All 4,000 missing orders are in electronics. At ₹2,000 each, that’s **₹80 lakh**. There’s our entire gap.

The overall average fell because fewer of the orders were expensive ones. Analysts call this a **mix effect**. The ₹40 lakh we saw in the average is already inside that ₹80 lakh. Adding it again would overstate the loss.

Now I’d ask the electronics team whether the fall happened everywhere. Android app orders held at 6,000 and iOS at 4,000. On the mobile website, orders fell from 10,000 to 6,000.

![Electronics on mobile web fell from ₹2 crore to ₹1.2 crore. The rest of the business stayed at ₹8 crore.](@/assets/images/gmv-mix.svg)

Here’s a useful check on the scale. Mobile web electronics accounted for 20% of the store’s GMV. A 40% drop there takes 8% off the store total if everything else holds steady.

That’s why I rank segments by the **rupees they lost**. Even a 100% drop in a segment worth ₹2 lakh would leave ₹78 lakh unexplained.

## 3. Where did the shopper get stuck?

I’d pull up the mobile website on my phone and try buying a pair of earphones. I want to see what a shopper has to do between landing on the electronics page and placing the order.

Then I’d count how many sessions made it through each step, in order, counting a session once even if someone tapped three times.

| Electronics on mobile web |   Week 1 |   Week 2 |
| ------------------------- | -------: | -------: |
| Entered the store         | 1,00,000 | 1,00,000 |
| Viewed a product          |   50,000 |   50,000 |
| Added to cart             |   25,000 |   25,000 |
| Started checkout          |   12,500 |    7,500 |
| Placed an order           |   10,000 |    6,000 |

**Would you call the payments team first?** After all, 4,000 fewer orders made it through payment.

I’d call the team that owns the cart.

Of the people who started checkout, 80% placed an order in both weeks. The first change happens earlier. Out of every 100 carts, 50 used to reach checkout. Now only 30 do.

That’s a fall of **20 percentage points**, or **40% relative to the original 50%**.

### Does that one step explain enough money?

We have 5,000 fewer checkout starts. If those sessions had converted at the usual 80%, we’d have seen another 4,000 orders.

**5,000 × 80% × ₹2,000 = ₹80 lakh**

The size fits. We’ve just measured the same ₹80 lakh three ways, through the store totals, the category split and the checkout funnel. I wouldn’t promise the CEO we’ll recover ₹80 lakh. People who leave at the cart may be less willing to buy than those who carry on.

I’d ask the cart team to walk me through everything a customer can do on that screen. Change a PIN code. Check delivery charges. Apply a coupon.

One of those actions has a dashboard of its own. And according to that dashboard, everything is fine.

## 4. How can the promo dashboard still be green?

The offers team tells us, “We approved 90% of promo requests last week. We approved 90% this week as well.”

Here’s what I’d ask them. **If I tap Apply and nothing happens on my phone, do I show up in your report?**

We record a tap in the browser. Separately, the server records a request when it receives the code for validation. In this example each shopper tries once per session.

| Promo step                 | Week 1 | Week 2 |
| -------------------------- | -----: | -----: |
| Tapped Apply               | 10,000 | 10,000 |
| Request reached the server |  9,500 |  1,500 |
| Code approved              |  8,550 |  1,350 |
| Approved ÷ received        |    90% |    90% |

The team’s calculation is correct. Their report starts **after** the point where most shoppers are getting stuck.

![Of every 100 taps on Apply, 95 reached the server in week one and only 15 in week two.](@/assets/images/gmv-promo-reach.svg)

This is the **input metric** I want the cart team to own. When somebody taps Apply, how often does the request reach the server? A change in the discount budget won’t help a customer who can’t apply the code.

I’d make one more check before calling Engineering. Did the drop in checkout starts actually come from shoppers who tried a code?

- Of the 10,000 sessions with a tap, checkout starts fell from 6,000 to 1,000.
- Of the other 15,000 carts, 6,500 started checkout in each week.

That accounts for all 5,000 missing starts. It’s a strong lead. People who try coupons may also be more sensitive to price, so I’d still want to see the failure myself.

## 5. What would convince you it was the release?

Suppose Engineering finds a release on Monday morning, just before the drop. It changed how the mobile website displays bank offers on electronics.

I’d ask an engineer to try the same earphones, PIN code and valid coupon on the old and new versions. We’d keep the browser’s network panel open.

On the old version the discount appears. On the new one, the tap is recorded, then the page tries to read a bank offer that doesn’t exist for those earphones. The browser throws an error before it sends the code. The shopper can still check out at full price, provided they’re happy to give up the discount.

Now we can explain why only this slice moved. The native apps use different code. Grocery and fashion never load that bank offer.

**Would I wait for next week’s GMV report to act?** No. I’d ask Engineering to roll back the affected change, repeat the failed purchase and check live traffic.

### What I’d put on the weekly review

| What I’d watch                       | Who checks it and why                                                                              |
| ------------------------------------ | -------------------------------------------------------------------------------------------------- |
| Requests received per 100 Apply taps | Web Engineering checks that the fix works across browsers, back towards 95.                        |
| Checkout starts per 100 carts        | The cart team checks whether shoppers move on again, back towards 50.                              |
| Orders and Net GMV                   | Analytics checks whether orders recover and reconciles value once returns have had time to arrive. |

I’d watch the first two hourly during the fix, alongside the unaffected apps. I’d also check that ineligible codes are still being rejected. If requests recover but checkout stays at 30%, I’d reopen the investigation. We’ve fixed a real bug and still have a business problem.

### My answer in the room

> “I’d hold off on the extra discount. We’re down 4,000 electronics orders on mobile web, worth ₹80 lakh at the usual order value. That also explains why the average bill fell. We’ve reproduced a bug that stops some promo codes reaching the server. I’d roll back that change today and check whether people start checking out again.”

## Try the analysis in SQL

[Download the PostgreSQL exercise with the sample data and answers](/examples/gmv-drivers.sql). Run it in a fresh session. It creates temporary tables with fictional data for the weeks starting 30 November and 7 December 2026.

### Which segment contributed the most rupees?

Each row in `weekly_sales` represents one week, category and platform. Sorting by the rupee change keeps a tiny segment with a spectacular percentage drop from taking over the investigation.

```sql
WITH segments AS (
  SELECT category, platform,
    sum(net_gmv) FILTER (
      WHERE week_start = DATE '2026-11-30'
    ) AS prior_gmv,
    sum(net_gmv) FILTER (
      WHERE week_start = DATE '2026-12-07'
    ) AS current_gmv
  FROM weekly_sales
  WHERE week_start IN (DATE '2026-11-30', DATE '2026-12-07')
  GROUP BY category, platform
)
SELECT category, platform, prior_gmv, current_gmv,
       current_gmv - prior_gmv AS change_rs
FROM segments
ORDER BY change_rs, category, platform;
```

You should get electronics on mobile web first, down ₹80,00,000. The other eight rows show zero change. A missing week shows up as `NULL`. Check for incomplete data before treating it as zero sales.

### Which denominator would have alerted us?

`web_funnel` has one row per mobile web electronics session. These visits are already in the first table. In your own data, left join server events to browser taps by attempt ID, then roll up to one row per session and keep sessions without taps. An inner join would quietly remove the failed taps.

```sql
SELECT week_start,
  count(*) FILTER (WHERE cart) AS carts,
  count(*) FILTER (WHERE checkout) AS starts,
  count(*) FILTER (WHERE ordered) AS orders,
  count(*) FILTER (WHERE tapped) AS taps,
  count(*) FILTER (WHERE tapped AND received) AS requests,
  round(100.0 * count(*) FILTER (WHERE tapped AND received)
    / nullif(count(*) FILTER (WHERE tapped), 0), 1) AS reach_pct,
  round(100.0 * count(*) FILTER (WHERE received AND approved)
    / nullif(count(*) FILTER (WHERE received), 0), 1) AS approval_pct
FROM web_funnel
GROUP BY week_start
ORDER BY week_start;
```

You’ll see `reach_pct` fall from 95 to 15 while `approval_pct` stays at 90. The last query in the download lets you check the 5,000 missing checkout starts yourself.

Next time an interviewer tells you a metric looks healthy, ask them which customers could have had a bad experience without ever entering its denominator.
