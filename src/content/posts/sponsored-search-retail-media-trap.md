---
author: Anurag Das
pubDatetime: 2026-12-27T14:05:00+05:30
title: "Sponsored Search Revenue Grew 40%. Why Did Fewer Shoppers Add to Cart?"
thumbnail: ../../assets/images/retail-media-atta-cover.jpg
ogImage: ../../assets/images/retail-media-atta-cover.jpg
slug: sponsored-search-retail-media-trap
difficulty: Hard
featured: true
draft: false
tags:
  - product-analytics
  - quick-commerce
  - ecommerce
  - experimentation
  - sql
description: "Would you sell the first search result to a competitor? Two experiments, a grocery basket and some SQL reveal who actually benefits from sponsored search."
---

I’m about to place a grocery order when a message pops up on my phone.

“Get atta.”

I open a grocery app, type “atta” and see a sponsored listing for Aashirvaad at 15% off. Sounds good. Add to cart.

Now change the message slightly.

“Get the 5 kg pack of Pillsbury atta. Same one as last time.”

I type “Pillsbury atta 5 kg”. The first result is Aashirvaad at 15% off. The second is another brand. Where’s the one I ordered last month?

Same shopper. Same offer. This time the ad is getting in my way.

Now imagine you’re the product analyst at a quick-commerce company. A new VP wants to grow the advertising business. The team tests a second sponsored result at the top of search, and the ads team opens the monthly business review with a slide everyone likes.

> Sponsored search revenue is up 40%.

Then the search team presents.

> Search-to-cart conversion is down 3%.

The VP turns to you. **“Do we keep the second slot?”**

I’d give you a minute to think about it. Which number would you ask for first?

_This is a hypothetical interview case. Think of a grocery app like Blinkit or Zepto, or the search results on an e-commerce website. The messages, offers, auctions, experiments and financials are fictional._

## 1. How many baskets can we afford to lose?

I’d ask for the two actual conversion rates. A 3% drop from 40% could mean somebody’s looking at 38.8%. It could also mean the person presenting the slide meant 37%. Those are very different meetings.

Here’s the experiment behind the slides. When someone first searched for atta, we randomly assigned them to see either one or two sponsored slots. Their version stayed the same across the app and website. We had 1 lakh shoppers in each group.

Before the test we agreed that a drop of more than half a percentage point in search-to-cart would be unacceptable.

We count the first eligible search per shopper. A success means they added an atta product from those results within ten minutes, whether they found it through a paid listing or a regular one.

| Per 1 lakh shoppers                       |  One slot | Two slots |
| ----------------------------------------- | --------: | --------: |
| Search ad revenue on that first search    | ₹1,00,000 | ₹1,40,000 |
| Shoppers who added atta                   |    40,000 |    38,800 |
| Search-to-cart rate                       |       40% |     38.8% |
| Completed grocery baskets within 24 hours |    20,000 |    19,200 |

So we lost 1.2 percentage points, or 3% relative to where we started. That’s 1,200 fewer people adding atta. We also saw 800 fewer completed baskets across the app and website.

**Please don’t multiply those 1,200 missing adds by the price of atta.** Some shoppers would never have checked out. Others may have bought milk, bread and eggs anyway. That’s why the last row counts all completed baskets, even ones without atta.

Suppose an average ₹500 basket leaves us ₹60 after merchandise, picking, delivery, discounts and other variable costs. For this exercise every completed basket contributes ₹60, and serving the extra ads costs us nothing. We’re measuring the immediate economics of that first search. We’ll check later visits separately.

![The second slot brings in ₹40,000 of extra advertising revenue, while 800 fewer baskets cost ₹48,000 in contribution. The net estimate is a loss of ₹8,000.](@/assets/images/sponsored-search-baskets.svg)

Here’s a quick calculation you can do in an interview. Divide the extra ₹40,000 by ₹60. We can afford to lose **666 whole baskets**. The 667th puts us in the red.

We’re down 800. I’d pause the rollout. I’d also ask the VP to give me five more minutes before we kill the idea.

## 2. Who actually stopped adding to cart?

Remember the two text messages? I’d pull the exact search query and the shopper’s purchase history **as it stood before we showed the results**.

I’d split the shoppers into three groups.

