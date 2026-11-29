---
author: Anurag Das
pubDatetime: 2026-11-29T14:28:00+05:30
title: "When Lenskart's Sales Drop 12% MoM: A Senior Analyst's Playbook"
slug: lenskart-12-pct-mom-sales-drop-case-study
featured: true
draft: false
tags:
  - analytics-case-study
  - omnichannel-analytics
  - retention-and-cohorts
  - product-analytics
description: "How to decompose, diagnose, and fix a 12% month-over-month sales drop in an omnichannel eyewear business like Lenskart using bridges, funnels, and cohort logic."
---

A 12% month-over-month (MoM) drop in sales is never a single root cause. In an omnichannel eyewear business like Lenskart—where physical stores, home eye check-ups, app discovery, membership mechanics, and central manufacturing feed into one another—a headline dip can mask very different operational or behavioral stories.

Senior analysts do not jump straight into guessing fixes. We decompose the drop mathematically first, trace the end-to-end omnichannel funnel, and separate **real behavioral or operational decline** from **calendar effects, mix shifts, or tracking/reporting artifacts**.

Here is the full analytical playbook for breaking down and solving a 12% MoM sales drop at Lenskart.

---

## 1. Mathematical Decomposition: Isolate Volume, Conversion, Mix, and Price

Top-line sales (whether measured in net revenue or completed pairs/orders) is a product of core operational drivers:

$$\text{Sales} = \text{Top-of-Funnel Demand } (D) \times \text{Stage Conversion } (C) \times \text{Units per Order } (U) \times \text{Net Realized ASP } (P)$$

When sales fall $12\%$ MoM, a single headline number hides **where** the value was lost and **whether** price/mix or real customer volume drove it.

### Variance Bridge Flow

```text
[Prior Month Sales]
       │
       ├──▶ Demand / Footfall / Booking Delta  (± bps / % impact)
       ├──▶ Funnel Conversion Delta           (± bps / % impact)
       ├──▶ Units per Order / Basket Delta    (± bps / % impact)
       ├──▶ Mix Shift (Rx vs. Sun/Lens/Add)   (± bps / % impact)
       ├──▶ Realized ASP / Promo / Gold Delta (± bps / % impact)
       │
       ▼
[Current Month Sales: -12.0% MoM]
```

### Example Diagnostic Bridge (Illustrative Numbers)

Suppose total net sales drop $-12.0\%$ MoM. Before blaming marketing or store teams, inspect how each lever contributes:

| Bridge Component | Mechanism to Check | Illustrative MoM Contribution | What It Signals |
| --- | --- | --- | --- |
| **Calendar & Selling Days** | Fewer weekends, festive base in $t-1$, holiday closures | $-2.2\%$ | Partial timing/calendar drag; normalize daily run-rate first |
| **Eye Tests / Demand Volume** | Store walk-ins, home eye-test slots, app high-intent sessions | $-4.8\%$ | Top-of-funnel traffic or booking/test capacity bottleneck |
| **Test-to-Order Conversion** | Share of tested/tried shoppers placing an order | $-3.5\%$ | Assortment/stockout friction, lens upgrade pricing, or floor execution |
| **Mix & Realized ASP** | Shift from high-AOV Rx/progressive to lower-ticket items or promos | $-1.5\%$ | Basket mix dilution or discounting/membership timing |
| **Total Sales Change** | **Sum of exact bridge components** | **$-12.0\%$** | **Actionable split between demand, conversion, and mix** |

