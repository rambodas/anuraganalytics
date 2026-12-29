---
author: Anurag Das
pubDatetime: 2026-12-29T22:55:00+05:30
title: "We Sold Out of Milk by 10 AM. How Many Packets Should We Order Tomorrow?"
thumbnail: ../../assets/images/milk-stockout-cover.jpg
ogImage: ../../assets/images/milk-stockout-cover.jpg
slug: milk-stockout-demand-forecasting
difficulty: Pro
featured: true
draft: false
tags:
  - quick-commerce
  - machine-learning
  - sql
  - product-analytics
  - case-study
description: "Three Bengaluru stores sold 100 packets each. One ran out before lunch. Use SQL to estimate demand, then work out what an empty shelf costs the rest of the basket."
---

At 9:59 am, I bought the last packet of milk your app had in Whitefield.

At 10:05, you opened the same app, saw “Out of stock” and ordered your groceries elsewhere.

Tomorrow morning, when the analyst pulls the sales report, I’ll be in it. Where will you be?

## The interview question

You handle inventory for a quick-commerce app in Bengaluru. Three of its neighbourhood warehouses, or dark stores, received 100 packets each of the same 500 ml milk. All three sold every packet.

It’s 11:15 pm. The system has recommended another 100 for each store. The dairy needs your final order tonight.

**What number would you send for Whitefield?**

You ask when each store sold its last packet. Whitefield ran out at 10 am, Koramangala at 6 pm and Indiranagar at 11 pm. All three take orders from 6 am to midnight.

![Whitefield had 14 hours without milk, Koramangala had six and Indiranagar had one. Each store sold 100 packets.](@/assets/images/milk-stockout-hours.svg)

You get one delivery each morning. You can’t move stock between stores. The dairy won’t take leftovers back, and any unsold milk is written off at closing.

Before scrolling down, think about the first thing you’d ask the analyst to pull.

_This is a fictional interview case. All dates, costs and customer behaviour are simulated. You can [run the PostgreSQL exercise](/examples/milk-stockout.sql) in a fresh session alongside the article._

## 1. What can we learn from an empty shelf?

Suppose Whitefield has ordered 100 packets every day for a month and sold out every single day.

You could build a model that predicts 100 sales tomorrow and get a perfect score for the entire month. Would you let that model decide how much milk to buy?

Here’s what the sales table actually records when there’s one delivery and no restocking.

**Packets sold = the smaller of demand and available stock.**

If 90 sell and 10 are left, we have a fairly good idea of demand. If all 100 sell, the same row could represent 100, 150 or 300 packets of demand. Statisticians call this **censored demand**. We know the lower bound. We’ve lost sight of everything above it.

My first request would be for the times the app actually let customers order that packet. The warehouse might have had five left while the app reserved all five for orders being packed. As far as you were concerned, the milk was already gone.

### Can we just count people who searched for milk?

You search for milk, open the product page twice, then add a different brand to your cart. How many sales did I lose?

I’d start by following one shopping session through to checkout. In the [sample data](/examples/milk-stockout.sql), `events` has one row per logged action. `availability` has one row per period when a particular store stopped offering a product. All times are local to Bengaluru.

```sql
SELECT e.session_id, min(e.at_time) AS first_view
FROM events e JOIN availability a USING (store, sku)
WHERE e.store = 'Whitefield' AND e.sku = 'milk500'
  AND e.kind = 'view'
  AND e.at_time >= a.off_at AND e.at_time < a.back_at
GROUP BY e.session_id;
```

The two time checks include a view at the instant milk goes off sale and exclude one at the instant it comes back. Grouping by session keeps a refresh from turning one shopper into two.

The full query then looks for a later successful checkout in the same session. It keeps sessions with no payment, too.

| Session | What happened next            |
| ------- | ----------------------------- |
| s1      | Bought another brand of milk  |
| s2      | Bought groceries without milk |
| s3      | Left without buying anything  |

It’s tempting to count s3 as a lost basket. Maybe the delivery slot was too late. And if the app hides unavailable products, you could have left without ever appearing in this query.

I’d use those sessions to understand **what shoppers did next**. To put a number on how much milk they wanted, I’d look for days when we could actually sell it to them.

## 2. How much milk could Whitefield have sold today?

The obvious query is to pull every day the store finished with milk left over. There’s a problem with that. If I always order 100, the only days in that sample are the ones when fewer than 100 sold. I’ve picked the quiet days.

So suppose we’d picked a handful of weekdays at random **in advance** and sent extra stock to Whitefield on those mornings. We budgeted for some wastage to learn how much would sell. In our example, the store stayed in stock throughout those days.

On five comparable days, Whitefield sold **500 packets before 10 am and 1,250 across the full day**. So 40% of sales happened before 10.

Today we sold 100 by then. If the morning accounted for the usual share, we can work backwards.

**100 ÷ 0.40 = 250 packets for the day.**

