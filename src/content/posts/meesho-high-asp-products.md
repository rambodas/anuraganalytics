---
author: Anurag Das
pubDatetime: 2026-12-25T11:00:00+05:30
modDatetime: 2026-12-25T13:49:00+05:30
title: "You’d Buy a ₹299 Strap on Meesho. What About the ₹5,000 Watch?"
thumbnail: ../../assets/images/high-asp-thumbnail.webp
ogImage: ../../assets/images/high-asp-social.jpg
slug: meesho-high-asp-products
difficulty: Easy
featured: true
draft: false
tags:
  - product-analytics
  - ecommerce
  - marketplaces
  - experimentation
  - sql
  - case-study
description: "How would you get a ₹300 shopper to buy a ₹5,000 watch? Work through a Meesho growth interview question and practise giving your answer out loud."
---

During an interview at Meesho, I was asked a question along these lines.

> A customer happily spends ₹300 on our app. When they want to spend ₹5,000 on electronics, they open Amazon or Flipkart. How would you get them to buy from us?

Take a minute. What would you say first?

I'd be tempted to suggest open-box delivery. Let customers inspect the product before accepting it. That should make them a little more comfortable spending ₹5,000, right?

Now imagine the interviewer asks, **“How do you know they even looked for the product on our app?”**

That's the part of this question I like. You can have a perfectly good idea and still be solving the wrong problem.

Here's how I'd buy myself a little thinking time in the interview.

> “Can I take smartwatches as an example? I'll clarify the goal, find out where we're losing buyers, pick a group to start with and design a small test. Then I'll explain how I'd decide whether to expand it.”

That gives both of us a plan for the next few minutes.

_The interview question is real. The follow-up questions, customer examples and numbers below are illustrative. They aren't Meesho's internal data._

## 1. What exactly are we trying to sell?

I'd start with one clarification.

> “Are we trying to get existing customers to buy their first expensive item, or are we trying to attract a new set of customers who already buy electronics elsewhere?”

Let's say the interviewer picks existing customers and adds that the business needs to make money on these orders.

That gives me a much smaller problem. **Can we get more of our regular customers to buy and keep their first ₹5,000 watch, profitably?**

Why be so specific? Say I buy ten ₹300 T-shirts in one order. My order value is ₹3,000. The average selling price (ASP) is still ₹300 per item. If I tell the interviewer I'll track average order value (AOV), I could hit my target without selling a single expensive product.

I'd track how many customers out of every 1,000 in our test buy a watch within 28 days and keep it past the return window. Then I'd check how much the business earns after costs.

## 2. Where did we lose the customer?

You buy the watch on Flipkart. A week later you open Meesho and order a spare strap for ₹299.

If I only had our order history, I'd see someone who's happy spending ₹299. I'd have no idea you spent ₹5,000 last week.

So I'd ask the interviewer for two pieces of information.

<span id="what-about-people-who-never-searched"></span>
<span id="8-how-do-we-get-onto-the-shoppers-shortlist"></span>

**Did customers consider us?** I'd speak to a sample of regular shoppers about their last electronics purchase. Which apps did they check? If we didn't make the list, why? Our search logs can't tell me about a purchase that started and ended somewhere else.

**What happened to the people who did look?** I'd take shoppers who searched for a specific watch model and check whether we had it in stock, could deliver to their PIN code and offered a competitive price after discounts.

![Three shoppers who bought no watch. One wanted a strap, one found an unavailable model and one left at checkout.](@/assets/images/high-asp-search.svg)

Suppose the interviewer says we have the right models at similar prices. Some regular customers didn't know we sold branded watches. Others found the watch but worried about receiving the wrong model.

Now I have two ideas worth testing. **Can we help customers discover the watches? Once they do, can we make that first purchase feel less risky?**

If we'd found that the watch was out of stock in half our PIN codes, I'd have taken that to the category team first.

## 3. Which customers would you pick first?

I'd start with people who've had a good experience with us and have shown some interest in the category.

