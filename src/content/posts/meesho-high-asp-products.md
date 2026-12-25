---
author: Anurag Das
pubDatetime: 2026-12-25T11:00:00+05:30
title: "You’d Buy a ₹299 Strap on Meesho. What About the ₹5,000 Watch?"
thumbnail: ../../assets/images/high-asp-thumbnail.webp
ogImage: ../../assets/images/high-asp-social.jpg
slug: meesho-high-asp-products
featured: true
draft: false
tags:
  - product-analytics
  - ecommerce
  - marketplaces
  - experimentation
  - sql
  - case-study
description: "A Meesho interview question about high-ASP products. Would you give smartwatches a better spot in the app, offer open-box delivery or spend the money elsewhere?"
---

You buy a smartwatch on Flipkart for ₹5,000. A week later you want a second strap. You open Meesho, find one for ₹299 and place the order.

Here's the bit I'm curious about. **Did you even check the price of the watch on Meesho?**

During an interview at Meesho, I was asked a question along these lines. How would we get customers to buy higher-priced products on the platform when they tend to think of Amazon or Flipkart for those purchases?

I wrote a short LinkedIn post about this a while ago. I suggested picking a group of loyal customers, giving electronics a better spot in the app and letting people inspect the package at the doorstep.

Looking back, there's a question I'd ask myself before recommending any of that.

If you never opened Meesho while shopping for the watch, how would you know we offered open-box delivery?

_The interview question is real. The marketplace, numbers, policies and experiment below are hypothetical. I don't have Meesho's internal data._

## 1. What exactly are we trying to sell?

Say you handle analytics for a marketplace where the average order is ₹300. Your category team wants to sell electronics priced between ₹3,000 and ₹10,000. You have enough budget to try this in a few PIN codes with existing sellers and delivery partners.

Would you start with a sale, a new electronics section or better delivery?

Before picking one, I'd sort out a small but important detail about the target.

Suppose I buy ten ₹300 T-shirts in a single order. You've got a ₹3,000 order, but the **average selling price (ASP)** is still ₹300 per item. If you're tracking **average order value (AOV)**, my basket looks like a success. You still have no idea whether I'd buy a single ₹3,000 item from you.

Even ASP can go up if we simply sell fewer cheap items.

So I'd start with one category, smartwatches, and ask two questions.

- Out of every 1,000 eligible shoppers, how many buy a ₹3,000–₹10,000 watch and keep it past the return window?
- After paying for delivery, returns and support, how much more money does the **whole marketplace** make per eligible shopper?

## 2. Where did we lose the customer?

Imagine pulling up the search history of three shoppers. All three bought something on the app last month. None bought a watch.

![Three shopping journeys. A watch strap search tells us little about demand for a watch. An unavailable model suggests a supply problem. An abandoned checkout needs follow-up.](@/assets/images/high-asp-search.svg)

The first shopper is the one I'd be most careful with. A search for “smartwatch strap” could mean someone has just bought a watch somewhere else. Our recommendation engine might be about to show them the one thing they no longer need.

I'd start with searches that mention an exact model. For each shopper's first such search in a month, I'd check what we could actually sell them **at the time of the search**.

Suppose 10,000 people searched for a particular watch.

| What we could offer                                    | Shoppers |
| ------------------------------------------------------ | -------: |
| We didn't list that exact model                        |    3,000 |
| We listed it but couldn't deliver it to their PIN code |    2,000 |
| They could order it                                    |    5,000 |

If 200 people bought that model within seven days, is conversion 2% or 4%?

Both figures are useful. The category head sees 200 buyers among the 10,000 people who searched. The team working on the product page sees 200 out of 5,000 shoppers who could actually order. **Half the people in this example couldn't buy the watch even if they trusted us completely.**

I'd give the buying team a list of the most frequently requested missing models by PIN code. I'd also check whether shoppers bought a different watch before treating every missing model as a lost sale. I've covered that exercise in more detail in [how to investigate searches that return no results](/posts/zero-result-search-unmet-demand-sql-ai/).

### What about people who never searched?

They won't turn up in that table. And an abandoned cart can't tell me if someone bought on Amazon, walked into a shop or decided to wait for payday.

I'd invite a random sample of active shoppers, including people who never searched for electronics, to talk about the last electronic item they bought. I'd ask where they first looked, which apps they compared and where they finally paid. Then I'd ask what made them rule each option out.

Someone who says “I didn't know you sold it” needs a different response from someone who says “Your price was ₹400 higher after the bank offer.” I'd compare the same model, variant, delivered price, warranty and arrival date before spending money on a new delivery service.

