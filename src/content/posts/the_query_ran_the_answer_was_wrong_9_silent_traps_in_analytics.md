---
author: Anurag Das
pubDatetime: 2026-11-29T14:16:00+05:30
title: "The Query Ran. The Answer Was Wrong: 9 Silent Traps in Analytics"
slug: 9-silent-traps-in-analytics
featured: true
draft: false
tags:
  - analytics-traps
  - experimentation
  - risk-analytics
  - sql
description: "Lessons from 250+ logged corrections in experimentation and risk analytics. Why the most dangerous mistakes are the ones that never throw an error."
---

None of the worst mistakes I made this year threw an error.

Every one of them ran clean and produced a number that looked reasonable enough to put in front of a leader. That is what makes them dangerous. A query that crashes costs you five minutes. A query that runs and is wrong costs you a decision, and then your credibility when someone finds it.

I work on growth experimentation and analytics in e-commerce payments: A/B tests, customer segments, and the reviews where those numbers turn into decisions. For the past several months I have done most of that work alongside an AI assistant, and I kept a running ledger of every correction, pushback and logic change. It now has more than 250 entries. Most of them share one property: **the output looked fine.**

Below are the nine traps that came back most often, grouped by where they hide. Each comes with the tell that gives it away and the fix. The charts and worked examples use made-up numbers to show the mechanism; the few figures from my own work are ratios, not amounts.

---

## Part 1: Traps in the SQL

### 1. Your database can round away your answer

In Redshift, writing `x * 1.0 / y` to get a decimal rate keeps the math in `DECIMAL` arithmetic, and depending on the inputs the result can come back with only four decimal places. A rate of `0.023456` (2.3456%) comes back as `0.0234` (2.34%).

On a single rate, nobody notices. On the difference between two rates, it is lethal. Test effects are usually a few basis points (bps, hundredths of a percent), and the fourth decimal place of the fraction (`0.0001`) is exactly one bps. Truncate a `2.3401%` holdout and a `2.3199%` treatment and the gap jumps from **2.02 bps** to **3.00 bps**: half again as large, from rounding alone.

| Arm | True rate | After `x * 1.0 / y` (4 decimals) |
| :--- | :---: | :---: |
| **Holdout** | `2.3401%` | `2.34%` |
| **Treatment** | `2.3199%` | `2.31%` |
| **Reported gap** | **`2.02 bps`** | **`3.00 bps`** (+49% inflation) |

```text
True gap:       |========| 2.02 bps
Truncated gap:  |============| 3.00 bps   (+49% from rounding alone)
```

This one cost me a full day, and it had overstated an impact estimate by about 40% before I caught it. The same bug later put locations into the wrong risk deciles, because rates that differed only in the fifth decimal place became ties.

* **Fix:** Cast to float before dividing: `CAST(x AS FLOAT8) / NULLIF(y, 0)`.
* **Habit:** Compute one rate by hand and check that the query returns it to the last digit.

---

### 2. A join at the wrong grain multiplies quietly

Two tables can both feel like "order data" and still sit at different grains. I once joined item-level refusals to item-level returns on the order ID instead of the item ID. Every return was copied onto every item in its order. No error, no warning, just more returns than ever happened, and a headline test result that moved noticeably once the key was fixed.

Suppose order `1001` has 3 items (`A`, `B`, `C`) and 2 returns (`B` and `C`):

```text
items (1 row per item)          returns (1 row per returned item)
order_id | item | units          order_id | item | returned
1001     | A    | 1              1001     | B    | 1
1001     | B    | 2              1001     | C    | 1
1001     | C    | 1

JOIN ON order_id -> 3 rows in, 6 rows out -> SUM(returned) = 6 (A paired with B & C's returns!)
JOIN ON item     -> 3 rows in, 3 rows out -> SUM(returned) = 2 (Exact)
```

* **Tell:** The row count. Count rows before and after every join. If a join was supposed to add columns and it added rows, stop.
* **Fix & Trick:** When you need an order-level number, like a fee, on an item-level table, do not join it at item grain. Park the full amount on one elected "carrier" row per order and put zero on its siblings, so `SUM` stays exact at every rollup.
* **Sub-trap:** Apply your date filter before you elect the carrier. Otherwise an order that straddles the window boundary elects an out-of-window row, the filter deletes it, and the fee vanishes.

---

### 3. Decide what NULL means, or the data decides for you

A "new customer" flag built on first purchase date has two opposite meanings:

| Meaning | Question asked | `NULL` first purchase means | Flag value |
| :--- | :--- | :--- | :---: |
| **Tenure** | "How new is this shopper?" | Never bought anything (as new as it gets) | `1` |
| **Acquisition** | "Did we win this customer?" | No purchase happened (not acquired) | `0` |

Same column, opposite answer. I shipped the wrong one once, and because never-purchasers clustered in one test arm, it tilted the comparison.

