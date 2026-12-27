---
author: Anurag Das
pubDatetime: 2026-12-27T22:00:00+05:30
title: "What Would You Charge for a Year of Free Delivery?"
thumbnail: ../../assets/images/shipping-pass-cover.jpg
ogImage: ../../assets/images/shipping-pass-cover.jpg
slug: pricing-a-free-delivery-pass
difficulty: Medium
featured: true
draft: false
tags:
  - product-analytics
  - ecommerce
  - experimentation
  - customer-retention
  - sql
description: "Two shoppers pay ₹1,500 for a delivery pass. Both order 50 times. You make ₹500 on one and lose ₹500 on the other. How would you price the pass before it exists?"
---

I paid your app ₹2,000 in delivery charges last year.

Today, you’re offering me a year of free delivery for ₹1,500.

I’d buy it. I’m a little more curious about why you’d sell it to me.

## The interview question

> You work for an e-commerce app that charges ₹50 per delivery. The team wants to launch an annual pass that waives that fee on every order. They think members will order three times as often. You’ve never sold a subscription before. What price would you recommend, and how would you know whether the business makes more money?

You have the entire order history of the company. You have precisely zero rows in the membership table.

That’s what makes this a **cold start pricing problem**. You have to put a number on a product before you know who’ll buy it or how they’ll behave once they do.

Let’s say the interviewer gives you three options. ₹1,200, ₹1,500 or ₹1,800 a year. You’re also allowed to say you wouldn’t launch any of them.

Pick one. We’ll come back to it.

_This is a fictional case. All the numbers, experiments and customer histories are illustrative. You can run the calculations yourself using the SQL at the end._

## 1. Who’s most likely to buy your pass?

Before I write a query, I’d do the calculation a customer would do.

At ₹50 a delivery, a ₹1,500 pass pays for itself on my 30th order. I placed 40 orders last year. If I carry on exactly as before, I save ₹500.

**Where does my ₹500 saving come from?**

Your app used to collect ₹2,000 from me. Now it collects ₹1,500. You still have to deliver the same 40 parcels.

That’s the first query I’d run. For every eligible customer, add up what they actually paid for delivery over the last 12 months. Include the people who paid nothing. If the app already gives free delivery on large baskets, counting every order at ₹50 will overstate the savings.

| Last year’s orders | Delivery fees paid | Saving with a ₹1,500 pass at the same frequency |
| ------------------ | -----------------: | ----------------------------------------------: |
| 20                 |             ₹1,000 |                                           −₹500 |
| 30                 |             ₹1,500 |                                              ₹0 |
| 40                 |             ₹2,000 |                                           +₹500 |

The people with the clearest reason to sign up are the very people you already earn the most delivery fees from.

I’d use that history to pick prices worth testing. At ₹1,200 the customer breaks even at 24 deliveries, at ₹1,500 it’s 30, and at ₹1,800 it’s 36. Look at how many people fall between those cutoffs. Those are the shoppers whose decision might change when we move the fee by ₹300.

### What if we sell a ₹49 weekend pass first?

Suppose the people who buy it place three orders that weekend. Everyone else averages one. Can we tell the CEO we got our 3×?

I might have bought the pass on Friday because I already knew I had three things to order. My shopping plans explain why I bought the pass. You’ve assumed the pass explains my shopping plans.

That’s **selection bias**. Even if we knew exactly how a weekend pass performed, I’d hesitate to multiply the result by 52. I’m quite happy to bet ₹49 on this weekend. Asking me to part with ₹1,500 today is a different question.

## 2. Can we learn anything before building a membership?

Imagine I’ve just ordered a bedsheet. Five minutes later I remember I need pillow covers. Do I pay another ₹50 to have them delivered, or wait till my next order?

That’s a decision we can study with the wallet the app already has.

I’d take 2,000 eligible customers and randomly split them in half, balancing the groups by how often they’ve ordered in the past.

- **1,000 customers** keep paying the usual delivery fee.
- **1,000 customers** get ₹500 in clearly labelled delivery credits, valid for 30 days. The app applies ₹50 automatically to each of their first ten deliveries.

We can cap our exposure at ₹5 lakh. We can also run this without building subscription billing or renewals.

If the app has reward coins instead, we could randomly grant enough coins for the same benefit. I’d avoid comparing people who earned enough coins with people who didn’t. How do you earn more coins in the first place? By shopping more.

### Here’s what happened in our example