- **Generic.** They typed “atta” or “whole wheat flour” without naming a brand.
- **Other branded.** They named a brand, but we don’t have a long streak of purchases to match it. This includes new customers.
- **Loyal branded.** They named the same brand they bought on each of their last six atta purchases.

Six is a working definition for this case. It’s worth checking how the result changes with a shorter streak. I wouldn’t pretend to know someone’s loyalty from their PIN code or from the fact that atta is a staple.

Here’s the split. Before looking at the last column, try to work out which group you’d protect first.

| Query type    | Shoppers per version | One slot | Two slots | Change in adds |
| ------------- | -------------------: | -------: | --------: | -------------: |
| Generic       |               50,000 |      32% |     32.8% |           +400 |
| Other branded |               30,000 |      40% |       40% |              0 |
| Loyal branded |               20,000 |      60% |       52% |         −1,600 |

Hang on. How did we lose 1,600 adds when the entire business lost only 1,200?

The generic searches gave us 400 back.

Now put yourself in the shoes of the person who built the sponsored search product. The second slot appears to help people who are still deciding what to buy. The same slot seems to hurt people who’ve already decided. That’s the retail media trap. We’re selling the most valuable spot on the page to an advertiser precisely when the shopper may need it most.

### What did they see on the screen?

I’d replay a few searches using the catalogue, stock and ranking we had at that moment. Was the exact 5 kg pack available at the local store? Where did it rank before we inserted ads? Was it still visible when the page loaded?

Here’s how the same search could look on a small screen.

![Illustrative mobile results. With one sponsored slot the exact pack is visible. A second paid slot pushes it below the first screen.](@/assets/images/sponsored-search-placement.svg)

If the pack was out of stock, suppressing ads won’t bring it back. If it moved from the first screen to the third, we have a very different problem.

### How I’d get the numbers in SQL

[Open the PostgreSQL exercise with both experiments and sample data](/examples/sponsored-search.sql). Run the file in a fresh session, or follow the worked results here.

`search_test` has one row per assigned shopper. `cart` is 1 or 0, `orders` counts completed baskets, `trade_rs` is their contribution before ads and `ad_rs` is billed search ad revenue. Shoppers who never clicked anything are still in the table.

```sql
SELECT coalesce(intent, 'all') AS segment, arm,
       count(*) AS shoppers, sum(cart) AS carts,
       round(100 * avg(cart), 2) AS cart_pct,
       sum(orders) AS baskets,
       sum(ad_rs) AS ads,
       sum(trade_rs + ad_rs) AS total_rs
FROM search_test
GROUP BY GROUPING SETS ((intent, arm), (arm))
ORDER BY segment, arm;
```

`GROUPING SETS` gives us the results by query type and the totals in one go. If you’re starting with raw data, add up the billable clicks and completed orders separately per shopper before joining. Two clicks on one order should never turn into two orders.

Subtract the one-slot totals from the two-slot totals and you get the slide I’d take back to the VP.

| Query type    |    Extra ads | Change in baskets |  Net change |
| ------------- | -----------: | ----------------: | ----------: |
| Generic       |     +₹20,000 |              +150 |    +₹29,000 |
| Other branded |     +₹15,000 |                 0 |    +₹15,000 |
| Loyal branded |      +₹5,000 |              −950 |    −₹52,000 |
| **All**       | **+₹40,000** |          **−800** | **−₹8,000** |

We made an extra **25 paise per loyal shopper** in ads. The estimated loss in basket contribution was **₹2.85 per shopper**.

We picked out this pattern after looking at the results, so I’d want to see it hold up with fresh shoppers. The obvious suggestion is to go back to one slot for loyal shoppers and keep the other two gains. That gives us ₹44,000 on paper. I’d put that number in the proposal for the next test. I wouldn’t put it in the forecast. Advertiser budgets move when we change where they can spend.

## 3. What should the top slot cost?

Suppose a shoe brand bids ₹100 per click on “atta”. Should it beat a flour brand bidding ₹10?

I wouldn’t even let the shoe into the auction.

First check that the product matches the query, can be delivered to this shopper and meets any explicit constraints like pack size. Then run the auction. If there’s only one good match for two paid slots, show one ad.

