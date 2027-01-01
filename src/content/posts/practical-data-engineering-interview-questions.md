---
author: Anurag Das
pubDatetime: 2027-01-01T23:00:00+05:30
title: "20 Practical Data Engineering Interview Questions and How I’d Answer Them"
thumbnail: ../../assets/images/data-engineering-questions-cover.jpg
ogImage: ../../assets/images/data-engineering-questions-cover.jpg
slug: practical-data-engineering-interview-questions
difficulty: Medium
featured: true
draft: false
tags:
  - sql
  - analytics-traps
  - data-science
description: "The row count matches. So does revenue. Can you still be missing orders? Work through 20 production problems with SQL, fixes and ways to test them."
---

You’ve moved 10 lakh orders from the app’s database into your warehouse. You count the rows on both sides. Exactly 10 lakh. You add up the order values. Both come to ₹50 crore.

Your interviewer asks, “Can I use this table to send customers their loyalty points?”

I’d want to run one more check. Would you?

Here are 20 questions I’d practise before a data engineering interview. If you’re an analyst who owns a daily SQL job, you can probably try a few of these on Monday morning.

The SiteCatalyst incident in question 6 happened to me. The other scenarios and all the worked numbers are illustrative. The SQL uses PostgreSQL.

## What actually arrived?

### 1. The counts and revenue match. How could an order be missing?

Suppose these are the only three orders we need to check. Each is worth ₹500. The numbers show how many times each ID appears.

| Order ID | Source | Warehouse |
| -------- | -----: | --------: |
| A        |      1 |         1 |
| B        |      1 |         2 |
| C        |      1 |         0 |

B’s customer could get points twice. C’s customer gets nothing. Finance can add up the rupees all day and still miss it.

**I’d compare the orders themselves.** Take the same closed batch on both sides. We expect one row per order. Here’s a small version you can run as is.

```sql
WITH source_orders(id, rupees) AS (
  VALUES ('A', 500), ('B', 500), ('C', 500)
), loaded_orders(id, rupees) AS (
  VALUES ('A', 500), ('B', 500), ('B', 500)
)
(SELECT 'missing', * FROM source_orders
 EXCEPT ALL
 SELECT 'missing', * FROM loaded_orders)
UNION ALL
(SELECT 'extra', * FROM loaded_orders
 EXCEPT ALL
 SELECT 'extra', * FROM source_orders);
```