Imagine you can show the watch to just one of these customers today.

- **Asha** has received 20 orders from us. Yesterday she searched for a replacement strap.
- **Neha** has received six orders from us. Yesterday she compared two smartwatch models on the app.

I'd pick Neha. Asha may already own the watch.

That's why I'd use past deliveries to identify repeat customers and recent browsing to understand what they might need. I'd also check that our delivery partner can offer inspections in their PIN codes.

For the pilot, I'd take shoppers with at least two successful deliveries in six months and no watch purchase on our app. I'd keep two lists. One for people like Neha who viewed a watch in the past month, and one for those who didn't. If we only test on Neha's list, we'll never learn whether we can get someone to consider us in the first place.

<span id="should-we-sell-them-something-cheaper-first"></span>

**What if ₹300 to ₹5,000 is too big a jump?**

In my original post, I suggested giving customers a stepping stone. For instance, do people who buy ₹300 running accessories go on to buy ₹1,200 branded sports earphones before their first smartwatch?

I'd check the order history for that sequence. If it's common, I'd try recommending the earphones first to some shoppers who haven't looked at watches yet. Others would see the watch directly. After 90 days, I'd compare first watch purchases across everyone assigned to each group. Selling more earphones alone wouldn't answer the interview question.

For someone like Neha, I'd go straight to the watch.

## 4. What could we test without building a new store?

I'd borrow one row on the existing home page and work with a few sellers and delivery partners. We can learn quite a bit before asking for a separate electronics store or a new delivery fleet.

I'd randomly divide each list into thirds. With 30,000 eligible shoppers in total, we'd have 10,000 in each group.

| Group | What changes for the shopper?                                                      |
| ----- | ---------------------------------------------------------------------------------- |
| A     | Nothing. They see their usual recommendations and can find watches through search. |
| B     | One row now shows three comparable branded watches side by side.                   |
| C     | Same row as B. Shoppers can also inspect the watch at delivery.                    |

I'd keep the models, prices, sellers and warranties the same. In C, we'd explain the inspection **before checkout**. At the door, the customer could check the model and look for damage before sharing the delivery code. If something was wrong, a trained support agent would handle the issue.

**Why three groups?** Imagine we only ran A and C. Sales went up. The delivery partner now wants ₹50 per booking. How would you know whether to pay it?

B gives you the answer. Compare B with A to see what the watch row added. Compare C with B to see what inspection added on top.

## 5. Which group would you back?

After 28 days, we wait for all orders to be delivered, cancelled or returned and for the return windows to close. Assume each shopper ordered at most one watch.

| Watch orders            |   A |   B |   C |
| ----------------------- | --: | --: | --: |
| Placed                  | 120 | 180 | 200 |
| Failed or returned      |  20 |  40 |  40 |
| Kept                    | 100 | 140 | 160 |
| Kept per 1,000 shoppers |  10 |  14 |  16 |

C looks promising. Shoppers kept 20 more watches than in B.

Now the interviewer tells you we earn ₹300 on each watch the customer keeps, after the usual costs. Failed orders cost the same in total in B and C. The partner charges ₹50 for **every booking** in C, even if the order fails.

Would you take the deal?

![The 20 extra watches earn ₹6,000. Inspection on 200 bookings costs ₹10,000. Group C earns ₹4,000 less than B.](@/assets/images/high-asp-inspection.svg)

We earned extra money on **20 watches** and paid for inspection on **200 bookings**. The most we could afford at this sales lift was ₹6,000 divided by 200, or **₹30 per booking**.

<span id="6-what-did-we-give-up-on-the-home-page"></span>

There's one last check before I recommend B. What used to sell in the space we gave to watches?

Suppose each failed order costs ₹100. B had 40 more kept watches than A, worth ₹12,000 to us. It also had 20 more failed orders, costing ₹2,000. That leaves ₹10,000 extra from watches.

Now suppose we earned ₹5,000 less from everything else. We've gained ₹5,000 across 10,000 shoppers, or **50 paise per shopper**.