Here’s a harder choice. Two eligible flour brands want the same position on a generic search. Assume each pays its bid whenever someone clicks.

| Prediction for this position        | Brand A | Brand B |
| ----------------------------------- | ------: | ------: |
| Price per click                     |     ₹10 |      ₹6 |
| Chance of a click                   |      4% |      6% |
| Chance of purchase after a click    |      5% |     20% |
| Expected clicks per 1,000 views     |      40 |      60 |
| Expected ad revenue per 1,000 views |    ₹400 |    ₹360 |
| Expected purchases after clicks     |       2 |      12 |

If your only job is to maximise expected ad revenue, A wins. If you care about shoppers finding something they’ll buy, B looks interesting. You’re giving up ₹40 per 1,000 views for ten more predicted purchases after clicks.

Are those ten additional sales for the business? We don’t know. The shopper might have bought the same pack from the regular results.

### A small distinction that matters in interviews

For a cost-per-click ad, multiply the expected price paid per click by the predicted click-through rate (pCTR) and then by 1,000. That gives you expected revenue per thousand impressions, often called **eCPM**. In auctions where the winner pays less than the bid, use the expected charge.

You could multiply the bid by pCTR and the predicted purchase rate after a click (pCVR) to build a ranking score that favours purchases. Calling that score ad revenue would be a mistake. In our auction the advertiser pays for the click even if I buy nothing.

For example, a minimum predicted purchase rate of 10% after a click would leave only B eligible here. I’d test that threshold against the extra orders it actually generates. I’d check the click predictions at the same position. An ad that always appeared first has had a very different opportunity to earn clicks from one buried below the fold.

