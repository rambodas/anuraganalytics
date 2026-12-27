---
author: Anurag Das
pubDatetime: 2026-12-27T14:05:00+05:30
title: "We Launched Sponsored Search. How Do We Know If It’s Working?"
thumbnail: ../../assets/images/retail-media-atta-cover.jpg
ogImage: ../../assets/images/retail-media-atta-cover.jpg
slug: sponsored-search-retail-media-trap
difficulty: Medium
featured: true
draft: false
tags:
  - product-analytics
  - quick-commerce
  - ecommerce
  - experimentation
  - sql
description: "A grocery app earns ₹40,000 from sponsored search. Did the platform make more money? Did the brand sell more? Could shoppers still find what they wanted?"
---

I type “Pillsbury atta 5 kg” into a grocery app, tap the first result and buy it for ₹250.

Pillsbury pays the app ₹10 for that click. The campaign report credits the ad with a ₹250 sale.

There’s just one problem. I’ve bought the same pack every month for the last year. Before the ad went live, it was already the first result.

**What exactly did Pillsbury get for its ₹10?**

That’s the question I’d want you to keep in mind for this product analytics interview.

## The problem statement

> We’ve just launched sponsored search on our grocery app and website. Brands can now pay to appear at the top of search results. You’re the analyst for this launch. How would you measure success? What could go wrong, and how would you spot it in the data?

Let’s say we’ve piloted it in one category, atta, with one advertiser, Pillsbury. The VP wants to know whether to expand it to the rest of the store.

For the first review, the ads team brings three numbers.

- 1 lakh ad impressions
- 4,000 clicks
- ₹40,000 in ad revenue

That’s a 4% click-through rate and ₹10 per click. We’ve sold some advertising. Should we expand it?

_This is a fictional case. The brand names are familiar examples. All prices, customer behaviour and results are illustrative._

## 1. What would a successful launch look like?

Imagine you’re walking into that review. Three people are waiting for you.

The search PM asks, “Can people still find what they came for?”

The finance lead asks, “Once you include what happened to grocery orders, did we make any more money?”

The brand manager asks, “Did I sell any more atta?”

I’d put those three questions at the top of my analysis.

| Who        | What I’d measure                                        | What would worry me                                     |
| ---------- | ------------------------------------------------------- | ------------------------------------------------------- |
| Shopper    | Share of searches that lead to a relevant cart addition | More people give up or have to search again             |
| Platform   | Grocery contribution plus ad income, per shopper        | We lose more on baskets than we earn on clicks          |
| Advertiser | Extra sales caused by the campaign, per rupee spent     | We charge the brand for sales it would have made anyway |

Now we need one thing all three questions have in common. **What would these shoppers have done if we hadn’t shown the ad?**

### How I’d set up the pilot

At each shopper’s first eligible atta search, randomly assign them to one of two groups. Use the same customer ID on the app and website.

- **Control, 1 lakh shoppers.** Show the usual search results. The advertiser’s pack can still rank first for free.
- **Sponsored, 1 lakh shoppers.** Show one clearly labelled ad at the top. Remove any duplicate of that pack from the remaining results.

For this pilot we show the ad only on that first search. Both groups see the same prices and offers. We follow everyone for 24 hours, including people who close the app immediately.

Before seeing the results, we agree to pause expansion if search-to-cart falls by more than half a percentage point. That’s an example of a **guardrail**, a limit on the damage we’re willing to accept while we try to grow revenue.

**Data trap 1. Comparing this week with last week.** Suppose payday fell this week or the most popular 5 kg pack went out of stock last week. A change in orders could have very little to do with the launch. Running both groups at the same time gives us a much better comparison.

## 2. Shopper — did we make search worse?

Say I type “atta”. I might be happy to discover a new brand at 15% off.

Now suppose I’m shopping for someone who’s asked for “Aashirvaad atta 5 kg”. I’ve done most of the shopping in the search bar. All I need is the Add button. If the Pillsbury ad takes up the rest of my phone screen, I have to scroll to find the pack I asked for.

![On a small phone, an exact match that was visible immediately now needs a scroll because a competitor’s sponsored pack takes the first position.](@/assets/images/sponsored-search-placement.svg)

I’d count a search as successful if the shopper adds an atta product from those results within ten minutes. It can be a paid or a regular result. Since we’re looking at one search per shopper, the denominator is 1 lakh on each side.

| First eligible search   | No ads | With ads |
| ----------------------- | -----: | -------: |
| Shoppers who added atta | 40,000 |   38,800 |
| Search-to-cart rate     |    40% |    38.8% |

