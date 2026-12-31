---
author: Anurag Das
pubDatetime: 2026-12-31T14:35:00+05:30
title: "Would I Still Choose a Career in Analytics in 2027?"
thumbnail: ../../assets/images/analytics-career-2027-cover.jpg
ogImage: ../../assets/images/analytics-career-2027-cover.jpg
slug: analytics-career-in-2027
difficulty: Easy
featured: true
draft: false
tags:
  - product-analytics
  - data-science
  - sql
description: "If AI does the work junior analysts used to learn from, how do you get good? Five things I’d practise and a four-month plan for your next interview."
---

Yes. And I’d still spend a fair bit of time learning SQL.

A young analyst working at a startup messaged me on LinkedIn. He wanted to switch jobs in four or five months. With AI getting so good, what should he learn to stay relevant?

One of the things I told him was to develop good business judgement.

There’s a fairly obvious follow-up question I wish more of us who give career advice would answer.

**If AI does the work we learnt from as junior analysts, where exactly is he supposed to get that judgement from?**

Think about the first time you joined two tables and doubled your company’s revenue. Congratulations on a fantastic quarter. Now try explaining it to Finance.

You pick one order and find three rows against it. One for each item. You’ve added the full order value three times. The next time someone sends you a table, you ask what each row represents.

That silly mistake taught you something. If an assistant quietly fixes it every time, you could ship ten perfectly good reports and miss the lesson.

I don’t know how many analytics jobs will disappear in 2027. Let’s assume AI makes parts of our work ten times faster. There’s an upside for someone starting out that I’m genuinely excited about.

You can now sit down with a problem, try an answer, have it picked apart and try again. All before your weekly catch-up with a senior analyst. And if you’re the only analyst at a small startup, you finally have someone to argue with.

Here’s how I’d make the most of that.

## 1. Learn how the business works, one order at a time

Imagine you work for a startup that delivers lunch to office parks in Bengaluru. On Monday morning your manager sends you this.

> Lunch deliveries fell 15% last week. Growth wants to send out a ₹50 coupon before lunch today. Can you take a quick look?

_This example is fictional. Both weeks had five working days._

I’d first check where we lost those lunches.

| Lunches delivered | Earlier week | Last week |
| ----------------- | -----------: | --------: |
| One office park   |        3,000 |     1,500 |
| Everywhere else   |        7,000 |     7,000 |
| Total             |       10,000 |     8,500 |

Here are last week’s numbers for that one park, Monday to Friday.

**300, 300, 300, 300, 300.**

Who would you call? What would you ask?

I’d call Operations. “Is there a limit on how many lunches we can sell at this park?”

Suppose they’d cut the daily limit to 300 while a delivery van was under repair. The van came back on Wednesday. Nobody changed the limit back. By 11 am the app was showing “Sold out”.

Imagine getting a ₹50 coupon at 11:15 for a lunch you can’t order.

If those five identical numbers made you pause, you’ve already done a bit of the job. The next bit is finding out who sets that limit, how much an extra trip costs and what happens to the unsold food.

**In your first week, ask someone to walk you through one order.** Follow the money until you can explain how much the company actually made on it.

## 2. Build an AI workflow you can trust

If the weekly review took me three days, I’d try to get it down to three hours. Here’s how I’d split the work.

1. **SQL** counts deliveries by park and day. If the total disagrees with the delivery team’s records, the report stops.
2. **Python** flags parks that sold out early and counts customers who tried to order afterwards.
3. **An AI agent** searches approved operations notes for those parks and dates. It drafts an explanation, links to the notes and flags anything it couldn’t explain.
4. **I check the evidence.** The note says the van broke down. Has anyone checked whether it’s back?

Start with one slow step in your own report. Run both versions side by side. Give the new one a week with missing data. See if it catches the problem. Include the time you spend correcting mistakes when you calculate hours saved.

You’ll have a reason to learn how an API lets your script request data from another system, or how MCP (Model Context Protocol) connects an assistant to approved tools. Use made-up data if you’re practising outside work.

## 3. Give yourself permission to be a great individual contributor

I’d let go of the idea that by a certain age I need five people reporting to me.

As an individual contributor (IC), I can find the problem, get Operations to confirm capacity, work with them to restore the limit and check that a customer can place an order.

Then I can go back after lunch. How many more meals did we deliver? How many arrived late? Did we make enough to cover the extra trip?

You can have a team of zero and still be the person everyone turns to when they need to make that call. That’s a career I’d be very happy to build.

## 4. Become ridiculously dependable

Let’s rewind to 10:30. Growth is about to send the coupon. Operations hasn’t called back. I’d send this message.

> Please hold the coupon for 30 minutes. The entire drop is at one park. We delivered exactly 300 lunches there every day last week. I’m checking whether we’ve capped orders. I’ll get back to you by 11, even if I’m still waiting for an answer.

**At 11, send the update.** It’s amazing how much trust you can build by doing that consistently.

I’d be willing to stretch on a difficult day, take on a problem outside my job description or spend the occasional weekend learning something useful. If the same report needs rescuing every Sunday night, though, I know what I’m automating on Monday.

## 5. Form an opinion before you ask AI for one

Suppose your AI assistant writes this in the weekly review.

> Restoring capacity will recover 1,500 lunches a week.

Would you put your name on that sentence?

We delivered 1,500 fewer lunches. **How many more would people actually have bought?** We don’t know. Someone who saw “Sold out” might have been checking the menu for a friend.

I’d look at how many different customers tried to order and how many eventually bought. Once the limit changes, I’d track sales, late deliveries and waste on comparable weekdays.

[Try the one-minute exercise on missed orders](/practice/#judgement) before reading the answer.

Here’s a habit I’d start today. Write down what you think happened, what you’d check first and what would change your mind. Then give your AI assistant this instruction.

> Act as my business head. Ask me one question at a time about my recommendation. Wait for my answer. If I make an assumption, ask me how I’d test it. Don’t solve the case for me.

You can use this even if you’re still looking for your first job. Try it with [this case about an 8% fall in sales](/posts/net-gmv-drop-root-cause-analysis/). Then check the assistant’s objections against the numbers yourself. It can be confidently wrong too.

## How I’d spend the four months before switching jobs

If your entire job right now is sending out the same Excel report every morning, you have a starting point.

**Month 1.** Ask the person who opens it, “When was the last time a number in this report made you do something differently?” Rebuild that metric in SQL. Check a few records by hand.

**Month 2.** Automate one recurring task. Record how long it took before and after, what broke and how you caught it.

**Month 3.** Take one problem to the person who can fix it. Agree on a small change and how to measure it. Put your statistics and experimentation skills to work. What would have happened if you’d left things alone?

**Month 4.** Go back and find out what changed. Write it up in one page. Try a second problem with less help. Leave confidential data at work.

When the interviewer asks what you did at that startup, imagine being able to say this.

> I thought we’d lost customers. Then I realised we’d stopped taking their orders. I nearly promised we’d recover the entire shortfall. Let me show you why I changed my mind and how we measured what we actually got back.

I’d happily spend the next twenty minutes of an interview on that answer.

## One last thing

If you spent two hours today writing a query that AI could have written in twelve seconds, please don’t write off those two hours.

**You were learning. Of course it took you longer.**

Tomorrow, let AI write a version. Compare it with yours. Find a case where one of them gives the wrong answer. If you can explain why, you’ve got better at your job.

After nine years in analytics, my own plan for 2027 is to automate as much of my work as I can and keep getting better at deciding what’s worth doing with the time I get back.

I’d still take that first analytics job. I’d just ask to spend a day with the people delivering lunch a lot sooner.