[Google Ad Manager’s explanation of CPC and eCPM](https://support.google.com/admanager/answer/2892009?hl=en) is a useful reference for the pricing maths.

## 4. Would the advertiser renew?

Imagine you manage the Pillsbury campaign. Someone types “Pillsbury atta 5 kg”, clicks your sponsored listing and buys the pack for ₹250.

I send you a report taking credit for ₹250 in sales.

You ask me, **“Where would my product have appeared if I hadn’t paid you?”**

“First.”

I suspect the renewal conversation is going to be a short one.

Let’s test it. This is a separate experiment because changing the number of paid slots doesn’t tell us what one particular advertiser gained.

Take 20,000 shoppers searching for that brand. Randomly let the brand compete for paid slots for half of them. For the other half, exclude that brand’s ads and let the remaining results fill normally. The brand can still appear organically in both groups.

Keep the same prices, stock rules and promotions. Give everyone seven days. Count all purchases of that brand on our platform, whichever route the shopper took.

| Seven-day result            | Ads withheld | Ads eligible |
| --------------------------- | -----------: | -----------: |
| Shoppers                    |       10,000 |       10,000 |
| Packs sold                  |        2,000 |        2,040 |
| Brand sales                 |    ₹5,00,000 |    ₹5,10,000 |
| Sales credited to ad clicks |           ₹0 |    ₹1,00,000 |
| Ad spend                    |           ₹0 |      ₹10,000 |

How would you answer the brand manager now?

Our attribution report gives the ad credit for 400 packs. At ₹250 each, that’s ₹1 lakh of sales for ₹10,000 of spend. **Reported return on ad spend (ROAS) is 10×.**

The brand sold only 40 more packs in the group where it could advertise. That’s ₹10,000 of estimated additional sales. **Incremental ROAS is 1×.**

We can’t point to the 40 shoppers whose minds we changed. We can estimate the difference in sales between the groups. We also can’t see whether someone would otherwise have bought the same pack at their neighbourhood kirana.

### The query I’d send with the campaign report

The second table, `brand_test`, has one row per randomised shopper. `credited` is the value attributed to ad clicks. It’s already included in `brand_sales`. Adding the two would double count those purchases.

```sql
WITH results AS (
  SELECT arm, count(*) AS n,
         sum(credited) AS credited,
         sum(spend) AS cost,
         avg(brand_sales) AS sales_per_shopper
  FROM brand_test
  GROUP BY arm
)
SELECT e.credited / nullif(e.cost, 0) AS roas,
       (e.sales_per_shopper - h.sales_per_shopper)
       * e.n / nullif(e.cost, 0) AS incremental_roas
FROM results e CROSS JOIN results h
WHERE e.arm = 'eligible' AND h.arm = 'holdout';
```

We compare sales per shopper and multiply the difference by the size of the eligible group. That way the maths still works if the groups have different sizes. Our holdout spends zero on this campaign, so the full campaign cost goes in the denominator.

Suppose the brand earns ₹50 per extra pack before advertising. How many extra packs would it need to cover ₹10,000?

**200 packs.** At ₹250 per pack, that means ₹50,000 in extra sales, or a break-even incremental ROAS of 5×. Our point estimate is 40 packs.

### How much of this could be noise?

The script includes an extra query for approximate 95% confidence intervals. It uses the variation across independently assigned shoppers in these fictional samples.

- **Shopper.** The estimated cart rate change is −1.2 percentage points. The interval runs from −1.63 to −0.77 points.
- **Platform.** The estimated loss is 8 paise per shopper. The interval runs from a loss of 29 paise to a gain of 13 paise. We have clearer evidence of cart friction than of a financial loss.
- **Advertiser.** Extra brand sales average ₹1 per eligible shopper, with an interval of roughly −₹1.78 to +₹3.78. Even the upper end falls short of the ₹5 per shopper needed to break even at this spend.

I’d suggest testing a different set of queries before renewing on the same terms. If the brand cares about repeat purchases, agree on a longer measurement window upfront.

For the distinction between credited sales and lift, see [Google’s explanation of incremental ROAS](https://support.google.com/google-ads/answer/14102450?hl=en).

## 5. Where would I let a competitor advertise?

Imagine Aashirvaad deliberately bid on “Pillsbury” in our opening example. Bidding on a competing brand’s query to win that shopper is called **conquesting**.

Here’s how I’d set up the next experiment. These are policies to test, not conclusions we can draw from the first experiment.

| What the shopper typed | What we know before search | What I’d try                                                                           |
| ---------------------- | -------------------------- | -------------------------------------------------------------------------------------- |
| Atta                   | Has tried several brands   | Allow two relevant sponsored options.                                                  |
| Pillsbury atta         | Has switched brands before | Keep the matching pack visible. Test a clearly labelled competitor offer alongside it. |
| Pillsbury atta 5 kg    | Last six purchases match   | Put the exact available pack first. Suppress competing ads above it.                   |
| Pillsbury atta 5 kg    | New shopper                | Respect the specific request. We have no idea how flexible they are.                   |

I’d also check who paid for that 15% off. If the platform funds the offer, deduct it from order contribution. If the brand funds it, use its margin after the discount when calculating break-even.

### What would make me stop the test?

Before launch, I’d agree on a few rules with Search and Ads. Here’s an example.

1. **Cart conversion.** At the planned readout, require the lower end of the 95% interval for the change to stay above −0.5 percentage points. Our original test fails that rule.
2. **Abandonment.** Track the share of eligible searches where the shopper leaves search within two minutes without a click, add or revised query. Investigate a rise of one percentage point. Track repeated searches separately. Someone typing “Pillsbury” three times is still on the app.
3. **Effort.** Measure how many screen heights people travel before their first relevant add. If the 90th percentile reaches three screens, pause expansion and inspect the layout. Always show the no-add rate next to it. If frustrated shoppers give up, the remaining shoppers can make scrolling look easier.

Check mobile and desktop separately. On a laptop the extra ad might sit next to the exact match. On a phone it might push the same pack off the first screen.

I’d split campaign budgets in proportion to traffic across test groups and keep their spending schedules separate. Otherwise the extra slot can use up the day’s budget by lunchtime and change what the control group sees. I’d also check repeat orders over the next 28 days before a wider rollout.

## How I’d answer in an interview

> I’d pause the blanket rollout. We earned ₹40,000 more from ads, but we saw 800 fewer baskets. At ₹60 contribution per basket, we could only afford to lose 666.
>
> I’d test the second slot on generic searches and protect exact matches for repeat buyers. I’d measure the platform on total contribution, the shopper on whether they can still find what they came for, and the advertiser on sales they wouldn’t have got anyway.

When I type “atta”, you have a chance to change my mind. When I type the exact brand and pack I’ve bought six times, I’m hoping you remember where you put it.