There's also a useful follow-up for anyone worried about getting a faulty watch.

> Are you worried about opening the box and finding the wrong watch, or about the watch refusing to charge three weeks later?

An inspection at the door can help with the first problem. For the second, I'd want to know who honours the warranty and how I can reach them.

## 3. Which customers would you pick first?

In my earlier post, I suggested starting with shoppers who had more than 15 successful deliveries and a return rate below 2%.

Try applying that rule to someone with 16 deliveries. They returned one shirt because it didn't fit. That's a 6.25% return rate. Would you really rule them out as a potential watch buyer?

I'd keep the idea of starting with repeat shoppers. I'd drop that cutoff.

For this pilot, I'd pick shoppers with at least two completed purchases in the last six months, no previous watch purchase on our app and a delivery PIN code where we can honour both the normal and open-box options. We'd check all of this before assigning anyone to a group.

I'd include shoppers with and without recent watch searches and randomise separately within those two groups. That way we can check if we're introducing people to a category or helping someone who was already comparing models. We'd still only learn about repeat shoppers in the areas we serve.

### Should we sell them something cheaper first?

I still like the idea of finding an intermediate purchase. Say people who buy ₹400 worth of makeup often go on to buy a ₹1,200 branded skincare kit. Does buying the kit make them more willing to spend ₹3,000 on a hair dryer?

I'd take customers who first bought makeup at least 90 days ago and split them into two groups. Who bought the kit in the first 30 days? Who didn't? For each group, I'd calculate the percentage who bought a hair dryer between day 31 and day 90. That gives everyone the same amount of time.

Even if the kit buyers are twice as likely to buy the dryer, they may simply spend more on beauty products to begin with. I'd test a kit recommendation against a direct dryer recommendation and the usual feed. Compare everyone assigned, including people who ignore the kit.

For the watch, we already have people typing in the model number. I'd be reluctant to make them buy a strap first.

## 4. What could we test without building a new store?

I'd borrow one row on the home page. The team normally uses it to recommend products based on what you've browsed. We can use the same space to show three watches side by side, so you can compare them without scrolling past a ₹99 T-shirt.

Here's how I'd divide 30,000 eligible shoppers at random. Each person stays in the same group across visits.

| Group | What 10,000 shoppers see                                                |
| ----- | ----------------------------------------------------------------------- |
| A     | Their usual home page. Watches are still available through search.      |
| B     | A row of watches replaces the usual recommendations. Standard delivery. |
| C     | The same row, plus an offer to inspect the watch at delivery.           |

B versus A tells us what happens when we give watches that space. C versus B tells us what we gain by adding the inspection offer to that row. Keep the models, sellers, prices and warranty terms identical across groups.

In C, we'd explain before checkout that the customer can check the model and look for visible damage before confirming acceptance with a one-time code. We'd train the partner on what to do if the customer refuses the box, and make sure support can resolve a dispute. I'd run a handful of trial deliveries first. Imagine being told you can open the box and then having the delivery agent insist on the code first.

I'd track orders placed over 28 days from assignment, then wait for delivery, returns and refunds to settle. We'd count people who never open the app again. Dropping them would change the question to how well the idea worked among people who came back.

## 5. Which group would you back?

Here's what came back from the pilot. To keep the arithmetic simple, each watch costs ₹5,000 and nobody orders more than one.

| Watch orders                   | A · Usual | B · Row | C · Row + inspection |
| ------------------------------ | --------: | ------: | -------------------: |
| Placed                         |       120 |     180 |                  200 |
| Cancelled, refused or returned |        20 |      40 |                   40 |
| Kept                           |       100 |     140 |                  160 |
| Kept per 1,000 shoppers        |        10 |      14 |                   16 |

If you picked C, I can see why. Customers kept 20 more watches than in B. That's an extra ₹1 lakh worth of watches.

How much of that ₹1 lakh belongs to the marketplace?

Suppose the marketplace keeps ₹300 per successful sale after paying the usual variable costs. Each unsuccessful order costs us ₹100 on average. The partner charges an extra ₹50 for **every order booked under the inspection service**, including failed orders.

Take a minute and work out how much we could afford to pay the partner per booking.

![Comparing C with B. Twenty more kept watches add ₹6,000. Inspection on all 200 bookings costs ₹10,000. The marketplace ends up ₹4,000 behind.](@/assets/images/high-asp-inspection.svg)