`NULL` also changes what your joins do. A `LEFT JOIN` followed by `WHERE status <> 'x'` silently drops every `NULL` row, because a comparison with `NULL` is never true. Your `LEFT JOIN` is now an `INNER JOIN`.

```sql
-- Looks like a LEFT JOIN, behaves like an INNER JOIN on NULL rows:
FROM orders o
LEFT JOIN statuses s ON o.id = s.order_id
WHERE s.status <> 'x'; -- NULL <> 'x' evaluates to UNKNOWN (filtered out)
```

The same care applies to any cohort flag in an experiment: define it on behavior from before the treatment could act. If the treatment changes who completes an order, a flag built on completed orders is already contaminated. Build it on checkout attempts instead.

* **Habit:** On the line where a flag is defined, write down what `NULL` represents.

---

## Part 2: Traps in the comparison

### 4. The blended rate moved because the weights moved

A blended rate is a weighted average. When it moves, either the segment rates moved or the mix moved, and the headline cannot tell you which.

In the example below, both customer segments improve from period 1 to period 2: the low-risk segment from `2.0%` to `1.8%`, the high-risk one from `10.0%` to `9.5%`. The blended rate still rises from `3.60%` to `4.88%`, because the high-risk segment grew from `20%` to `40%` of volume.

| Segment | Period 1 share & rate | Period 2 share & rate | Within-segment change |
| :--- | :---: | :---: | :---: |
| **Low-risk** | `80%` at `2.0%` | `60%` at `1.8%` | Improved (`-20 bps`) |
| **High-risk** | `20%` at `10.0%` | `40%` at `9.5%` | Improved (`-50 bps`) |
| **Blended** | **`3.60%`** | **`4.88%`** | **Headline rose `+128 bps`** |

```text
Period 1 (3.60%)
  + Mix effect (+160 bps, high-risk share grew 20% -> 40%)
  - Rate effect (-32 bps, actual customer behavior improved)
  = Period 2 (4.88%)   [Net headline: +128 bps]
```

Report the blend alone and you tell a leader that quality fell when it improved everywhere. This is Simpson's paradox, and in real data it hides in plain sight: a fast-growing low-risk channel that pulls clean volume out of the pool, or a city-tier "gradient" that disappears once you compare like-for-like customer cohorts within each tier.

* **Fix:** Split every change into a **mix effect** (shares moved, rates held at period 1) and a **rate effect** (rates moved, at period 2 shares). The two add up exactly to the total. Here the `+128 bps` headline is `+160 bps` of mix and `-32 bps` of behavior. Only the second number is about customers.

---

### 5. A pooled holdout invents effects

When two experiments overlap—say a product change and a reminder message reaching some of the same customers—adding their separate effects double-counts the overlap. The standard fix is to split customers into boxes (`only A`, `only B`, `both`), compare each box's treatment with that box's own holdout, and add up the units.

| Box | Holdout rate | Treatment rate | Treatment vs Holdout share |
| :--- | :---: | :---: | :---: |
| **Only A** | `2.0%` | `1.9%` | `59.5%` vs `60.0%` |
| **Only B** | `16.0%` | `15.2%` | `15.5%` vs `15.0%` |
| **Both** | `9.0%` | `8.6%` | `25.0%` vs `25.0%` |

The tempting shortcut is one pooled holdout rate across all boxes (e.g., `5.92%`). Because the boxes have very different baselines (`2%`, `9%`, and `16%`), a pooled holdout blends them, and any small difference in box mix between the arms turns into an "effect". In the example, a half-point mix difference inflates refusals avoided from `2,800` (box-by-box) to `3,500` (pooled)—a `+25%` jump with zero change in behavior. In my real work, the pooled version overstated the impact by `6.8%` from arithmetic alone.

* **Rule:** Units add up across boxes, and so does impact expressed in units or in bps of the whole. Rates and rate differences never do.

---

### 6. A shrinking holdout manufactures a spike

Experiments often dial up: the holdout shrinks from half of traffic to a sliver as confidence grows. In the weeks after the change, the gap between treatment and holdout can jump. It looks like the effect is accelerating. Usually it isn't.

```text
Weekly rate:
11.5% |                 /\   <-- Holdout spikes after 50% -> 5% dial-down (340 bps gap)
 9.0% |----------------/  \----- Holdout baseline (W1-W6: 100 bps gap)
 8.0% |========================  Treatment (flat the entire time)
      +--------------------------
        W1..W6         W7..W12

Holdout volume:
 50K  |=======|                  W1-W6 (50% traffic)
  5K  |       |==|               W7-W12 (5% traffic, -90% volume)
```

* **Tell:** Which line moved. If the holdout lurches while the treatment line stays flat, the spike came from the holdout: a much smaller group, and a differently composed one, since customers randomized after the change are not like the ones already in the test. A real change in effect shows up in the treatment line.
* **Habit:** Plot both arms, never just the gap. Mark every dial change on the chart, and flag any period where holdout volume fell by more than half versus the period before.