That’s a drop of **1.2 percentage points**, or **3% relative to the original rate**. It crosses our half-point limit.

Before blaming the ad, I’d look for evidence of what shoppers actually experienced.

- **Abandonment.** How many left search within two minutes without clicking, adding or trying another query?
- **Reformulation.** Did more people type “Pillsbury”, then “Pillsbury atta”, then “Pillsbury atta 5 kg” within two minutes?
- **Scrolling.** How many screens did shoppers travel before their first add? Check phones and desktops separately. A pack pushed below the fold on a phone might still be visible on a laptop.

**Data trap 2. Only looking at people who succeeded.** Suppose the people who used to scroll through four screens now give up. Average scrolling among buyers improves. Would you congratulate the search team?

## 3. Platform — did we make more money?

The ads team has a fair question. “We know fewer people added atta. Did we actually lose any grocery orders?”

Someone who couldn’t find their usual pack might still check out with milk, bread and eggs. Someone else might take the entire shopping list to another app.

That’s why I’d count **all completed baskets placed in the next 24 hours**, even baskets without atta. In this example each shopper places at most one order and buys at most one pack.

| Per 1 lakh shoppers                  |         No ads |       With ads |
| ------------------------------------ | -------------: | -------------: |
| Completed baskets                    |         20,000 |         19,200 |
| Grocery contribution at ₹60 a basket |     ₹12,00,000 |     ₹11,52,000 |
| Ad revenue                           |             ₹0 |        ₹40,000 |
| **Total contribution**               | **₹12,00,000** | **₹11,92,000** |

The ₹60 is what’s left from a basket after the cost of goods, discounts, picking, delivery and other variable costs. I’ve held it constant and assumed no extra ad serving costs to keep the arithmetic simple. On the job, I’d use actual margins and deduct those costs too.

![The pilot earned ₹40,000 from ads. The estimated loss of ₹48,000 from 800 fewer baskets left an ₹8,000 shortfall.](@/assets/images/sponsored-search-baskets.svg)

Here’s a useful shortcut for interviews. Divide ₹40,000 by ₹60. We can afford to lose **666 whole baskets**. The 667th wipes out the gain. We saw 800 fewer.

**Data trap 3. Treating basket value as lost earnings.** If the average bill is ₹500, it’s tempting to say we lost ₹4 lakh. That’s the change in sales value. The amount we need to compare with ad revenue is the ₹48,000 in lost contribution.

Our best estimate is a loss of 8 paise per shopper. There’s enough uncertainty that we could be slightly ahead financially. We already have a reason to stop expanding, though. Search failed the guardrail.

## 4. Advertiser — did the ad sell any extra atta?

Let’s answer the question we started with.

Of the 4,000 shoppers who clicked the ad, 1,600 bought the advertiser’s ₹250 pack within 24 hours. The campaign report credits those sales to the ad.

That’s ₹4 lakh of sales for ₹40,000 of spend. **Return on ad spend (ROAS) is 10×.**

If I were the brand manager, I’d ask you to add one more row to that report. How many packs did I sell in total, including purchases through regular search, a saved list or the reorder button?

| Advertiser’s pack               |    No ads |  With ads |
| ------------------------------- | --------: | --------: |
| Packs credited to ad clicks     |         0 |     1,600 |
| Packs sold through other routes |     8,000 |     6,560 |
| **All packs sold**              | **8,000** | **8,160** |

Take a second with that table. How many extra packs would you put in the campaign review?

The group that saw ads bought **160 more packs**. At ₹250 each, that’s ₹40,000 in estimated additional sales. Divide by the same ₹40,000 of spend and our **incremental ROAS is 1×**.

That’s the difference between the two questions.

- What did people buy after clicking the ad? ₹4 lakh.
- How much more did the brand sell because we ran the campaign? Our estimate is ₹40,000.

And ₹40,000 of extra sales doesn’t pay a ₹40,000 advertising bill. If the brand earns ₹50 per pack before ads, it needs **800 extra packs** to break even. We estimated 160.

**Data trap 4. Comparing clickers with non-clickers.** I clicked because I was already looking for that pack. Comparing me with someone who ignored it gives the ad credit for my shopping list. Keep everyone in their original group.

