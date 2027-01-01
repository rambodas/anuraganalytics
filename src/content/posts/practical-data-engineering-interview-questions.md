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

You’ve just copied 10 lakh orders from a shopping app into the database your team uses for reporting.

You check the number of orders. Exactly 10 lakh on both sides.

You check the total order value. ₹50 crore on the app. ₹50 crore in your table.

“Lovely,” says your interviewer. “Can I use your table to credit loyalty points to customers?”

**Would you say yes?**

When you’re preparing for your first data engineering interview, it’s easy to get stuck wondering which tool the interviewer wants to hear about. Give yourself a minute with a pen and paper. Can you come up with three orders that pass both checks and still leave a customer short of points?

That’s how I’d practise these 20 questions. Try answering each one out loud before reading on. The SiteCatalyst story in question 6 happened to me. The other situations and the numbers are made up. The two SQL examples use PostgreSQL.

## What actually arrived?

### 1. The counts and revenue match. How could an order be missing?

Imagine three customers each place a ₹500 order. Here’s how many times each order shows up.

| Order ID | In the app | In your table |
| -------- | ---------: | ------------: |
| A        |          1 |             1 |
| B        |          1 |             2 |
| C        |          1 |             0 |

Three rows and ₹1,500 on either side. If we issue points for every row, B gets rewarded twice and C gets nothing.

I’d hold the points run. **What should appear exactly once?** For this file, it’s an order. For a bank statement, it might be a transaction. Two purchases of ₹500 are perfectly fine. Two copies of the same purchase need a closer look.

Here’s a quick check you can run on the three rows we copied.

```sql
SELECT order_id, COUNT(*) AS copies
FROM (VALUES ('A'), ('B'), ('B')) AS orders(order_id)
GROUP BY order_id
HAVING COUNT(*) > 1;
```

You’ll get one row back showing B with a count of 2. How do you find C? You can’t, if all you have is your table. You need the original list.

For the real job, I’d take both lists up to the same cutoff time. Check which IDs are missing, extra or repeated, then compare the customer and the amount that earns points for each order.

### 2. The file arrived at 6 am. Why is the dashboard still showing yesterday’s numbers?

I’d open the file and look at the dates inside. Someone could have sent yesterday’s file again with today’s date in the name.

Now suppose you get a file every hour from each store. Bengaluru sent all 24. Chennai stopped sending them after lunch. The latest sale in the combined file is only a minute old. Your check passes.

Keep a list of **who should send what, and by when**. Tick off each delivery as it arrives. Ask stores to send an empty file even when they sell nothing. That’s how you tell a quiet afternoon from a broken upload.

### 3. A ₹499 order now shows up as ₹49,900. Why did every schema check pass?

Think of the **schema** as the headings on an Excel sheet and the kind of value you expect under each one.

If someone renames `amount` to `amount_paise`, your job can spot that the column it needs is missing. Hold the new file in a separate table, alert the team that sends it and agree on the change before updating your reports.

Here’s the trickier case. They keep the heading `amount` and start sending paise. Both 499 and 49,900 are whole numbers. The file looks fine.

Pick a real receipt and follow it through the report. Once you find when the switch happened, correct the affected dates. For money, weights or distances, **write the unit into the column name** and keep a worked example everyone agrees on.

### 4. Customer IDs went from 2% missing to 40%. Do you stop the pipeline?

I’d ask what changed for those customers. Did the app start allowing people to shop without signing in? Or are signed-in shoppers suddenly losing their IDs too?

Take 100 orders with 40 blank IDs. Break them down by app version and checkout type. If all 40 came from signed-in customers on the latest Android update, you’ve given the app team somewhere to start.

**Which numbers can we still trust?** If order IDs and amounts match the payment records, we can still report sales. I’d pause the repeat-customer report. Giving all 40 blanks the same ID would create one remarkably loyal shopper.

Keep the original rows so you can fix the missing IDs when the app team resends them. Check the missing rate for signed-in shoppers before refreshing the affected reports.

### 5. Every API request succeeded. How did you skip 100 orders?

Say you ask another system for its list of open orders, 100 at a time. You get orders 1 to 100. While you save them, the warehouse ships all 100 and they disappear from the list.

Orders 101 to 200 are now on page one. You’ve already moved on to page two.

Whenever you download a list in parts, ask **what happens if the list changes halfway through**. Can the system give you a copy frozen at the time you started? If it records each change in order, you could also work through that log. Save your place only after you’ve saved the rows.

## What did the join change?

### 6. Most tasks finish in a minute. Why does one run for an hour?

Early in my career, SiteCatalyst sent us millions of rows with `CID = 1`. Our data cleaning jobs broke when we tried to join the tables.

Imagine splitting a pile of forms among ten people by surname. One person gets everyone whose surname starts with S. Now imagine half the forms are for people called Sharma.