---

### 7. Your A/B tool may measure the offer, not the product

Most experiment tools read customers in a window around a trigger event, such as being shown an offer. That breaks when accepting is permanent: once a customer opts in, they are in the product for good and stop generating new triggers.

```text
Month 1: [======= 100% still triggering =======]
Month 2: [===== 70% triggering =====][== 30% accepted & invisible to trigger ==]
Month 6: [== 25% leftovers ==][======= 75% accepted & invisible to trigger ======]
```

Run that for a few months and the trigger stream fills up with whoever has not accepted yet. The best customers accepted early and left the read. What remains is a late-arriving, adversely selected group, and next to the holdout the product looks harmful. The tool is measuring who declines the offer.

* **Fix:** Measure the population, not the trigger stream. Carry every customer who accepted forward in the treatment group from the day they joined (the holdout, by design, never contains anyone who joined) and read outcomes across everyone.
* **Caveat:** This is a point-in-time read, and other launches land during it. Random assignment is what saves you. Anything concurrent hits both arms equally, so it cancels when you take the difference.

---

## Part 3: Traps in the readout

### 8. The wrong rate hides the people you are hunting

To find risky customers, the obvious cut is their overall refusal rate. It dilutes.

Take a customer with **10 cash-on-delivery orders** (5 refused at the door = `50%` COD refusal rate) and **40 prepaid orders** (1 refused = `2.5%` prepaid refusal rate):

* **Cash-on-delivery refusal rate:** `5 / 10 = 50%` -> **Flagged** at a `40%` cut.
* **Overall refusal rate:** `(5 + 1) / (10 + 40) = 6 / 50 = 12%` -> **Missed** at a `40%` cut.

When I checked, a large share of the customers who were genuinely high-risk on one payment method looked ordinary on their overall rate, and they were exactly the group a policy change affected most.

* **Habit:** Label on the rate of the behavior you are acting on. Add a volume floor (for example, `5+` orders on that method) so one bad week does not brand a customer. And when you report it, name the rate in full every time: which rate, which window, which floor.

---

### 9. If a leader needs a glossary, the analysis isn't finished

My first version of a deep-dive report had 72 tables. Every number was right and nobody could read it. The second version had 5 tables and was too condensed to trust. The version that landed used one rhythm per section: a one-sentence headline, one table, three to five bullets, and numbered actions at the end.

```text
Version 1 (72 tables)  -> Every number right. Nobody read it.
Version 2 (5 tables)   -> Too condensed to trust.
What landed           -> [1-sentence headline] -> [1 table] -> [3-5 bullets] -> [Numbered asks]
```

What I now do for every leader-facing readout:

1. **The answer goes on line one.** Method comes after, if at all.
2. **Section titles are conclusions.** `"Did the price change hurt repeat purchase? No."` beats `"Pricing analysis"`.
3. **Name every rate in full.** `"Good customers"` and `"10%"` mean nothing until you say which rate, over which window, with which minimum volume.
4. **Write "holdout", not "control"**, for non-technical readers. `"Control"` reads as everyday English and confuses.
5. **Say bps in words once** (`"-40 bps, or 4 fewer in every 1,000 orders"`), then put the raw count beside it.
6. **State caveats up front**, with a label. Moving a caveat to the end makes the claim look stronger than it is.
7. **Close with asks**, not a summary.

---

## What changed when I started working with an AI assistant

AI made me much faster at writing queries. Left unchecked, it also made me faster at being wrong, because it writes plausible SQL that runs. Some of the traps above came from AI-written code; some came from mine. What made the pairing work was process:

1. **Every correction becomes a written rule the assistant reads before the next task.** A correction you have to repeat is a wasted correction. That is where the 250-entry ledger came from.
2. **No SQL from memory.** The assistant searches our existing, proven queries for real table and column names before writing a line. An unverified column gets flagged, never guessed by analogy.
3. **A self-report is not verification.** When an agent says `"all checks passed"`, the same misreading that caused a bug also hides it. Check independently: row counts, a hand-computed rate, a total you already know.
4. **Start from the proven query and debug only the change.** Rewriting working code to fix one bug is how you get two new ones.
5. **Simple beats clever.** Step-by-step temporary tables you can read top to bottom are easier to audit than nested subqueries, for people and for AI.

---

## The checklist I run before a number leaves my laptop

1. Compute one rate by hand and match it to the query, digit for digit.
2. Cast to float before you divide.
3. Count rows before and after every join.
4. Write down what `NULL` means for every flag.
5. Split every blended change into mix and rate.
6. Compare each experiment box with its own holdout.
7. Plot both arms, not just the gap, and mark every dial change.
8. Ask whether your A/B tool can still see the customers who accepted.
9. Count the independent unit. If people retry, significance per attempt overstates; on one of my tests it looked about 2.5 times stronger than it was.
10. Put the answer on line one and name every rate in full.
