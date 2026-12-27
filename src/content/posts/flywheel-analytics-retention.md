---
author: Anurag Das
pubDatetime: 2026-12-27T13:15:00+05:30
title: "You Paid ₹500 to Get Me to Order Biryani. How Do You Keep Me?"
thumbnail: ../../assets/images/flywheel-biryani-cover.jpg
ogImage: ../../assets/images/flywheel-biryani-cover.jpg
slug: flywheel-analytics-retention
difficulty: Medium
featured: true
draft: false
tags:
  - growth-strategy
  - product-analytics
  - customer-retention
  - experimentation
  - quick-commerce
  - sql
description: "A grocery team reports 700 extra buyers. How many customers did the app actually keep? Work through a retention experiment with three PostgreSQL queries."
---

Imagine it’s Friday night. I’ve added the same chicken biryani to two food delivery apps. Yours is ₹30 cheaper, so you get my order.

You spent ₹500 to acquire me. I paid ₹400 for dinner. After the costs of fulfilling that order, you’re left with ₹40.

Next Friday, I’ll open both apps again.

Now imagine you’re interviewing for a growth analyst role. The interviewer asks,

> You can spend money getting Anurag onto the app and give him a couple of welcome offers. After that, how would you keep him coming back without paying him each time?

That ₹500 is our customer acquisition cost (CAC). The ₹40 left after variable costs is our contribution. At ₹40 an order, you need me to place 13 orders to recover the ₹500 you spent acquiring me. If I order twice a month, that’s more than six months of hoping you win the price comparison.

Here’s what I’d ask the interviewer.

**“Do I have to sell him 12 more dinners? What else can he do on our app?”**

Let’s say we run an app like Swiggy. Along with food delivery, we have groceries through Instamart and restaurant bookings through Dineout.

Suddenly, I’m very interested in what happens between two Fridays.