> **Analyst Rule:** Always separate **mix effects** from **within-segment rate/price effects** (Simpson's paradox applies to channels, city tiers, and store cohorts just as much as A/B tests). If low-AOV accessories or Tier-3 volume grows as a share of orders, blended ASP can fall even when per-category pricing is flat.

---

## 2. Trace the Omnichannel Eyewear Funnel

Eyewear does not behave like a simple commodity cart checkout. Clinical trust, prescription accuracy, frame fit, and delivery reliability sit in the middle of the journey.

### End-to-End Omnichannel Funnel

```text
[Discovery & Intent]
  ├── App / Web browsing & Virtual Try-On
  ├── Store walk-ins
  └── Home eye-test bookings
        │
        ▼  (Check: Slot availability, no-show rate, optometrist coverage)
[Eye Test & Physical/Virtual Trial]
  ├── In-store refraction & frame try-on
  └── At-home optometrist visit
        │
        ▼  (Check: Stock availability, lens pricing clarity, Rx capture)
[Order Placement & Checkout]
  ├── Prescription glasses / Progressive / Sunglasses / Contact lenses
  └── Gold / BOGO / bundle application
        │
        ▼  (Check: Manufacturing SLA, delivery speed, fit/return issues)
[Fulfillment, Satisfaction & Repeat]
  └── On-time delivery, low remake/return rate, repeat/Gold renewal
```

### Four Funnel Checkpoints to Measure MoM

At each stage, track **both absolute volume and step-to-step conversion rate**:

1. **Intent-to-Test Completion Rate:**
   $$\text{Test Completion Rate} = \frac{\text{Completed Eye Tests}}{\text{Booked Tests + Qualified Store/App Trial Intent}}$$
   * **Bottlenecks to check:** Optometrist shift gaps, peak-hour queues, home-visit cancellation/no-show spikes, or broken booking reminders.

2. **Test-to-Order Conversion Rate:**
   $$\text{Prescription-to-Order Rate} = \frac{\text{Orders Placed Post-Test/Trial}}{\text{Completed Eye Tests / Trials}}$$
   * **Bottlenecks to check:** Popular frame stockouts at the store/warehouse level, high lens coating/progressive upgrade drop-off, slow prescription upload/entry, or weak assisted selling.

3. **Cart / Checkout Completion Rate (Digital & Assisted):**
   $$\text{Checkout Completion Rate} = \frac{\text{Paid / Confirmed Orders}}{\text{Checkout Initiations}}$$
   * **Bottlenecks to check:** Payment failures, promo/Gold eligibility confusion, or delivery SLA surprises.

4. **Post-Delivery Health & Repeat Velocity:**
   $$\text{Repeat Rate}_{30/90\text{d}} = \frac{\text{Cohort Customers with } \ge 1 \text{ Subsequent Order in Window}}{\text{Cohort Customers in Base Period}}$$
   * **Bottlenecks to check:** Delayed delivery, fitting/remake friction, or lapsing contact lens / Gold membership cohorts.

### Cross-Channel Attribution Trap

In omnichannel retail, a customer can browse on the app, book a home or store eye test, and complete purchase in-store—or test in-store and reorder on the app.

* If digital sessions look flat while store orders drop (or vice versa), check **cross-channel attribution and store/booking ID stitching** before concluding one channel is broken.
* Track **both** channel-attributed sales and end-to-end customer journeys so you don't cut spend on a channel that was initiating high-intent store visits.

---

## 3. Separate Structural Decline from Noise

Once you know *which* equation lever and *which* funnel stage dropped, run three cuts to separate a broken machine from a temporary fluctuation.

### Cut A: New vs. Repeat Customer Cohorts

| Cohort | Primary Drivers | Typical Root Causes When It Drops |
| --- | --- | --- |
| **New Customers** | Top-of-funnel acquisition, first eye test, first-pair conversion | Weaker acquisition efficiency, lower store/app discovery, first-order offer/pricing friction, test bottlenecks |
| **Repeat Customers** | Gold value, contact lens/eyewear replacement cadence, CRM/app nudges | Slower replenishment cycles, Gold renewal/benefit fatigue, recent delivery/fit dissatisfaction |

### Cut B: Mature vs. Newly Opened Stores & City Tiers

Blended store metrics can mislead when store count or city mix changes:

* **Same-store vs. new-store split:** Compare stores open for $\ge 6\text{–}12\text{ months}$ separately from recent openings, which often see initial launch spikes followed by normalization.
* **City-tier split (Tier-1 vs. Tier-2/3):** Check whether the drop is concentrated in specific regions (e.g., localized weather, local competition, or supply constraints) or broad-based.

### Cut C: Operational & Supply Health

A sales drop is often an **execution/supply** story rather than purely a demand story:

* **SKU & lens availability:** Are top-selling frames or high-demand lens indices/powers experiencing stockouts?
* **Fulfillment & SLA:** Did delivery times slip or return/remake rates rise in the prior few weeks, hurting word-of-mouth and repeat conversion?
* **Promo & Gold mechanics:** Did a change in discount structure, Gold terms, or BOGO framing pull demand forward into the prior month or reduce conversion?

---

## 4. Decision & Prioritization Framework: What to Fix First

Avoid treating every $-1\%$ movement with equal urgency. Rank interventions by **Expected Revenue Impact $\times$ Confidence $\times$ Speed to Execute**.

### Triage Decision Tree

```text
Is the -12% drop driven primarily by:
 ├── Data / Attribution / Calendar artifact?
 │     └──▶ Fix metric definitions & calendar normalization first (Days 1-3)
 ├── Top-of-funnel / Eye-test completion drop?
 │     └──▶ Fix optometrist scheduling, slot capacity, no-shows & demand (Days 1-14)
 ├── Post-test / Frame-to-order conversion drop?
 │     └──▶ Fix stockouts, assortment/lens pricing clarity & floor conversion (Days 7-21)
 └── Repeat / Gold / Retention drop?
       └──▶ Audit delivery/remake quality, replenishment nudges & Gold value (Days 14-30)
```

### Phased Action Plan

1. **Immediate (Days 1–7) — Validate & Stop Obvious Leaks:**
   * Verify query logic, date boundaries, order status definitions (cancelled/refunded exclusions), and cross-channel tracking.
   * Patch immediate operational leaks: optometrist staffing gaps, high-no-show appointment slots, and critical frame/lens stockouts.

2. **Near-Term (Weeks 2–4) — Target the Largest Conversion & Cohort Drag:**
   * Focus resources on the single funnel step and cohort accounting for the largest share of the sales gap.
   * Test targeted fixes (e.g., appointment reminders, clearer lens/package comparison, tailored nudges for due contact-lens or Gold cohorts) with clear holdouts/readouts where feasible.

3. **Ongoing (Month 2+) — Monitor Quality, Not Just Volume:**
   * Track recovery across **net sales, gross margin / realized ASP, conversion rates, and repeat retention** together so short-term discounting does not mask underlying funnel weakness.

---

## 5. Executive Readout Template (Answer First)

When presenting findings to leadership, structure the readout so a busy decision-maker gets the answer immediately:

* **Headline:** Lenskart net sales fell **12.0% MoM**, driven primarily by **[primary driver, e.g., a 6.5% drop in completed eye tests and a 4.0% dip in post-test order conversion in X segment]**, while **[steady area, e.g., repeat contact-lens reorder rates]** remained stable.
* **Bridge Summary:** Show the exact percentage/bps contribution of **demand/tests**, **conversion**, **units/basket**, and **mix/ASP**.
* **Root Cause Breakdown:** Highlight the top 2–3 channels, cohorts, or operational bottlenecks explaining the variance, noting any caveats or data limitations up front.
* **Prioritized Actions & Asks:** State specific fixes, owners, expected impact, and immediate decisions needed this week.