You get one missing C and one extra B. The [`ALL` matters](https://www.postgresql.org/docs/current/sql-select.html#SQL-EXCEPT). Plain `EXCEPT` would miss the second copy of B.

For the points run, I’d include customer ID and eligible spend in that comparison too. I’d also check that every order ID is present and unique in the source. Both systems can agree on the same mistake.

### 2. The file arrived at 6 am. Why is the dashboard still showing yesterday’s numbers?

Open the file. An upstream job may have stamped a fresh filename on yesterday’s export. One current record can even fool a check on the latest timestamp.

**I’d check coverage.** If we expect 24 hourly batches from each of 12 warehouses, compare the 288 expected warehouse-hour pairs with the distinct pairs received. Have each warehouse explicitly report an empty hour. Now you can tell zero orders from a missing upload.

### 3. A ₹499 order now shows up as ₹49,900. Why did every schema check pass?

Both amounts fit in an integer. Someone could have switched the feed from rupees to paise.

**I’d trace one order to its receipt** and check which source versions changed. Agree on the unit and currency with the producer, use a name like `amount_paise` and test that a ₹499 receipt comes through as 49,900 paise. Hold the affected batches until you’ve identified the boundary. Dividing all of history by 100 would give you a second incident.

### 4. Customer IDs went from 2% missing to 40%. Do you stop the pipeline?

I’d first split the rate by app version and checkout type. Did we launch guest checkout, or did one Android release stop sending the ID for signed-in customers?

**I’d make the decision separately for each report.** We can still count paid orders if order IDs and amounts reconcile. I’d pause the repeat-customer report for the affected period. After the fix, check ID coverage among signed-in orders and rebuild that report from corrected records.

### 5. Every API request succeeded. How did you skip 100 orders?

You fetched the first 100 open orders. While you were processing them, a warehouse shipped those 100. The list shrank. You asked for rows 101 to 200 of the new list.

Which orders just got skipped?

**I’d ask for a snapshot or a change feed** with a stable position I can resume from. Save that position only after the corresponding rows are safely written. Test it by changing the list halfway through a download. A cursor is useful only if you know what the API promises when records move.

## What did the join change?

### 6. Most tasks finish in a minute. Why does one run for an hour?

Early in my career, SiteCatalyst sent us millions of rows with `CID = 1`. Our data cleaning jobs broke at the join step.

Here’s what I’d check today. For each table, count how often each key appears in the batch. Then look at the busiest keys on **both** sides.

| Rows for one CID | Matching rows on the right | Inner join output |
| ---------------: | -------------------------: | ----------------: |
|        2,000,000 |                          1 |         2,000,000 |
|        2,000,000 |                        100 |       200,000,000 |

In the first case, a distributed job might send most of the work to one task. That uneven workload is called **skew**. In the second, the [join itself](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN) produces 100 matches for every row. Both can happen together.

I’d ask the source team what `1` means before dropping a single row. If it stands for “unknown”, keep the events separate from customer matching. If it’s valid, check why the lookup has 100 matches. Once the output is correct, inspect task sizes and [split oversized partitions where supported](https://spark.apache.org/docs/latest/sql-performance-tuning.html#optimizing-skew-join).

### 7. An order has three items and two payments. How many rows will a join produce?

Join both tables on order ID alone and you get six. Each payment appears three times. A ₹400 card payment and ₹100 of wallet credit suddenly add up to ₹1,500.

**Decide what one output row represents.** For an order summary, add up the items per order and the payments per order separately, then join the two summaries. Check that the order shows ₹500 paid. If someone wants payment by item, ask how to allocate that ₹100 across the items.

### 8. You used a left join. Where did the customers with no orders go?

You joined customers to orders, then filtered the result with `WHERE o.status = 'paid'`. Customers with no matching order have a missing status, so the filter drops them.

**Put the payment condition in the join.** Try this on one row per customer and one row per order, with non-null order IDs.

```sql
SELECT c.customer_id, COUNT(o.order_id) AS paid_orders
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
 AND o.status = 'paid'
GROUP BY c.customer_id;
```

Test three customers. One has no orders, one has only a cancelled order and one has two paid orders. You should get **0, 0 and 2**. Try replacing `COUNT(o.order_id)` with `COUNT(*)` and see what happens to the first two.

### 9. A customer moved to Pune in June. Why did Bengaluru lose sales in April?

The report looks up the customer’s current city every time it runs. First ask what “city” means. For a delivery report, the address on the order may be all you need.

**If you need the customer’s home city at purchase**, keep [dated versions of the profile](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/). Match the order from the start of a version up to, but excluding, its end. Test the instant of the move. Exactly one version should match.

### 10. A cancelled order shows up as packed again. Which update wins?

The app sent version 7, “packed”, and then version 8, “cancelled”. A network delay delivered version 7 last. Sorting by the time your warehouse received the events would reopen the order.

**Use the source’s ordering rule.** If versions increase per order, update the current state only when a higher version arrives. Replay 8, 7, 8. You should still see “cancelled”. If two different statuses share version 8, flag the conflict for the producer.

## Can you run it again safely?

### 11. The job wrote the data and crashed before reporting success. Do you retry?

I’d first check the destination for the batch ID. The scheduler knows it lost contact. The database knows whether the write committed.

**Make a repeat run safe.** For a complete daily snapshot, validate the replacement first, then swap in just that day’s data atomically. For individual events, enforce a stable event ID and handle repeats on write. Run the same input twice and compare all business columns. This is what [idempotency](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html) means in practice.

### 12. A payment happened on Sunday and reached you on Tuesday. Which day gets it?

For a report on when people paid, Sunday. For a report on how much data the pipeline received, Tuesday. You’ll need both timestamps.

**Read new arrivals and update the business dates they affect.** A load that only looks for payments made since Monday will miss this one. Test a late payment at 11:59 pm IST on Sunday. Sunday’s total should increase once, even if you run Tuesday’s load twice.

### 13. You load every new and updated record. Why are deleted products still on sale?

An incremental query on `updated_at` can’t find a row the source has physically removed.

**Ask the catalogue team for deletion events.** If they can only send full snapshots, compare active IDs against a verified complete snapshot for the same catalogue. A missing file for Karnataka could otherwise look like every seller in the state quit overnight. Test a genuine deletion and an incomplete feed separately.

### 14. How would you correct 30 days of data while today’s job is running?

I’d give the repair job explicit dates and run one day into a separate table first. I’d compare order IDs, totals and the exact records we expected to change. Then I’d process the remaining dates in batches, keeping enough capacity for today’s run.

**Check what reads those dates.** A correction to 1 June can affect a trailing seven-day average all the way through 7 June. Recompute the affected outputs, prevent two jobs from writing the same date at once and verify today’s load finished on time.

### 15. Your table has one row per customer. Why did everyone get two coupons?

The coupon service issued the first batch. Its reply timed out. Your job sent the request again.

**Give each promised reward a stable ID.** If the offer is one coupon per customer per campaign, the campaign and customer together can identify it. The issuing service must recognise a repeat request and return the original result. If it can’t, reconcile uncertain requests against its ledger before retrying. Test by losing the reply after a successful issue.

[Try the one-minute retry question](/practice/#retries) before moving on.

## Will it hold up in production?

### 16. Do you need real-time data for a grocery app?

I’d ask, “What will someone do in the next five minutes if we give them this number?”

If a store just sold its last packet of milk, the next shopper cares immediately. The buying team placing tomorrow’s replenishment order at 6 pm may be perfectly happy with a 5:30 pm snapshot.

**Agree on a deadline for each decision.** For availability, measure the delay from the sale to the item disappearing from the app. For replenishment, count how often complete numbers reach the buyer before the cutoff. Those answers tell you where a streaming pipeline earns its cost.

### 17. A query for yesterday reads two years of data. Where do you start?

I’d open the query plan and look at the bytes read. Suppose the warehouse stores orders in daily sections called partitions, organised by `order_date`. The analyst filtered on `delivered_at`. An order delivered yesterday could have been placed weeks ago.

**Use a layout that suits the question.** For a daily deliveries dashboard, build a table partitioned by delivery date and filter directly on that date. Compare the result and bytes read before and after. Adding an order-date filter just to [skip partitions](https://docs.cloud.google.com/bigquery/docs/querying-partitioned-tables) could quietly drop late deliveries.

### 18. The data is still 10 GB. Why is the job suddenly four times slower?

Last week the job read 100 files. Today it opens 100,000. I’d check how much time it spends listing and opening files before changing the size of the cluster.

**Try combining the small files** for one day into larger ones. Run the same query with the same resources under comparable cache conditions. Compare start-up time, total runtime and results. If it helps, change how often the writer creates files. Leave enough files for several workers to read in parallel.

### 19. The dashboard briefly shows zero sales every morning. How do you fix it?

Watch the refresh while it runs. If the job clears the live table at 8:00 and finishes loading at 8:06, anyone opening the dashboard at 8:03 gets a rather exciting start to the day.

**Build the replacement out of sight.** Check it, then publish it in one operation your database supports, such as a [transaction](https://www.postgresql.org/docs/current/tutorial-transactions.html). Stop a test load halfway through. Readers should still see the last complete version and its actual refresh time.

### 20. You fixed the table. Can you close the incident?

At 9 am the loyalty team downloaded the faulty orders from question 1. You repaired the table at 9:15. At 9:30 their job will issue points from the file sitting on their server.

**Call the loyalty team first.** If they haven’t issued points, stop the run, replace the file and confirm which version they loaded. If they have, compare the points ledger with the correct entitlements. Agree on corrections for the affected customers and verify the final balances. Replaying the entire file could reward everybody else twice.

Then add the missing check before the next export. Give someone ownership of the alert and tell them which job to pause if it fires.

## How I’d practise for the interview

Pick a pipeline you know well. Draw three boxes on a piece of paper. Where does the data come from? What does your job change? Who acts on the result?

Now ask a friend to pick a box and break something. Give yourself a minute to explain what you’d inspect first, what you’d do while you’re still investigating and how you’d prove the repair worked.

For the loyalty question, here’s the answer I’d be happy to hear.

> I’d hold the points run. The totals agree, but we could still be paying the wrong people. Give me the file the loyalty team actually received and the list of eligible orders at the same cutoff. I’ll compare them by order, customer and eligible amount. Has anyone issued the points yet?

That last question changes the entire job.