That leaves roughly 150 packets of unmet demand for this particular milk. We still have to work out how much business the store lost.

I’d check that assumption by hiding everything after 10 am on other fully stocked days. If we sold 80 by 10, I’d predict 80 ÷ 0.40 = 200. Then I’d reveal the actual total. If we regularly miss by 50 packets on weekends, I’d give weekends their own sales pattern.

If Whitefield has never had enough stock to observe a whole day, I’d borrow a morning sales pattern from a similar store with comparable breakfast traffic and prices, then test it locally. I wouldn’t multiply four hours of breakfast sales by 4.5 and assume people buy milk at the same rate all afternoon.

## 3. What do we expect tomorrow?

The dairy is still waiting. Today’s 10 am sales helped us reconstruct today. We won’t have tomorrow’s 10 am sales when we place tonight’s order.

Here’s a simple forecasting model you can build entirely in SQL. Say tomorrow is a regular weekday with no offer. Whitefield had 10,000 app visits in the seven complete days available at the order cutoff.

Find the five earlier weekdays that looked most like tomorrow when we had to place their orders. For this exercise, we’ll judge similarity using just that prior week’s traffic.

```sql
CREATE OR REPLACE TEMP VIEW neighbours AS
SELECT day, before_10, packets
FROM history
WHERE audit AND NOT promo AND day < DATE '2026-12-30'
ORDER BY abs(visits_7d - 10000), day DESC
LIMIT 5;
```

`history` has one row per earlier Whitefield weekday for this product. `audit` marks those extra-stock days. A day with 10,030 prior visits is closer to our target than one with 9,800. That’s the idea behind **k-nearest neighbours**, with k set to five.

For simplicity, the same five days also looked most like today. Here they are, sorted by how much milk sold.

| Before 10 am |  Full day |
| -----------: | --------: |
|           75 |       180 |
|           85 |       220 |
|          110 |       250 |
|          114 |       280 |
|          116 |       320 |
|      **500** | **1,250** |

Keep all five numbers. For now, give each a one-in-five chance of happening tomorrow. The average is 250. It agrees with our earlier estimate because we used the same days for both calculations. We haven’t independently confirmed anything.

**Would you order 250?** I’d ask the interviewer two more questions. How much do I make on a packet I sell? How much do I lose on one I throw away?

## 4. Would you buy packet number 221?

Suppose we make ₹5 per packet sold after variable costs. Each leftover costs us ₹15. For the moment, assume a shopper who misses out on milk still buys everything else and buys no substitute.

You’ve already ordered 220 packets. Look at the five possible days again.

- On the 250, 280 and 320 days, packet 221 sells. You earn ₹5.
- On the 180 and 220 days, it goes in the bin. You lose ₹15.

Across five such days you’d make ₹15 and lose ₹30. **That next packet costs you ₹3 on average.**

Now try packet 220. It sells on four days out of five. Four sales earn ₹20 and one leftover costs ₹15. That packet earns ₹1 on average.

There’s our stopping point. **Order 220.**

