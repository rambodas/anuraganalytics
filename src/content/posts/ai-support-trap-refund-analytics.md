---
author: Anurag Das
pubDatetime: 2026-12-27T13:50:00+05:30
title: "The AI Support Trap: Your Bot Closed 90% of Chats. Did It Solve My ₹800 Pizza Problem?"
thumbnail: ../../assets/images/pizza-refund-cover.jpg
ogImage: ../../assets/images/pizza-refund-cover.jpg
slug: ai-support-trap-refund-analytics
difficulty: Medium
featured: true
draft: false
tags:
  - product-analytics
  - foodtech
  - customer-retention
  - experimentation
  - sql
description: "An ₹800 pizza arrives burnt. Should the bot refund it? Use PostgreSQL and a 20,000-customer experiment to find out what a cheaper support chat really costs."
---

At 9 pm, I send your support bot a photo of the underside of my ₹800 pizza. It’s black.

The bot asks me to upload a photo.

I upload the same photo.

> I’m sorry. I’m unable to process a refund for this order. Is there anything else I can help you with?

Yes. The pizza.

I close the chat. At 9:12, I open another one. By 9:30, I’ve posted the photo on X, tagged your CEO and ordered dinner from somewhere else.

On Monday morning, the support team shares some good news. Their AI bot now handles 90% of first chats without a human agent. Each agent interaction costs ₹120.

My first chat is one of their success stories.

**If you were the analyst in that meeting, what would you ask to see next?**

I’d ask them to pull up the second chat. Same customer. Same order. Same photograph. How much did we spend trying to fix the one pizza?

_This is a fictional interview case about a food delivery app like Swiggy or Zomato. The dialogue, policies, costs and results are invented for the exercise._

## 1. Would you refund my ₹800?

A lot of us would ask for my order history. Fair enough.

It’s my first order.

Now what?

I can’t show you 50 successful deliveries. But you’ve delivered 20 other pizzas from that kitchen in the last two hours. Why don’t we look at those?

Three of those orders already have complaints about a burnt base. One customer has opened two chats. Another has uploaded a photograph that looks remarkably like mine.

Before you tell me the restaurant is at fault, change one number.

| Same two hours         | Kitchen A | Kitchen B |
| ---------------------- | --------: | --------: |
| Other pizzas delivered |        20 |       300 |
| Orders reported burnt  |         3 |         3 |
| Share reported burnt   |       15% |        1% |

Would you send the same alert to both kitchens?

I’d want to know what a normal Friday evening looks like for each outlet. Three complaints at a kitchen that usually gets one in a hundred deliveries would get my attention. I’d also check whether the pizzas came from the same oven or were made around the same time.

There are two decisions here, and **the customer shouldn’t have to wait for both**.

**What do we owe the customer?** Suppose the photo clearly shows an inedible pizza, it matches the order and we haven’t already issued a refund. Under our policy, I’d offer a full ₹800 refund or a replacement. At 9 pm, I’d quite like to be asked which one I prefer.

**Who pays for it?** I’d flag the outlet for review. Three reports are a reason to investigate. We still need to establish what went wrong and check the partner agreement before charging the restaurant.

And if mine were the first burnt pizza of the evening? The photo still deserves the same review. Someone always gets the first bad order.

### What could the bot have known at 9 pm?

Here’s the PostgreSQL I’d use to reconstruct the decision. [The runnable script includes both examples, sample data and confidence intervals](/examples/pizza-refund.sql).

In this example, each delivery contains one pizza. `deliveries` has one row per delivered order. `reports` has one row per complaint submission, so the same order can appear several times. I’m order 999 at kitchen 7.

```sql
WITH recent AS (
  SELECT d.order_id,
         EXISTS (
           SELECT 1 FROM reports r
           WHERE r.order_id = d.order_id
             AND r.reason = 'burnt'
             AND r.received_at < t.cutoff
         ) AS reported
  FROM deliveries d
  CROSS JOIN (
    SELECT timestamptz '2026-12-18 21:00+05:30' AS cutoff
  ) t
  WHERE d.kitchen = 7 AND d.order_id <> 999
    AND d.delivered_at >= t.cutoff - interval '2 hours'
    AND d.delivered_at < t.cutoff
)
SELECT count(*) AS delivered,
       count(*) FILTER (WHERE reported) AS burnt,
       round(100 * avg(reported::int), 1) AS pct
FROM recent;
```

| Other orders delivered | Reported burnt | Report rate |
| ---------------------: | -------------: | ----------: |
|                     20 |              3 |         15% |

Two details matter more than the syntax.

First, `EXISTS` asks whether an order has at least one matching report. Ten angry messages about the same pizza count once.

Second, if another customer uploads a photo at 9:10, we can use it to reopen my case. We can’t use it to argue that the bot should have known at 9. That’s **data leakage**. It makes a decision look much easier in a spreadsheet the next morning.

This is a live complaint rate. People who received their order at 8:59 have barely opened the box. For a fair comparison, I’d reconstruct earlier Fridays at the same time with a similar mix of delivery ages. For the final quality report, I’d give every order the same amount of time to attract a complaint.