The two groups had the same number of failed orders. So the extra 20 sales give us ₹6,000 to spend across 200 bookings. **₹30 per booking is the break-even price** at the observed lift.

Now suppose the partner won't budge on the ₹50 fee. We still have the same 200 bookings. Each failed order we turn into a kept watch earns ₹300 and saves us ₹100.

So here's a slightly trickier question. **How many of C's 40 failed orders would we have to rescue to catch up with B?**

Ten. That's ₹4,000 divided by ₹400. If those failures are mostly cancellations before dispatch, I'd investigate cancellations before negotiating faster doorstep inspections.

## 6. What did we give up on the home page?

Remember the row we borrowed? It used to sell other products.

In A, the watches earned us ₹28,000 after costs. That's 100 kept watches at ₹300 each, less ₹100 each for the 20 failed orders. Other products contributed ₹2,00,000.

Divide each amount by the 10,000 people in the group and do the same for B and C. Here's the 28-day contribution per assigned shopper.

| Source      |          A |          B |          C |
| ----------- | ---------: | ---------: | ---------: |
| Watches     |      ₹2.80 |      ₹3.80 |      ₹3.40 |
| Other items |     ₹20.00 |     ₹19.50 |     ₹19.50 |
| **Total**   | **₹22.80** | **₹23.30** | **₹22.90** |

B earned an extra ₹1 per shopper from watches, or ₹10,000 across the group. Half of that gain disappeared elsewhere in the business. I'd check which products lost sales, especially the ones that normally occupied that row. The totals alone can't tell us why they fell.

B now looks like our best bet. Would I ask for a nationwide rollout on the strength of an extra 50 paise per shopper?

Suppose the standard deviation of total contribution across shoppers is ₹60 in each group. That's a measure of how much individual results vary. With 10,000 independent shoppers per group, the standard error of the B minus A difference is about ₹0.85. You can get it by multiplying ₹60 by the square root of (1/10,000 + 1/10,000).

An approximate 95% interval for that comparison runs from **a loss of ₹1.16 to a gain of ₹2.16 per shopper**. Even before accounting for the fact that we picked the best of three groups, there's plenty of room for a loss.

I'd treat the ₹30 break-even estimate as a negotiating target based on this pilot. I wouldn't sign a contract on the assumption that the next 10,000 shoppers will behave exactly the same way.

## 7. How I'd calculate this in SQL

The easiest way to get the wrong answer is to start with watch orders. You'd lose the shoppers who bought only the products we displaced, along with everyone who bought nothing.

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

If you want to practise the same calculation with a different decision, try [working out how much revenue a ₹10 crore cashback campaign created](/posts/cashback-incrementality-holdout-sql/).

## 8. How do we get onto the shopper's shortlist?

There's a limit to what a home page can do. If I open the app every Sunday to browse clothes, I might see the watches and remember them later. If I only open it when I need a strap, you're already a week late.

I'd try one more experiment with repeat customers who've opted in to promotional messages. Take a message we already plan to send and randomly split the audience three ways.

- Send the usual recommendations.
- Replace them with a specific watch, its delivered price and who covers the warranty.
- Send nothing that day.

Why keep the usual message? Because it might have sold a perfectly good kurta. Why keep a silent group? Because some customers would have shopped anyway.

I'd look at how many people in each group search for a watch **on a later visit without tapping the message**, then follow kept purchases and total contribution per assigned shopper. I'd check opt-outs too. A later search gives me a clue that the idea stuck. It still doesn't tell me which app they opened first.

For that, I'd go back to the interviews. If people now mention us as one of the places they checked, but consistently buy elsewhere for a better price, I'd take those exact models and offers to the category team. Sending more reminders about the same uncompetitive deal won't help.

## What I'd tell the interviewer

I'd start with one watch model people already search for and find out how often we can actually deliver it at a competitive price. In PIN codes where we can, I'd give a small selection of watches a better spot on the home page.

In this pilot, **I'd fund a larger test of the watch row with standard delivery**. I'd keep the usual feed as the control and size the test around the smallest gain per shopper that would cover the ongoing cost of running the category. I'd also watch complaints, refund delays and on-time delivery for ordinary orders. If stock runs out or inspections hold up other deliveries, shoppers in the control group could feel it too.

I'd revisit open-box delivery if the partner can bring the fee below ₹30 or we find a credible way to prevent enough failed orders. I'd want fresh evidence before extending the same offer to phones or appliances.

And I'd go back to the person who bought the ₹299 strap. There's one question I'd love to ask them.

**When you bought the watch last week, which app did you open first?**
