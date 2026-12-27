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
description: "How do you keep a customer after the welcome offers end? A flywheel analytics interview case about groceries, dining out, credit cards and what you can afford to spend on growth."
---

It’s Friday night. I’ve added the same chicken biryani to two food delivery apps. Yours is ₹30 cheaper, so you get my order.

You spent ₹500 to acquire me. I paid ₹400 for dinner. After the costs of fulfilling that order, you’re left with ₹40.

Next Friday, I’ll open both apps again.

Now imagine you’re interviewing for a growth analyst role. The interviewer asks,

> You can spend money getting Anurag onto the app and give him a couple of welcome offers. After that, how would you keep him coming back without paying him each time?

At ₹40 an order, you need me to place 13 orders to recover the ₹500 you spent acquiring me. If I order twice a month, that’s more than six months of hoping you win the price comparison.

Here’s what I’d ask the interviewer.

**“Do I have to sell him 12 more dinners? What else can he do on our app?”**

Let’s say we run an app like Swiggy. Along with food delivery, we have groceries through Instamart and restaurant bookings through Dineout.

Suddenly, I’m very interested in what happens between two Fridays.

_This is a fictional case. [Swiggy’s annual report](https://www.swiggy.com/corporate/wp-content/uploads/2025/07/Swiggy-Annual-Report-FY-2024-25.pdf#page=32) gives you the business context. All figures and customer journeys below are made up for the exercise._

## 1. What would I miss if I deleted your app?

On Saturday morning, I want to make an omelette. I open the fridge and find one egg.

You already have my address, you delivered dinner on time and I have a welcome offer on groceries. I give you a shot. I buy eggs, bread and milk.

So far, you’ve paid for my attention twice. What’s going to get you the third order?

I’d use the first grocery order to put together a little breakfast basket. The same half-dozen eggs, the same brand of milk in the 500 ml packet and the same loaf of bread. Show me today’s price and let me take the bread out because I still have half a loaf.

Next Friday, while I’m tracking my biryani, I see that basket. I remember the milk is almost over. This time I order groceries at the regular price.

A week later, I switch to brown bread. You remember that too.

![I order breakfast staples, the app remembers my brands and pack sizes, and each repeat order updates the basket so I have less to edit.](@/assets/images/flywheel-basket.svg)

That’s a **flywheel**. Each time I shop, I leave behind a little information that makes the next order easier. The easier it gets, the more likely I am to shop here again.

Now take it one step further. On Wednesday, while buying groceries, I see that a restaurant I often order from takes table bookings. On Sunday, my parents are in town. I book lunch there. The next time we want to eat out, I know where to find my shortlist.

That’s what I mean by **ecosystem lock-in**. Your competitor can undercut you by ₹30 on Friday and win dinner. They still haven’t won my breakfast shopping or Sunday lunch.

## 2. Which habit would you build first?

If you’re the analyst, you now have a choice. Help me discover weekday lunches, get me to try groceries or show me restaurants where I can take my family. How would you pick?

In my original LinkedIn post, I used an example where 40% of food-only customers were still active six months later, compared with 88% of people who used several services.

I’d love for the interviewer to stop me here and ask, **“If you get 100 people to try groceries, are you saying 48 more will stay?”**

Think about someone ordering from a hotel on a work trip and someone ordering from home six times a month. Who’s more likely to try groceries? Who’s more likely to stay anyway?

The same person probably came to mind twice. That’s why I wouldn’t promise the interviewer 48 customers.

### The first table I’d pull

I’d start with 10,000 customers who only ordered food in their first month. For simplicity, let’s look at just food and groceries. We’ll count completed orders in consecutive 30-day periods.

| What they did in month two | Customers | Also bought groceries in month three |
| -------------------------- | --------: | -----------------------------------: |
| Food only                  |     5,000 |                                  500 |
| Food and groceries         |     2,000 |                                1,200 |
| Groceries only             |       500 |                                  300 |
| Neither                    |     2,500 |                                  100 |

Look at the 500 people in the third row. The food team lost every one of them in month two. The app kept all 500, and 300 bought groceries again the following month.

That’s an interesting group. What did they buy? If it was mostly milk, bread and eggs, I’d try the saved basket. If it was mostly last-minute birthday gifts, I’d rethink my Saturday breakfast theory.

You can expand the last column into four columns covering every possible next state and show each row as percentages. That’s a **transition matrix**, the starting point for a Markov model. It helps you spot journeys worth testing. It can’t tell you what would have happened if you’d nudged someone onto a different one.

## 3. Did we actually keep more customers?

I’d start with the grocery idea. We already get a visit every Friday. Can we use that visit to make Saturday’s shopping easier?

Take 20,000 new food customers in cities where we offer food and groceries but haven’t launched dining yet. Randomly split them into two equal groups. Give both the same welcome offers for 14 days. Then stop all promotional spending on both groups.

One group sees the usual order tracker. The other sees a grocery shelf underneath it. The first time, it shows common breakfast items. Once you’ve bought groceries, it shows your own editable basket.

Six months later, count everyone who completed an order anywhere on the app in days 151–180. Keep everyone we originally assigned, even people who never touched the shelf.

| Orders in month six | Usual tracker | Grocery shelf |
| ------------------- | ------------: | ------------: |
| Food only           |         3,000 |         2,600 |
| Groceries only      |           500 |           700 |
| Both                |           500 |         1,000 |
| Neither             |         6,000 |         5,700 |

The grocery team is thrilled. They went from 1,000 buyers to 1,700. Before you read on, **how many extra customers did the app retain?**

I’d read the last row first. We went from 6,000 people who placed no orders to 5,700. That’s an estimated **300 extra customers retained per 10,000 acquired**. Retention rose from 40% to 43%, a gain of 3 percentage points.

Where did the other 400 go? The food-only row shrank by 400. Someone who’d have ordered dinner anyway can become a new grocery buyer without becoming an extra customer for the app. We can see the overall shift, though we can’t identify exactly who would have done what.

I’d also count how many customers ordered in each of months four, five and six. One emergency milk order in month six is enough to get into this table. I’d want to see regular use before calling it a habit.

## 4. Where does the credit card fit in?

Suppose I now order food, buy groceries and book the occasional dinner out. I’m exactly the person you’d want carrying your co-branded credit card. I’m also the person you could waste the most cashback on.

Say I already spend ₹5,000 a month with you. A card offering 10% back on those purchases gives me ₹500. If the platform funds one-fifth of the reward, you’ve just spent ₹100 on me. How much of my behaviour changed?

This is where I’d be quite literal about the interviewer’s budget. **If we can’t spend another rupee on incentives, a card only qualifies if the partner covers the rewards and we incur no other incentive cost.** Even then, I’d check whether I still use the app once the benefit ends.

I’d test the invitation among eligible customers who already use several services. Randomly invite half, then compare retention and what we earn per customer across everyone in each group, including those who declined. Comparing cardholders with everyone else would land us right back at 40% versus 88%.

### How much more can we afford to spend acquiring customers?

Let’s go back to the ₹500. Suppose we follow the two groups from the grocery experiment for a full year. Here’s what we earn per original customer after delivery, support, welcome offers and other variable costs, before acquisition. There’s no card in this test.

| First 12 months                 | Usual tracker | Grocery shelf |
| ------------------------------- | ------------: | ------------: |
| Food                            |          ₹440 |          ₹440 |
| Groceries                       |           ₹40 |          ₹120 |
| **Total**                       |      **₹480** |      **₹560** |
| **After ₹500 acquisition cost** |      **−₹20** |      **+₹60** |

My favourite part of this table is the ₹440. We earned exactly the same amount from food in both groups. **You recovered the cost of acquiring a biryani customer without needing one extra rupee from biryani.**

Now a referral partner asks for ₹530 per new customer. With the old numbers, we’d be ₹50 short after a year. With the new ones, we’d have ₹30 left, provided these customers behave like the ones we tested. I’d try a small batch before committing to the channel.

That’s how the flywheel can fund growth. You pay once to get me through the door. The things I do here make it easier to come back. The extra orders give you more room to acquire the next person.

## How I’d answer in an interview

> I’d start by looking at what customers do between two food orders. If a lot of them try groceries and keep buying the same staples, I’d use the order tracker to make that weekly shop easier. Then I’d switch off the welcome offers and see whether we keep more customers across the app and earn more from them after costs.
>
> I’d judge the card, dining and weekday lunch ideas the same way. If we have to pay someone every week to keep them, we haven’t solved the problem you gave me.

I might still compare two apps on Friday night. On Saturday morning, standing in front of the fridge with one egg in my hand, I know which one I’m opening first.