## 2. What if this is my third refund request this week?

Let’s change my history. I’ve been ordering from you for three years without a problem. This week I’ve complained on Monday, Wednesday and Friday.

What’s the first thing you’d check?

I’d pull the three order IDs.

If they’re identical, you’ve learnt something about your support process. I’ve been chasing you since Monday.

If they’re different, I’d look at the restaurants and the reasons. Three leaking lunch boxes from the same outlet tell a very different story from three claims about missing items from three unrelated restaurants.

Here’s one way I’d introduce **staggered friction**. Each additional step has to answer a question we can’t already answer.

| What happened                                                              | What I’d do                                                                                       |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Monday. A clear photo shows a crushed pizza.                               | Resolve it immediately under the refund policy.                                                   |
| Wednesday. A drink is missing from another order.                          | Check the itemised bill and packing record. Ask which item is missing if we don’t know.           |
| Friday. A third distinct order has a complaint and the evidence conflicts. | Hand the case to a person with the previous decisions, photos and order details already attached. |

I’d love to know how I’m supposed to photograph a missing Coke.

That’s why I’d use the number of distinct orders with complaints in the past seven days to decide **what to check next**. I’d also look at how many orders I placed. Three complaints in three orders and three in 21 deserve different questions. Neither ratio settles this particular claim.

### What would I actually give the AI to do?

Read the conversation, identify the item, look up the order, find related reports and summarise any conflicting evidence. Let a policy check verify eligibility, the amount and whether a refund has already gone through. If the evidence is unclear, give the customer a way to reach a person without starting over.

I’d judge the handoff by opening the agent’s screen. If the first thing the agent has to type is “Could you share the photograph again?”, we’ve learnt very little from the first chat.

## 3. Which support team would you hire?

Back to Monday’s meeting. The team has run a test with 20,000 customers who reported a problem with a food order.

At each customer’s first eligible complaint, we randomly assigned them to one of two support flows. They kept that assignment across channels. Both groups had the same refund rights and access to appeal.

- **Standard** used the usual scripted questions.
- **Context** checked existing evidence and related orders first, then handed uncertain cases to an agent earlier.

We counted each customer once and linked every contact about that first disputed order for 30 days, including phone calls and social escalations. We completed the audit and settled all cases in this example within that window.

| First contact                             | Standard | Context |
| ----------------------------------------- | -------: | ------: |
| Customers                                 |   10,000 |  10,000 |
| Reached a human in the first chat         |    1,000 |   3,000 |
| Handled without a human in the first chat |      90% |     70% |

At ₹120 per agent interaction, Standard appears to have saved us **₹2.4 lakh**. Before you read on, how many extra calls would wipe out that saving?

![In each group of 10,000 customers, Standard used 1,000 initial and 2,500 later agent contacts. Context used 3,000 initial and 500 later contacts. Both totalled 3,500.](@/assets/images/pizza-support-contacts.svg)

Exactly 2,000. That’s what happened here.

Both groups used 3,500 agent contacts. At ₹120 each, that’s ₹4.2 lakh. Add ₹4 per customer for automation across the case and we spent **₹46 per customer in both groups**.

In a real review, I’d get actual handling minutes, channel costs and AI usage. A ten-minute escalation can cost more than a quick handoff. I’d also check how much staffing expense we could actually remove.

And the customers who never contacted us again? Some had dinner replaced. Some gave up. We still need a way to tell them apart.

## 4. Did we solve the problem, and did it pay?

I’d ask reviewers to check a random sample of 500 cases from each side, without telling them which group handled each case. Include customers who went quiet. Check the evidence against the same policy, confirm that promised refunds actually arrived and follow up with a sample of customers. Leave cases we can’t verify marked unknown.

Suppose the reviewers find 40 cases on Standard where a customer was owed a remedy and didn’t get one, versus 15 on Context. That’s **8% versus 3% of all cases sampled**. I’d correct those mistakes immediately and include the corrections in our final costs. I’d separately track unsupported payouts, unknown cases and how long it took customers to get their money or food.

I’d show those rates for first-time customers too. A policy that works beautifully for regulars could still be turning away the people who have the least reason to give us a second chance.

### The number I’d take to Finance

For this exercise, I’m calling the following measure **90-day net financial value**, or NFV, per customer who entered the test.

> Contribution from their next 90 days of orders, less the platform’s share of the original refund and all support costs for that complaint.

We start the clock at assignment. We use NFV to compare policies. Whether I’m owed a refund shouldn’t depend on how profitable I am. The original pizza’s sale and fulfilment costs happened before the test. Future contribution already deducts delivery, discounts, refunds and support on later orders. Customers who never order again contribute zero from future orders and still carry the cost of their complaint.

| Per assigned customer        | Standard |  Context |
| ---------------------------- | -------: | -------: |
| Ordered again within 90 days |      50% |      55% |
| Future contribution          |     ₹300 |     ₹350 |
| Platform-funded refund       |     ₹160 |     ₹200 |
| Support cost                 |      ₹46 |      ₹46 |
| **90-day NFV**               |  **₹94** | **₹104** |