That uneven split is called **data skew**. I’d check how many rows each task got and count how often the most common IDs appear in each table. There’s a second problem worth checking while you’re there.

| Rows with the same ID | Matches per row | Rows after the join |
| --------------------: | --------------: | ------------------: |
|               20 lakh |               1 |             20 lakh |
|               20 lakh |             100 |            20 crore |

Each row on the left gets [a copy for every match](https://www.postgresql.org/docs/current/queries-table-expressions.html#QUERIES-JOIN) on the right. Sharing the work evenly will still leave you with 20 crore rows in that second example.

I’d ask what `1` means. If it means “unknown”, keep those visits in the traffic count and leave them out of customer matching. If it’s a real ID, check whether all those matches make sense. Only then would I look at [sharing the work more evenly](https://spark.apache.org/docs/latest/sql-performance-tuning.html#optimizing-skew-join).

### 7. An order has three items and two payments. How many rows will a join produce?

You buy a shirt, a belt and a cap. You pay ₹400 by card and ₹100 from your wallet.

Join the two lists using only the order ID. The shirt gets both payments. So do the belt and the cap. That’s six rows, and suddenly you’ve “paid” ₹1,500.

Before joining two tables, finish this sentence. **“I want one row for every \___.”**

If the answer is “order”, add up payments per order and items per order separately. Then join the two summaries. Your ₹500 order should still be worth ₹500. If you want a row per item, you’ll need a rule for dividing the payment among the three items.

### 8. You used a left join. Where did the customers with no orders go?

Suppose you want to count paid orders for **every customer**, including those who’ve never bought anything.

A left join keeps everyone on your customer list. But if you then tell SQL to keep only rows where the order status is “paid”, what happens to someone with no order at all? They have no status. You’ve just filtered them out.

Tell SQL which orders qualify while it’s looking for matches. Here `customers` has one row per customer and `orders` has one row per order. Every order has an ID.

```sql
SELECT c.customer_id, COUNT(o.order_id) AS paid_orders
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
 AND o.status = 'paid'
GROUP BY c.customer_id;
```

Try it with three people. One never ordered, one cancelled their only order and one placed two paid orders. You should get **0, 0 and 2**. We count order IDs because `COUNT(*)` would count the row we kept for each of the first two people.

### 9. A customer moved to Pune in June. Why did Bengaluru lose sales in April?

Because the report looked up her address today and used it for every order she’d ever placed.

I’d ask, “Do we want to know where she lives now, or where we delivered the parcel?” For deliveries, the address saved on the April order will do.

The same thing happens when a salesperson changes teams or a shop changes owners. If you need to know who was in charge at the time, [keep the old and new records with their dates](https://www.kimballgroup.com/data-warehouse-business-intelligence-resources/kimball-techniques/dimensional-modeling-techniques/type-2/). Check an order just before the handover and one just after it. Each should belong to one team.

### 10. A cancelled order shows up as packed again. Which update wins?

Think of two messages stuck on a patchy network. The warehouse packed the order at 10 am. The customer cancelled it at 10:05. The “packed” message finally reached us at 10:10.

**The last message to arrive can be old news.** Ask the team sending updates how to tell which came later. If they number each change to an order, keep the highest version as its current status. Try sending versions 8, 7 and 8 again. If 8 says “cancelled”, that order should stay cancelled.

## Can you run it again safely?

### 11. The job wrote the data and crashed before reporting success. Do you retry?

You’re paying for tea. The app freezes. Do you immediately pay again? I’d probably ask the shopkeeper, “Bhaiya, did you get the money?”

Same question here. **What went through the first time?** Check the records that actually landed. A job can finish saving all 500 orders and crash before it tells you it’s done.

If you get a complete file for Monday, you can check it separately and replace Monday’s rows in one go. If you store one row per order, use the order ID to recognise a repeat and update the existing order when needed.

Here’s the test. Run Monday’s file twice. You should still have the same 500 orders, with the same amounts. In an interview, you’ll hear this called [idempotency](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html).

### 12. A payment happened on Sunday and reached you on Tuesday. Which day gets it?

Sunday, if Finance is asking when the customer paid. Tuesday, if your manager wants to know how many records your team received that day.

Save both times. Then use the arrival time to find what’s new and the payment time to work out which day’s sales to update.

This comes up with late deliveries, refunds and app activity too. Ask how late records usually arrive. If you only revisit the last two days, **where does a correction from last month go?** Flag older arrivals for a separate run that corrects the days they belong to.

### 13. You load every new and updated record. Why are deleted products still on sale?

Try this in a spreadsheet. Delete a row. Now filter for rows edited today. How would you know which one disappeared?

Ask the team sending you data to pass along the IDs they removed. Another option is a regular, complete list of active products. Compare it with the products you’re still showing.

Before you remove anything, check that you received the whole list. If every seller in Karnataka disappeared overnight, I’d check for a missing file first.

### 14. How would you correct 30 days of data while today’s job is running?

Suppose it’s 1 July and we’ve just discovered a mistake in June’s sales. I’d ask you to show me where your code decides which day to read and which day to replace.

If it always says “yesterday”, running it 30 times on 1 July means you’ve fixed 30 June very thoroughly.

Here’s how I’d do a **backfill**, which simply means going back and filling in or correcting older data.

1. Let the person running the job choose a date. Use that date for both reading and writing.
2. Try 1 June in a separate table. Check an order you know was wrong and one you know was right.
3. Replace only the dates you’ve checked. Work in small batches so today’s job can finish on time. Keep two jobs from changing the same date together.
4. Check which reports use those dates. Fixing 30 June can change the seven-day average shown on 6 July.

That last step is easy to forget. Someone will still be looking at the wrong number on Monday if you only fix the table behind the report.

### 15. Your table has one row per customer. Why did everyone get two coupons?

The first run sent the coupons. The reply never came back. The second run sent them again.

Question 11 was about what got saved. Here, something has already happened to a customer. Deleting a row won’t get the coupon back.

For a one-coupon-per-customer offer, I’d send the customer ID and campaign ID together every time. Ask the coupon service to recognise that pair and return the original coupon on a retry. If it can’t, check what it has already issued before sending anything again.

[Now try this with 100 refunds.](/practice/#retries) How many would you retry?

## Will it hold up in production?

### 16. Do you need real-time data for a grocery app?

“What would you do differently if I gave you the number five minutes sooner?”

A store has just sold its last packet of milk. The next shopper would quite like us to update the app now. The person placing tomorrow’s order with the dairy at 6 pm might be happy with a complete count at 5:30.

Ask each team **how old the number can be before they make a bad decision**. That tells you where you need updates as things happen and where checking once an hour or once a day will do.

### 17. A query for yesterday reads two years of data. Where do you start?

Imagine two years of invoices filed by the day the customer placed the order. I ask you for everything **delivered** yesterday. Which folders do you open?

Yesterday’s folder won’t be enough. Some of those orders were placed last week.

A database can organise a large table into smaller sections called partitions. Check how yours is organised and [which sections the query reads](https://docs.cloud.google.com/bigquery/docs/querying-partitioned-tables). If the team asks about deliveries every morning, it may be worth keeping a separate summary by delivery date.

Compare the results with the original query. My first test would be an order placed last month and delivered yesterday.

### 18. The data is still 10 GB. Why is the job suddenly four times slower?

I’d find out **where the extra time went**. Was the job waiting to start? Reading the files? Joining tables? Saving the answer?

Suppose reading took two minutes last week and twenty today. You used to receive 100 files. Today you received 1 lakh. Even opening that many files takes time.

Combine a day’s worth of small files into a few larger ones and run the same job again. Keep everything else the same. Did the reading time come down? Did you get the same rows? If the delay was in the join, I’d go back to question 6.

### 19. The dashboard briefly shows zero sales every morning. How do you fix it?

At 8 am your job empties the sales table. At 8:06 it finishes putting the new numbers in. Guess when the business head opens the dashboard.

I’d build the next version in a separate table while everyone keeps using the last complete one. Once the checks pass, switch readers over in one go. One way to do that is a [database transaction](https://www.postgresql.org/docs/current/tutorial-transactions.html), which lets a group of changes take effect together.

Try stopping the job halfway through a test. People should still see the previous numbers, along with the time they were last updated. This works for files too. Finish writing the new file before sharing it.

### 20. You fixed the table. Can you close the incident?

Remember the loyalty points?

At 9 am the loyalty team downloaded your file. At 9:15 you fixed the table. At 9:30 they’ll issue the points.

**Which file are they about to use?**

I’d call them straight away. If they haven’t sent the points, ask them to hold the run and confirm they’ve loaded the corrected file. If points have already gone out, check each customer’s balance against what they earned. Work with the team to correct only the differences.

Whenever you fix bad data, follow it as far as it travelled. Who downloaded it? Which reports used it? Has anyone already acted on it? Put the check that would have caught the mistake before that first handover.

## How I’d practise for the interview

Take one job you’ve built, even if it just moves data from an Excel file into a table. Ask a friend to change one thing without telling you. They could send the same file twice, rename a column or leave out a day.

Now walk them through how you found the problem. Show them one record that was wrong, what you changed and how you checked the result.

Here’s how I’d answer that opening question in an interview.

> I’d ask the loyalty team to hold off for a minute. Say we copied my ₹500 order twice and missed yours for the same amount. The totals would still match. Can I see the list of orders they’re about to use? I’d like to check who’s getting those points.

If you can explain it that clearly, you’re well on your way.