| Orders placed                 | Usual fees | Delivery credits |
| ----------------------------- | ---------: | ---------------: |
| First 30 days                 |      1,500 |            2,000 |
| Next 30 days, credits expired |      1,500 |            1,200 |
| **Total**                     |  **3,000** |        **3,200** |

On day 30, you’d have reported 500 extra orders. By day 60, the gap is down to 200. Some customers may simply have brought next month’s shopping forward.

The team issued ₹5 lakh in credit. Customers used only ₹1 lakh. At ₹50 in merchandise margin per extra order before delivery, those 200 extra orders contribute ₹10,000 against ₹1 lakh of waived fees. We’re ₹90,000 behind over 60 days, assuming the usual fee covers delivery. That gives us a reason to test a paid pass.

And I’d look at what happened to those pillow covers. Did we sell an extra item, or did we send two delivery partners to fulfil what used to be one basket? That’s why I’d pull item margins and delivery costs alongside order counts.

We’ve learnt something about what happens when delivery feels free. We still haven’t asked anyone to pay for it.

## 3. Where does the ₹1,500 price come from?

Let’s build a one-year estimate for one shopper. Say we expect 30 orders without a pass and 50 with one. These are assumptions we’ll test later.

To keep the arithmetic simple, every order leaves us ₹50 after product and other variable costs, **before delivery**. Each delivery costs us ₹50. Customers without a pass pay that ₹50 themselves.

| Annual contribution     |    No pass | ₹1,500 pass |
| ----------------------- | ---------: | ----------: |
| Orders                  |         30 |          50 |
| Merchandise margin      |     ₹1,500 |      ₹2,500 |
| Delivery fees collected |     ₹1,500 |          ₹0 |
| Pass fee                |         ₹0 |      ₹1,500 |
| Cost of delivery        |    −₹1,500 |     −₹2,500 |
| **Money left**          | **₹1,500** |  **₹1,500** |

Because the usual fee covers delivery exactly, the business gives up ₹1,500 in old delivery fees and spends ₹1,000 shipping the 20 extra orders. Those extra orders bring in ₹1,000 of merchandise margin. So the pass needs to cover the remaining **₹2,500 − ₹1,000 = ₹1,500** to leave us as well off as before.

That’s the break-even price for this shopper. Change the shopper and the answer changes.

![Two customers each place 50 orders with a ₹1,500 pass. Compared with 20 orders without it, the business gains ₹500. Compared with 40 orders, it loses ₹500.](@/assets/images/shipping-pass-shoppers.svg)

Here’s the part I’d push back on in the interview. Suppose the CEO is right and our 30-order shopper actually triples their orders to 90. How much better off are we?

**Exactly ₹0.** Each extra order brings in ₹50 and costs ₹50 to deliver. If the extra orders are small enough to leave only ₹35 before delivery, each one costs us ₹15.

That’s why I’d ask Finance for the margin on the _extra_ baskets before I got too excited about 3×.

## 4. Would anyone actually pay ₹1,500?

I’d run a limited paid pilot with a fresh set of customers. We can use the existing payment page to sell the pass and waive delivery fees for those accounts. Anyone who pays gets the full year we promised.

I’d randomly assign customers to four groups of 10,000 each, balancing past order frequency. One group gets no offer. The other three each see one price for the same pass. The price stays fixed for that customer.

For this exercise, customers accept or decline on day one. We then follow **everyone assigned** for 365 days, including people who ignored the offer and people who never ordered.

Imagine the year is over and these are the results.

| Annual offer | Buyers | Total orders | Contribution per assigned customer |
| ------------ | -----: | -----------: | ---------------------------------: |
| No offer     |      0 |     1,80,000 |                               ₹900 |
| ₹1,200       |  4,000 |     2,80,000 |                               ₹880 |
| ₹1,500       |  2,000 |     2,24,000 |                               ₹920 |
| ₹1,800       |    800 |     1,90,000 |                               ₹894 |

At ₹1,200 we sold the most passes and generated a lakh more orders than the comparison group. **We also gave up ₹2 lakh.**

At ₹1,500, we made ₹20 more per eligible customer. Multiply that by 10,000 and we’re ahead by ₹2 lakh, before fixed programme costs.

![Compared with the no-offer group, annual contribution per assigned shopper fell ₹20 at ₹1,200, grew ₹20 at ₹1,500 and fell ₹6 at ₹1,800.](@/assets/images/shipping-pass-prices.svg)