Where did ₹160 come from? In this simplified example, Standard issued 2,000 full ₹800 refunds across 10,000 customers. Context issued 2,500. The platform funded them in full.

Context spent an extra ₹40 per customer on refunds and earned an extra ₹50 from later orders. **We’re ahead by ₹10 per customer, or ₹1 lakh across 10,000 customers.**

Would you put that ₹1 lakh in next quarter’s savings plan?

### How sure are we about the ₹10?

Here’s the second query. The `cases` table has one row per assigned customer after 90 days. `first_agent` and `returned` are 0 or 1. `later_contacts` counts subsequent human interactions about that same order. All amounts are in rupees.

```sql
WITH scored AS (
  SELECT *,
         4 + 120 * (first_agent + later_contacts) AS help_rs
  FROM cases
)
SELECT arm, count(*) AS customers,
       sum(first_agent) AS initial, sum(later_contacts) AS later,
       round(100 * avg(returned), 1) AS repeat_pct,
       avg(help_rs) AS support, avg(refund_rs) AS refunds,
       avg(future_rs) AS future,
       avg(future_rs - refund_rs - help_rs) AS nfv,
       round(stddev_samp(future_rs - refund_rs - help_rs), 2) AS sd
FROM scored
GROUP BY arm
ORDER BY arm DESC;
```

The last column measures how much individual outcomes vary. On Standard, the standard deviation of NFV is ₹525.33. On Context, it’s ₹557.66. Some customers disappear after a full refund. Others come back every weekend.

Here’s the maths for two independently randomised groups of 10,000 customers each.

```text
Standard error = √(525.33² / 10000 + 557.66² / 10000)
               ≈ ₹7.66

Approximate 95% interval = ₹10 ± 1.96 × ₹7.66
                         ≈ −₹5 to +₹25 per customer
```

The repeat order rate rose by 5 percentage points. Its 95% interval runs from about 3.6 to 6.4 points. The financial result is less certain. **We have good evidence that more customers came back. We could still be losing money on the change.**

That’s why I wouldn’t book the ₹1 lakh yet. Before expanding, I’d check for outstanding claims, make sure one group didn’t slow the other down in a shared agent queue and agree with Finance how big a loss we can tolerate while improving service.

One last trap. We randomised the support experience. We didn’t randomly give people ₹800. We can’t conclude that refunding any particular customer will make them come back.

## 5. Who’s actually costing us money?

Imagine I order lunch from the same place every day. Over a month, my orders generate ₹600 after delivery and other variable costs, before refunds and support. Three leaking containers cost the platform ₹750 in refunds and ₹120 in support.

My NFV for the month is **minus ₹270**. Someone suggests putting me on a watchlist.

Now you find 29 other customers with the same problem at the same outlet.

I’d take the conversation to the restaurant team. Pull the affected items, packaging batches and delivery routes. Check photos and compare leakage reports per 1,000 delivered orders with similar outlets. If the lid is the issue, try a better lid.

### What’s a better lid worth?

Suppose the outlet ships 1,000 bowls a week. A better lid costs ₹3 extra per bowl. Each leak costs an average of ₹250 in refunds and support combined.

That’s ₹3,000 a week. **How many leaks does the new lid have to prevent?**

Twelve to break even. Thirteen to come out ahead.

If we go from 30 leaks to 10, we avoid ₹5,000 of costs and spend ₹3,000 on lids. The platform saves ₹2,000 a week if it pays for the lids and bears those costs. If the restaurant pays for the lids while the app gets the savings, I’d come prepared to discuss who funds the change.

I’d test both approved options on comparable orders across the same shifts, then check reports after the same follow-up period. If one option is already known to be unsafe, take it out of use immediately.

For the outlet’s overall economics, start with the commission and fees we keep. Deduct the costs the platform bears, including fulfilment, refunds and support. The same refund shows up when we look at the customer and when we look at the restaurant. Count it only once in the company total.

I’d consider pausing a consistently poor outlet after verifying the cause and checking whether a fix worked. I wouldn’t charge it the lifetime value of every customer who stopped ordering after a complaint.

## How I’d answer in an interview

> I’d start with the order ID. Did we resolve one complaint, or did we make the customer open three chats? For a new customer, I’d check what else happened at the kitchen. For a regular with three complaints, I’d check whether those were even three different orders.
>
> I’d fix clear mistakes straight away. Then I’d test whether using that context gets more customers a fair resolution, what it costs across every channel and whether they come back. In this example, I’d expand the new flow in stages, keep auditing both missed refunds and incorrect payouts, and leave the projected savings out of the forecast for now.

Go back to my first chat. Imagine the bot had replied, “I can see the burnt base in your photo. Would you like the ₹800 back or another pizza?”

I pick the refund. The money arrives. I close the chat.

**Both versions get exactly the same score on Monday’s dashboard.**