I'd run a larger test of B against the usual feed before rolling it out. A few unusually large orders could easily affect a difference that small. I'd check how much earnings vary across shoppers and whether complaints or refund delays increased.

## What I'd tell the interviewer

Try answering the original question out loud before reading my version.

> “I'd start with repeat customers and one category, say smartwatches. First I'd check whether customers consider us when they buy a watch. For those who do, I'd check whether we can deliver the same model at a competitive price.
>
> If people don't know we sell it, I'd give watches a better spot on the home page. If they're worried about getting the wrong model, I'd offer inspection at delivery.
>
> I'd test the usual feed, the watch row alone and the row with inspection. I'd compare how many people buy and keep their first watch, and what we earn per customer across the app.
>
> With these results, I'd test the watch row more widely. I'd go back to the delivery partner with a number. At the lift we saw, we can afford ₹30 per booking. They're asking for ₹50.”

If you're practising for an interview, have a friend change just one fact. **The partner now wants ₹20 per booking. Does your recommendation change?**

<details class="callout" data-callout="tip">
<summary class="text-foreground cursor-pointer font-semibold">Check your answer</summary>

At ₹20, the partner charges ₹4,000 for 200 bookings. The extra watches earn ₹6,000. That puts C ₹2,000 ahead of B if everything else stays the same. I'd keep inspection in the next test and check whether that gain holds up with more customers.

</details>

<span id="7-how-id-calculate-this-in-sql"></span>

<details class="callout" data-callout="note">
<summary class="text-foreground cursor-pointer font-semibold">Optional follow-up · How would you calculate this in SQL?</summary>

Start with the shoppers assigned to the experiment. If you start with orders, everyone who bought nothing disappears and your rate per 1,000 shoppers will be wrong.

Here's a PostgreSQL query that starts with the assignment list. It uses two tables.

- `pilot` has one row per assigned shopper with their group and assignment time.
- `settled_orders` has one row per order, including failed orders. For this example each watch is a separate order. `is_pilot_watch` identifies the selected models. `contribution_inr` includes all variable costs, including inspection fees where applicable, and can be negative.

Both timestamps are `timestamptz`. Run this after every shopper's 28 days are over and every included order has a final outcome. Check that shopper IDs are unique in the pilot and order IDs are unique in the order table before joining.

```sql
WITH shopper AS (
    SELECT
        p.arm,
        p.shopper_id,
        COUNT(o.order_id) FILTER (
            WHERE o.is_pilot_watch AND o.kept
        ) AS watches_kept,
        COALESCE(SUM(o.contribution_inr) FILTER (
            WHERE o.is_pilot_watch
        ), 0) AS watch_margin,
        COALESCE(SUM(o.contribution_inr), 0) AS total_margin
    FROM pilot p
    LEFT JOIN settled_orders o
      ON o.shopper_id = p.shopper_id
     AND o.placed_at >= p.assigned_at
     AND o.placed_at < p.assigned_at + INTERVAL '672 hours'
    GROUP BY p.arm, p.shopper_id
)
SELECT
    arm,
    COUNT(*) AS assigned,
    1000.0 * COUNT(*) FILTER (WHERE watches_kept > 0)
        / COUNT(*) AS buyers_per_1000,
    SUM(watch_margin) AS watches_inr,
    SUM(total_margin - watch_margin) AS other_inr,
    AVG(total_margin) AS inr_per_shopper,
    STDDEV_SAMP(total_margin) AS shopper_sd
FROM shopper
GROUP BY arm
ORDER BY arm;
```

The 672 hours are 28 full days. The time conditions sit inside the join so a shopper with no orders still contributes a zero. Someone who kept two watches would count once as a buyer, with both orders included in contribution.

For this example, the query should return 10, 14 and 16 buyers per 1,000 shoppers in A, B and C respectively. Compare `inr_per_shopper` across groups to see what happened to earnings across the entire app.

</details>