For example, the ₹1,500 group paid ₹30 lakh in pass fees. Members placed 1 lakh orders, leaving 1,24,000 orders from non-members at ₹50 contribution each. That’s ₹30 lakh + ₹62 lakh = ₹92 lakh, or ₹920 per person.

### Did we get our 3×?

Members averaged 50 orders. The no-offer group averaged 18. That’s 2.78×, tantalisingly close to what the team promised.

But we chose who **saw** the offer. Customers chose who **bought** it. Put the 8,000 people who declined back in, and we get 22.4 orders per customer versus 18. Offering the pass increased order frequency by an estimated **24.4%**. We can’t credit the pass for everything its buyers did.

## 5. Why did charging ₹300 more make us less money?

This is the bit I’d want you to work out before scrolling down.

At ₹1,500, members averaged 50 orders. At ₹1,800, members also averaged 50 orders. We collected ₹300 more per member for exactly the same number of deliveries.

How did we go from making money to losing it?

I’d look at who was still buying the pass.

| Among buyers               | ₹1,500 offer | ₹1,800 offer |
| -------------------------- | -----------: | -----------: |
| Ordered 20 times last year |        1,200 |          100 |
| Ordered 40 times last year |          800 |          700 |
| Average orders last year   |           28 |         37.5 |

At ₹1,800, seven out of eight buyers were already ordering 40 times a year. They’d been paying ₹2,000 for delivery. Even at the higher price, we were still offering them a ₹200 saving on their usual shopping.

This helps explain the result. The comparison with the randomly assigned no-offer group is what tells us whether the offer made money. Last year’s behaviour alone can’t tell us what those buyers would have done this year.

### Would I sign off on ₹1,500?

I’d take ₹1,500 into a second test. I’d hold off on a nationwide launch.

The ₹1,500 group placed 44,000 extra orders. Divide our ₹2 lakh advantage by 44,000 and we have **₹4.55 of room per extra delivery**.

If delivery costs rise by ₹5 across the business and customer prices stay fixed, those extra deliveries cost another ₹2.2 lakh relative to the comparison group. We’re now ₹20,000 behind.

Before expanding, I’d check actual delivery costs by location, include support and refund costs, and confirm the result on fresh customers. I’d want the uncertainty range around the gain to clear the cost of running the programme. Renewals are a separate decision once we see who pays for a second year.

### How I’d close the interview

> “I’d retest ₹1,500. It earned the most per customer we offered it to, but a ₹5 change in delivery cost wipes out the gain. Before expanding, I’d find out whether we’re getting more shopping from the same households or simply delivering their shopping in more parcels.”

## Try the pricing problem in SQL

[Download the PostgreSQL exercise with sample data and worked answers](/examples/shipping-pass.sql). Run it in a fresh session. It creates temporary tables for the wallet pilot and the separate annual test.

### Which offer earned the most?

`assignment` has one row per assigned customer. `order_totals` has one row per customer with orders during the 365 days. The fee is recorded once, even if a member orders 50 times.

```sql
CREATE TEMP VIEW pass_results AS
SELECT a.customer_id, a.offer_rs, a.fee_paid, a.prior_orders,
       coalesce(o.orders, 0) AS orders,
       a.fee_paid + coalesce(
         o.margin_before_shipping + o.shipping_collected
         - o.delivery_cost, 0
       ) AS contribution
FROM assignment a
LEFT JOIN order_totals o USING (customer_id);

SELECT offer_rs, count(*) AS assigned,
       count(*) FILTER (WHERE fee_paid > 0) AS buyers,
       sum(orders) AS total_orders,
       round(avg(contribution), 2) AS rs_per_customer
FROM pass_results
GROUP BY offer_rs
ORDER BY offer_rs;
```

You should see 10,000 customers in every group. The ₹1,500 offer returns ₹920 per customer against ₹900 without an offer. An inner join would lose customers with zero orders, including anyone who bought a pass and never used it.

### Who bought at each price?

```sql
SELECT offer_rs,
       count(*) FILTER (WHERE prior_orders = 20) AS lighter,
       count(*) FILTER (WHERE prior_orders = 40) AS heavier,
       round(avg(prior_orders), 1) AS prior_avg,
       round(avg(orders), 1) AS member_avg
FROM pass_results
WHERE fee_paid > 0
GROUP BY offer_rs
ORDER BY offer_rs;
```

This time we deliberately keep only buyers. We’re describing who bought the pass. To measure the financial impact, go back to the first query.

Try changing the ₹5 cost increase in the final query in the download to ₹4. Would you still recommend the same price? How much would be left to pay for the programme?