You’ve just worked through the [newsvendor model](https://personal.utdallas.edu/~metin/Or6302/Folios/omnewsvendor.pdf#page=20). The name comes from deciding how many newspapers to buy before you know how many people will want one. Yesterday’s paper is a hard sell this morning.

The shortcut is to divide the cost of being one short by the sum of the costs of being one short and one over.

**₹5 ÷ (₹5 + ₹15) = 25%.**

This gives us the 25th percentile. Take the smallest quantity that covers demand on at least 25% of days. At 180 packets we cover one of five days, or 20%. At 220 we cover two, or 40%. That’s why the answer is 220 even though we expect demand to exceed stock on three days out of five.

There’s a catch. Remember what you did at 10:05?

## 5. How much of an ₹800 basket did we lose?

You had bread, eggs, coffee and a few other things in your cart. You needed the milk for breakfast. Once you had to open another app for it, you ordered everything there.

If the category manager looks only at milk, the loss is ₹5. If I tell Finance we lost ₹800, they’ll quite rightly ask how much we’d have kept after paying for the groceries and fulfilling the order.

Suppose the **rest of the basket** would have contributed ₹110 after those costs. One missing packet could now cost us ₹115. But charging ₹115 to every missing packet would assume everyone behaves like you.

Let’s try a scenario. Assume one packet per shopper. For every 100 shoppers who would have bought it if it were available, suppose the following happens when it runs out.

| What shoppers do instead            | Shoppers | Contribution lost per shopper |
| ----------------------------------- | -------: | ----------------------------: |
| Switch to milk with the same margin |       50 |                            ₹0 |
| Buy everything else                 |       25 |                            ₹5 |
| Take the whole order elsewhere      |       25 |                          ₹115 |

Across those 100 shoppers we lose ₹3,000, or **₹30 per missing packet**. These are assumptions to test. The three sessions we saw earlier can’t tell us who would have bought what.

Run the same calculation again. ₹30 ÷ (₹30 + ₹15) gives us 66.7%. An order of 250 covers three of the five days. We need four. **That takes us to 280 packets.**

![At a shortage cost of ₹5, 220 packets have the lowest expected cost at ₹310. At ₹30, 280 packets have the lowest cost at ₹810.](@/assets/images/milk-order-cost.svg)

### Check the decision in SQL

What does the ₹810 in that chart mean? Imagine we knew tomorrow’s exact demand and could order just enough. How much worse off are we because we have to decide tonight?

Use the `neighbours` view from section 3. The query tries every order quantity from 0 to 400 and averages the cost of mistakes across the five possible days.

```sql
SELECT q,
       avg(greatest(q - packets, 0)) AS leftovers,
       avg(greatest(packets - q, 0)) AS unmet,
       avg(15 * greatest(q - packets, 0)
           + 30 * greatest(packets - q, 0)) AS loss
FROM neighbours
CROSS JOIN generate_series(0, 400) AS stock(q)
GROUP BY q
ORDER BY loss, q
LIMIT 1;
```

At 280, we average 38 leftovers and eight unmet requests a day. That’s **38 × ₹15 + 8 × ₹30 = ₹810**. Remove the last line and look up these three options.

| Order | Average leftovers | Average unmet requests |
| ----: | ----------------: | ---------------------: |
|   220 |                 8 |                     38 |
|   250 |                20 |                     20 |
|   280 |                38 |                      8 |

Here’s the number I’d actually take to the team. Going from 250 to 280 means throwing away 18 more packets on average to meet 12 more requests. We spend ₹270 to protect ₹360 of contribution. That leaves **₹90 a day** in Whitefield.

And now we can ask a much sharper question. **Is filling one of those extra requests really worth more than ₹270 ÷ 12 = ₹22.50?**

What if people who order milk after dinner are quite happy to switch brands, while the breakfast crowd will take their entire order elsewhere? Those last 30 packets might be serving mostly the after-dinner crowd. Applying the store’s all-day average to them could send us straight back to 250.

## 6. What I’d tell the person placing the order

**I’d order 220 for Whitefield tonight** if the only loss I can defend is ₹5 per missed sale. I’d tell the team we could still run short on three out of five days. If the business promises a minimum level of availability, we need to meet that too.

I’d give the category manager two numbers that would change my answer.

- **₹10.** Going from 220 to 250 costs us 12 more leftovers to fill 18 more requests. That’s ₹180 ÷ 18. If each of those requests saves us more than ₹10, I’d take the first 30 extra packets.
- **₹22.50.** That’s the hurdle for the next 30. If the ₹30 basket estimate holds up for those shoppers, I’d go all the way to 280.

I’d also ask for approval to test 250 and 280 alongside 220. Here’s how I’d decide whether to keep buying those extra packets.

1. **Check the forecast first.** On each later day with ample stock, recreate the forecast using only earlier data. Compare it with simply repeating last week’s sales. For example, if 240 packets actually sell with stock left, ordering 220 would have missed ₹100 of milk margin. Ordering 250 would have wasted ₹150. The closer forecast can cost more. If an audit day also sells out, keep it flagged as a lower bound. Dropping it quietly puts us back to learning from quiet days.
2. **Randomise the order quantity.** Across comparable stores, balance assignments by store and weekday. Keep price and promotions the same. If nearby stores fulfil each other’s orders, assign the whole delivery area together. A shopper moving between two of our stores could otherwise look like a new sale.
3. **Count what we keep from the whole store.** Compare total daily contribution after product costs, delivery, discounts and wastage across assigned groups. Include every basket and count waste once. We don’t need to add a guessed ₹30 penalty here. Any baskets we actually saved already show up in sales.

I’d check hours out of stock and packets discarded alongside the money. I’d want enough repeated days to distinguish a ₹90 gain from normal variation, with uncertainty calculated around the differences between policies. Five example days are enough to teach the calculation. They’re a thin basis for changing orders across Bengaluru.

There’s one more thing I’d keep doing even after we pick a winner. Every so often, give a randomly chosen store enough milk to see a full day’s demand.

Otherwise, six months from now, we’ll be sitting in the same meeting asking why the forecast never goes above **220**.

---

**Try it yourself.** [Download the complete PostgreSQL example](/examples/milk-stockout.sql) and change the shortage cost from ₹30 to ₹22.50. Look at the last query. How many different order quantities tie for first place?

For a shorter version, [try the next-packet interview question](/practice/#milk). If you’re curious about what customers do when they can’t find a product, here’s [how I’d investigate searches with no results](/posts/zero-result-search-unmet-demand-sql-ai/).

_Further reading — [Sachs and Minner on estimating lost sales using the timing of purchases](https://www.sciencedirect.com/science/article/pii/S092552731300203X) and [the scikit-learn guide to nearest neighbours](https://scikit-learn.org/stable/modules/neighbors.html)._