_This is a fictional case. [Swiggy’s annual report](https://www.swiggy.com/corporate/wp-content/uploads/2025/07/Swiggy-Annual-Report-FY-2024-25.pdf#page=32) gives you the business context. The customer journeys, reward terms and numbers below are fictional._

## 1. What would I miss if I deleted your app?

On Saturday morning, I want to make an omelette. I open the fridge and find one egg.

You already have my address, you delivered dinner on time and I have a welcome offer on groceries. I give you a shot. I buy eggs, bread and milk.

So far, you’ve paid for my attention twice. What’s going to get you the third order?

I’d use the first grocery order to put together a little breakfast basket. The same half-dozen eggs, the same brand of milk in the 500 ml packet and the same loaf of bread. Show me today’s price and let me take the bread out because I still have half a loaf.

Next Friday, while I’m tracking my biryani, I see that basket. I remember the milk is almost over. This time I order groceries at the regular price.

A week later, I switch to brown bread. You remember that too.

I can still shop elsewhere. But I’d have to search for each item again, check the pack sizes and find the brand I like. For a ₹3,000 monthly shop, I might bother. For three things on a Saturday morning, I’d probably just tap reorder.

![I order breakfast staples, the app remembers my brands and pack sizes, and each repeat order updates the basket so I have less to edit.](@/assets/images/flywheel-basket.svg)

That’s a **flywheel**. Each time I shop, I leave behind a little information that makes the next order easier. The easier it gets, the more likely I am to shop here again.

Now take it one step further. On Wednesday, while buying groceries, I see that a restaurant I often order from takes table bookings. On Sunday, my parents are in town. I book lunch there. The next time we want to eat out, I know where to find my shortlist.

That’s what I mean by **ecosystem lock-in**. Your competitor can undercut you by ₹30 on Friday and win dinner. They still haven’t won my breakfast shopping or Sunday lunch.

## 2. Which habit would you build first?

I could try to turn the Friday order into a weekday lunch habit. I could suggest groceries during the wait for dinner. Or I could show nearby restaurants that take bookings for Sunday. If the team has time to try one idea this quarter, where would you start?

A few months ago, I wrote about this on LinkedIn. I used a big gap in retention to make the case for getting customers to try more services. Here’s the question I wish I’d asked readers then.

**What if the customers who tried a second service were the ones who were going to stay anyway?**

Let’s work through it in cities where we deliver food and groceries but haven’t launched dining yet.

[Get the PostgreSQL script with sample data and all three queries](/examples/flywheel-retention.sql). Run it in a fresh session. It also includes a bonus calculation for the confidence intervals. If you’re reading on your phone, you can follow the case using just the tables.

### Who came back six months later?

Take 12,000 people who placed their first food order in the same week. Give everyone 180 days of follow-up. Month one means days 1–30 from that first order. Month six means days 151–180.

Our first table, `history`, has one row per customer per month. Each row says what they ordered that month. **Someone who placed no orders gets a row marked `neither`.** If you start with just the orders and join month one to month six, the people who left can disappear from your denominator.

```sql
SELECT a.state AS month_1,
       count(*) AS customers,
       count(*) FILTER (WHERE b.state <> 'neither') AS retained,
       round(100 * avg((b.state <> 'neither')::int), 1) AS pct
FROM history a
JOIN history b USING (customer_id)
WHERE a.month_no = 1 AND b.month_no = 6
GROUP BY a.state
ORDER BY a.state DESC;
```

| First month | Customers | Ordered in month six | Retention |
| ----------- | --------: | -------------------: | --------: |
| Food only   |    10,000 |                4,000 |       40% |
| Both        |     2,000 |                1,760 |       88% |

Would getting 100 food customers to try groceries keep another 48?

Think of someone who ordered dinner from a hotel during a work trip. Now think of someone who ordered from home six times that month. Which one is more likely to try groceries? Which one is more likely to be around in six months?

If the same person came to mind twice, you’ve spotted **selection bias**. We let customers choose their own groups. That gap of 48 percentage points is a clue about where to look.

### Where did the food customers go?

Let’s follow just the 10,000 who started with food alone. Below, each row tells you where they were in month two. Read across to see where they went in month three.

```sql
SELECT b.state AS month_2, count(*) AS customers,
       count(*) FILTER (WHERE c.state = 'food') AS food,
       count(*) FILTER (WHERE c.state = 'both') AS both,
       count(*) FILTER (WHERE c.state = 'grocery') AS grocery,
       count(*) FILTER (WHERE c.state = 'neither') AS neither
FROM history a
JOIN history b USING (customer_id)
JOIN history c USING (customer_id)
WHERE a.month_no = 1 AND a.state = 'food'
  AND b.month_no = 2 AND c.month_no = 3
GROUP BY b.state
ORDER BY customers DESC;
```

| Month 2 → Month 3 | People | Food only |  Both | Grocery only | Neither |
| ----------------- | -----: | --------: | ----: | -----------: | ------: |
| Food only         |  5,000 |     3,000 |   400 |          100 |   1,500 |
| Neither           |  2,500 |       400 |    50 |           50 |   2,000 |
| Both              |  2,000 |       500 | 1,000 |          200 |     300 |
| Grocery only      |    500 |        50 |   100 |          200 |     150 |

Here’s a question I like in interviews. **The food team lost 3,000 customers in month two. Which 500 would you want to speak to first?**

I’d pick the last row. Those 500 people stopped ordering meals but were still opening the app to buy groceries. A month later, 100 bought both and 200 bought only groceries. That’s **300 out of 500, or 60%, buying groceries again**. Another 50 came back just for food.

Now look at the second row. Even among the 2,500 who skipped a whole month, 500 came back. Calling all of them permanently lost after 30 days would have been expensive if we’d immediately sent them a coupon.

Divide each destination count by the number of people in its row. The last row becomes 10%, 20%, 40% and 30%. Do that for every row and you have a **transition probability matrix**.

A simple Markov model would use the current state to predict the next one. Before relying on that shortcut, I’d split grocery shoppers into first-timers and regulars. If they come back at very different rates, “bought groceries last month” leaves out useful history.

I’d ask those 300 repeat buyers what they came back for. If I saw the same milk, bread and eggs in their baskets, I’d put the saved basket idea first. If I saw mostly one-off purchases, I’d keep looking.

## 3. Did we actually keep more customers?

Suppose we try the saved basket and retention goes up. A product manager asks, “Wouldn’t we have got the same result just by showing people that we sell groceries?”

Fair question. We need three versions of the order tracker.

| Version | What I see while waiting for dinner                                                       |
| ------- | ----------------------------------------------------------------------------------------- |
| Usual   | The existing tracker                                                                      |
| Plain   | The tracker plus a shelf of common breakfast items                                        |
| Saved   | The same shelf until I buy groceries. Then it remembers my choices and lets me edit them. |

For a new group of 30,000 first-time food customers, randomly assign 10,000 to each version when they place their first order. Keep them on that version. Everyone gets the same welcome offers for 14 days. After that, we stop promotional spending in all three groups.

Before starting, I’d pick **month-six app retention on Saved versus Plain** as the main comparison. That tells me whether remembering my basket adds anything over simply showing groceries. Saved versus Usual gives us the effect of the whole change.

### How I’d score the experiment

The `trial` table has one row per assigned customer. We’ve waited 360 days so we can check both retention and what we earned. A flag like `grocery4` is 1 if they completed a grocery order in month four and 0 otherwise. The rupee columns include the first order and deduct variable costs and welcome offers once. We’ll deduct CAC separately.

```sql
SELECT arm, count(*) AS assigned,
       sum(grocery6) AS grocery_buyers,
       sum(food6 * grocery6) AS both,
       sum(greatest(food6, grocery6)) AS retained,
       sum(grocery4 * grocery5 * grocery6) AS regulars,
       round(avg(food_360), 2) AS food_rs,
       round(avg(grocery_360), 2) AS grocery_rs,
       round(avg(food_360 + grocery_360), 2) AS total_rs,
       round(stddev_samp(food_360 + grocery_360), 2) AS sd_rs
FROM trial
GROUP BY arm
ORDER BY retained;
```

Try the arithmetic with someone who ordered both. Their two flags are 1 and 1. Adding gives you two buyers. Taking the larger value gives you one person. Multiplying the three grocery flags counts someone only if they shopped in all three months.

### What the growth team can claim

| Per 10,000 assigned                                   | Usual | Plain | Saved |
| ----------------------------------------------------- | ----: | ----: | ----: |
| Bought groceries in month six                         | 1,000 | 1,500 | 1,700 |
| Bought both in month six                              |   500 |   900 | 1,000 |
| Ordered anything in month six                         | 4,000 | 4,100 | 4,300 |
| Bought groceries in each of months four, five and six |   400 |   500 |   800 |

The grocery team reports 700 extra buyers on Saved versus Usual. **How many extra customers did the app keep?**

Take Usual. Of the 4,000 people who ordered anything, 1,000 bought groceries. That leaves 3,000 who only ordered food. On Saved, it’s 4,300 minus 1,700, or 2,600.

We gained 700 grocery buyers, while the food-only count fell by 400. That leaves **300 extra customers across the app**. We can see the net movement. We can’t identify which individuals would have stayed anyway.

Now bring Plain back in. It got us from 4,000 to 4,100. Saved got us from 4,100 to 4,300. That second step is worth an estimated **200 extra retained customers per 10,000 assigned**.

Why include people who never tried groceries? Because the product team has to decide what to show every new food customer. If we compared only people who used the basket, we’d be back to letting our most interested customers choose the groups.

### Could that difference be noise?

Saved retained 43% and Plain retained 41%. The lift is 2 percentage points. To judge how much that estimate might vary, calculate the standard error of the difference between two independent proportions.

```text
SE = √(0.43 × 0.57 / 10000 + 0.41 × 0.59 / 10000)
   ≈ 0.00698

95% interval ≈ 0.02 ± 1.96 × 0.00698
             ≈ 0.0063 to 0.0337
```

That’s roughly **63 to 337 extra customers per 10,000**. If the team needs at least 150 to justify the build, the estimate looks promising but the lower end falls short.

This assumes independent customers and one planned primary comparison. If extra grocery traffic slows deliveries for everyone sharing a warehouse, the groups affect each other. I’d check capacity before expanding the test. These intervals illustrate sampling uncertainty in a fictional experiment. The real spread would depend on actual customer behaviour.

### Is the flywheel actually spinning?

Look at the last row of the experiment again. On Plain, 500 people bought groceries in months four, five and six. On Saved, 800 did. That’s a stronger sign of a routine than one emergency milk order on day 179.

But is the app getting more useful with every order? It’s possible that one good saved basket does all the work.

I’d try one more comparison. Give everyone a saved basket after their first grocery order. Randomly freeze it at that first list for half the shoppers. For the rest, keep learning from later orders. Both groups can edit what they buy. If I switch to brown bread, only the second version remembers next week.

I’d count how many people place a grocery order in each of the next three 30-day windows. I’d also check how many edits they make before checkout. Suppose shoppers save a few taps but the test rules out a meaningful gain in repeat purchases. I’d keep the simpler version. Remembering the first order may be doing most of the work.

## 4. Where does the credit card fit in?

Say I now use food delivery, groceries and dining. I spend ₹5,000 a month with you. Your co-branded card gives me 10% back and you fund a fifth of the reward. That’s **₹100 a month** out of your pocket.

At ₹40 contribution per extra food order, I’d have to order three more meals every month just to cover your share. How confident are you that I’m going to be that hungry?

Under our original budget, I’d rule out that deal. If a partner covers the full incentive, I’d randomly invite half the eligible customers and compare contribution and retention across everyone invited versus everyone held out. I’d check what happens when the rewards end. The [cashback case](/posts/cashback-incrementality-holdout-sql/) walks through the calculation.

### How much more can we afford to spend acquiring customers?

Here’s the other half of the experiment query. These are averages per customer over 360 days. No credit card was involved.

| Contribution                 |    Usual |    Plain |    Saved |
| ---------------------------- | -------: | -------: | -------: |
| Food                         |     ₹440 |     ₹440 |     ₹440 |
| Groceries                    |      ₹40 |      ₹80 |     ₹120 |
| **Total before acquisition** | **₹480** | **₹520** | **₹560** |
| **After ₹500 CAC**           | **−₹20** | **+₹20** | **+₹60** |

My favourite number here is ₹440. We earned exactly the same amount from food in all three groups. **We recovered the cost of acquiring a biryani customer without earning one extra rupee from biryani.**

Plain already covers CAC. So how much would I spend on personalisation?

Saved earns ₹40 more per assigned customer than Plain. Across 10,000 customers, that’s ₹4 lakh before the extra cost of building and running it. Don’t multiply ₹40 by just the 200 extra people we retained. The average includes people who would have stayed but bought more.

The query also gives us the spread in customer contribution. The standard deviations are ₹388.25 on Saved and ₹386.18 on Plain. Using the same approach as before, the standard error is `√((388.25² + 386.18²) / 10000)`, or ₹5.48. An approximate 95% interval for the extra contribution is **₹29 to ₹51 per customer**.

If personalisation costs ₹35 per customer at our expected scale, I’d roll out Plain first and keep testing Saved. The estimated ₹40 gain clears the cost by just ₹5. At ₹29, we’d lose ₹6. If it costs ₹10, I’d be comfortable expanding Saved.

This is where the extra margin can help us acquire the next customer. A referral partner asks for ₹530 per new customer. Usual falls ₹50 short. Plain falls ₹10 short. With Saved at ₹10 extra cost, we’d have ₹560 − ₹10 − ₹530 = **₹20 left**. I’d test a small batch first. People who come through referrals may shop very differently, and 360 days of contribution is all we’ve measured.

## How I’d answer in an interview

> I’d look at what people do in the weeks they don’t order food. Some of them are still buying groceries. If they keep buying the same things, I’d test whether remembering their basket gives them a reason to come back after the coupons stop.
>
> I’d compare that with simply showing groceries. In this example, a plain shelf already pays back acquisition. Remembering the basket retains another two customers in every hundred and earns us ₹40 more per customer on average. That gives me a price I can take to the engineering team.

On Friday night I might still compare the price of biryani on two apps. On Saturday morning, standing in front of the fridge with one egg in my hand, I know which one I’m opening first.