We can’t say precisely which purchases would have happened anyway. We can measure the net difference on our platform. [Google’s guide to conversion lift](https://support.google.com/google-ads/answer/14102450?hl=en) explains the same calculation.

## 5. What would I do on Monday morning?

I’d pause the wider rollout and bring one more table to the meeting. It uses the words people typed **before** the ad appeared.

| Original search      | Shoppers per group | Adds without ads | Adds with ads |     Change |
| -------------------- | -----------------: | ---------------: | ------------: | ---------: |
| Generic, like “atta” |             50,000 |           16,000 |        16,400 |       +400 |
| Named a brand        |             50,000 |           24,000 |        22,400 |     −1,600 |
| **Total**            |       **1,00,000** |       **40,000** |    **38,800** | **−1,200** |

We lost 1,200 adds overall. We lost 1,600 on branded searches alone. The generic searches gave us 400 back.

I’d look at the same split for the other two people in the room.

| Change with ads                      |  Generic |  Branded |
| ------------------------------------ | -------: | -------: |
| Completed baskets                    |     +150 |     −950 |
| Platform contribution, including ads | +₹29,000 | −₹37,000 |
| Advertiser’s packs sold              |     +300 |     −140 |

Now we have somewhere to start. On generic searches, more shoppers added atta, the platform earned more and the advertiser sold more packs.

**Would you launch on generic searches tomorrow?**

I’d still say no. The advertiser paid ₹20,000 for those generic clicks. At ₹50 per extra pack, the 300 additional packs earned it only ₹15,000. Even the promising half of the pilot leaves the brand ₹5,000 short on our estimates.

For the next test, I’d keep exact matches visible, especially for customers who repeatedly buy the same pack. I’d test relevant sponsored alternatives on generic searches at a lower price per click. With 2,000 clicks and ₹15,000 of extra margin, **₹7.50 per click** would have been the brand’s break-even price if behaviour stayed the same.

That’s a starting point for a fresh test. We picked this segment after seeing the results, and a different price could change who advertises. I’d also check 28-day repeat orders before expanding beyond atta.

### How I’d answer in an interview

> I’d keep a random group on the old search experience. Then I’d check whether people still find what they want, whether we earn more across ads and orders combined, and whether the brand sells enough extra units to justify the spend.
>
> In this pilot, the brand paid us ₹40,000 and our own dashboard said 10× ROAS. We still missed our search target, and the brand needed five times as many additional sales to break even. I’d go back to the advertiser with a smaller, cheaper test on generic searches.

## Try the analysis in PostgreSQL

[Get the sample data and runnable queries](/examples/sponsored-search.sql). Run the file in a fresh PostgreSQL session. It creates a temporary table called `search_test` with one row per shopper. The 0 or 1 columns tell us whether they added atta, placed an order, clicked the ad or bought the sponsor’s pack.

### Rebuild the launch report

```sql
SELECT arm, count(*) AS shoppers,
       round(100 * avg(cart), 2) AS cart_pct,
       sum(basket) AS baskets,
       sum(clicked) * 10 AS ad_revenue,
       sum(basket * 60 + clicked * 10) AS contribution
FROM search_test
GROUP BY arm
ORDER BY arm;
```

Each click earns ₹10. Each completed basket contributes ₹60. The two contribution totals should be ₹12,00,000 and ₹11,92,000.

### Find the problem in the original search terms

```sql
SELECT intent, arm,
       count(*) AS shoppers,
       sum(cart) AS adds,
       sum(basket) AS baskets,
       sum(brand_pack) AS all_brand_packs,
       sum(brand_pack * clicked) AS credited_packs,
       sum(clicked) * 10 AS spend
FROM search_test
GROUP BY intent, arm
ORDER BY intent, arm;
```

`brand_pack * clicked` equals 1 only when both happened. In this exercise the ad click always comes first. In real data, check event times and deduplicate billable clicks before joining them to purchases. Two clicks on one pack shouldn’t turn into two packs sold.

### How certain are we?

The bonus query uses the variation across independently assigned shoppers to calculate approximate 95% confidence intervals.

- The change in search-to-cart is between **−1.63 and −0.77 percentage points**. Even the optimistic end breaches our −0.5 point limit.
- Platform contribution could be **29 paise lower to 13 paise higher** per shopper. The ₹8,000 estimated loss is too uncertain to call definitive.
- The advertiser’s extra sales range from roughly **−₹0.20 to +₹1 per shopper**. With 40 paise of spend per shopper and a 20% margin, the brand needs ₹2 in extra sales per shopper to break even.

Try changing the price per click from ₹10 to ₹7.50 in the calculations. Which of the three people in the review still has exactly the same problem?
