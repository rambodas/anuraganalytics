import type { ExerciseId } from "./practice";
import type { Difficulty } from "./levels";

export type Problem = {
  difficulty: Difficulty;
  question: string;
  prompt: string;
  hint: string;
  answer: string;
  table?: { headings: string[]; rows: string[][] };
  sql?: string;
};

// Each companion problem should make sense even if you haven't tried its partner.
export const drills: Record<ExerciseId, Problem> = {
  sales: {
    difficulty: "Medium",
    question: "Which store would you call first?",
    prompt:
      "The area manager has one hour to recover as much lost revenue as possible. Both stores still earn ₹2,000 per order. Assume the same share of lost orders can be recovered at either store.",
    table: {
      headings: ["Orders", "Last week", "This week"],
      rows: [
        ["Indiranagar", "1,000", "920"],
        ["Jayanagar", "100", "70"],
      ],
    },
    hint: "Rank the stores twice. First by percentage decline, then by rupees lost.",
    answer:
      "Call Indiranagar. Its 8% drop cost 80 orders, or ₹1.6 lakh. Jayanagar fell 30% but lost 30 orders, or ₹60,000. If Jayanagar has a quick fix, I’d revisit the assumption about how much we can recover.",
  },
  judgement: {
    difficulty: "Easy",
    question: "How much would an extra lunch cook earn us?",
    prompt:
      "On a trial day a second cook costs ₹900 and makes 40 extra meals. We sell 25 more than usual, earning ₹50 each after ingredients. Each unsold meal costs ₹30. Would you book the cook again?",
    hint: "How many of the extra meals did you throw away?",
    answer:
      "We made ₹1,250 on sales and lost ₹450 on 15 leftovers. After paying the cook we’re down ₹100. I’d try a smaller batch on comparable days. Selling just two more of the 40 would turn that into a ₹60 gain because each sale also avoids ₹30 of waste.",
  },
  gmv: {
    difficulty: "Hard",
    question: "Can a checkout bug explain the whole ₹8 lakh drop?",
    prompt:
      "Exactly 2,000 more carts failed than usual. Normally 60% of carts like these turn into orders averaging ₹500. What would you tell the weekly review if net sales fell ₹8 lakh?",
    hint: "Some of those shoppers would have left even if checkout worked.",
    answer:
      "At the usual rate, 1,200 orders worth ₹6 lakh were at risk. That covers 75% of the gap under our assumptions. I’d match failed carts to later orders, deduct refunds and compare affected browsers with unaffected ones. Retries could shrink the estimate further.",
  },
  joins: {
    difficulty: "Medium",
    question: "Can you count paid orders without counting payment retries?",
    prompt:
      "Orders 1 and 2 are worth ₹500 each. The payment log shows two success messages for order 1 and one for order 2. Order 3 failed. Write SQL for the value of orders with at least one success.",
    hint: "Start with one row per order. You only need to know whether a matching success exists.",
    answer:
      "The total is ₹1,000. A direct join returns ₹1,500. Adding each distinct amount once returns ₹500. EXISTS lets each order contribute exactly once, even if a message was replayed.",
    sql: `WITH orders(id, amount) AS (
  VALUES (1, 500), (2, 500), (3, 700)
), payments(order_id, status) AS (
  VALUES (1, 'paid'), (1, 'paid'),
         (2, 'paid'), (3, 'failed')
)
SELECT SUM(o.amount) AS paid_value
FROM orders o
WHERE EXISTS (
  SELECT 1 FROM payments p
  WHERE p.order_id = o.id AND p.status = 'paid'
);`,
  },
  retries: {
    difficulty: "Hard",
    question: "A ₹600 refund became ₹450. Which version belongs in Finance?",
    prompt:
      "Refund A was corrected from ₹600 to ₹450. An older file arrived last and replayed the ₹600 row. Refund B is ₹200. Write SQL to calculate the final total using the source version.",
    hint: "Keep the newest version for each refund before adding amounts. A smaller amount can be newer.",
    answer:
      "A contributes ₹450 and B contributes ₹200. The answer is ₹650. Arrival order would pick the stale ₹600. Here identical versions agree. If a version carries two different amounts, flag it for reconciliation.",
    sql: `WITH refunds(id, version, amount) AS (
  VALUES ('A', 1, 600), ('A', 2, 450),
         ('B', 1, 200), ('A', 1, 600)
), ranked AS (
  SELECT amount, ROW_NUMBER() OVER (
    PARTITION BY id ORDER BY version DESC
  ) AS rn
  FROM refunds
)
SELECT SUM(amount) AS refunds_due
FROM ranked WHERE rn = 1;`,
  },
  retention: {
    difficulty: "Hard",
    question: "Both cities improved. Why did repeat purchase fall?",
    prompt:
      "All first-time shoppers had 30 days to return. Each cell shows repeat buyers divided by first-time buyers. What would this month look like with last month’s city mix?",
    table: {
      headings: ["City", "Last month", "This month"],
      rows: [
        ["Bengaluru", "320 / 800", "90 / 200"],
        ["Mysuru", "40 / 200", "200 / 800"],
      ],
    },
    hint: "Work out the rates within each city. Apply this month’s rates to last month’s counts.",
    answer:
      "Overall repeat purchase fell from 36% to 29%. Bengaluru rose from 40% to 45% and Mysuru from 20% to 25%. With the old mix we’d see 800 × 45% + 200 × 25% = 410 repeat buyers, or 41%. More sign-ups came from the city with the lower rate. I’d investigate what changed in acquisition.",
  },
  reorder: {
    difficulty: "Medium",
    question: "What repeat rate goes in the experiment report?",
    prompt:
      "Three customers got the new screen and two got the old one. During the next month, one person on the new screen ordered twice and one on the old screen ordered once. Write SQL to include everyone assigned.",
    hint: "A person with zero orders has no row in the orders table. Start with assignments.",
    answer:
      "New is 1 of 3 (33.3%) and old is 1 of 2 (50%). A left join keeps non-buyers. Reducing orders to one row per buyer keeps the frequent buyer from getting two votes. Five people are enough to check the query, far too few to choose a winner.",
    sql: `WITH assigned(id, arm) AS (
  VALUES (1, 'new'), (2, 'new'), (3, 'new'),
         (4, 'old'), (5, 'old')
), orders(id) AS (
  VALUES (1), (1), (4)
), buyers AS (
  SELECT DISTINCT id FROM orders
)
SELECT a.arm,
       ROUND(100.0 * COUNT(b.id) / COUNT(*), 1) AS pct
FROM assigned a LEFT JOIN buyers b USING (id)
GROUP BY a.arm ORDER BY a.arm;`,
  },
  search: {
    difficulty: "Medium",
    question: "Should we keep stocking oat milk?",
    prompt:
      "In matched stores, oat milk sells 80 packs a week at ₹25 margin each. Compared with the control stores, other milk sales fall by 60 packs at ₹20 margin each. Weekly waste costs ₹900. What changed for the dairy aisle?",
    hint: "What would the customers who switched have bought otherwise?",
    answer:
      "Oat milk adds ₹2,000, other milk loses ₹1,200 and waste costs ₹900. That leaves the aisle down ₹100 a week. I’d test a smaller stock level and check whether total basket margin rises enough to cover the gap.",
  },
  flywheel: {
    difficulty: "Hard",
    question: "Did the grocery coupon create a habit?",
    prompt:
      "Two random groups of 5,000 start with food orders. In month one, 900 people offered a grocery coupon and 300 in the control group buy groceries. After expiry, 360 and 300 respectively buy groceries in month two. Did 10% of the extra buyers come back?",
    hint: "Can you tell whether the 360 are the same people you saw in month one?",
    answer:
      "The monthly gaps are 600 and 60. Dividing them gives 10%, but the totals never identify who returned. I’d count people who bought in both months per 5,000 assigned and compare the groups. Even then, we can’t identify exactly who would have skipped groceries without a coupon.",
  },
  feed: {
    difficulty: "Pro",
    question: "Should a new author get the last slot?",
    prompt:
      "A random test showed a new author to 10% of 8,000 regular readers and 50% of 2,000 occasional readers. The table counts readers who saved a post anywhere in the feed. Estimate the save rate if everyone saw the author.",
    table: {
      headings: ["Readers", "Shown", "Saved"],
      rows: [
        ["Regular", "800", "240"],
        ["Occasional", "1,000", "50"],
      ],
    },
    hint: "Your test audience is mostly occasional readers. Your actual audience is mostly regular readers.",
    answer:
      "The raw rate is 290 ÷ 1,800 = 16.1%. Weight each rate by its share of the full audience. We’d expect 8,000 × 30% + 2,000 × 5% = 2,500 savers, or 25%. Before giving away the slot I’d estimate the current feed’s rate with the same weights and compare uncertainty.",
  },
  fraud: {
    difficulty: "Pro",
    question: "How many risky shops did the alerts miss?",
    prompt:
      "Investigators confirm fraud at 30 of the 100 shops flagged. They also confirm 2 in a random sample of 200 from the 9,900 unflagged shops. Estimate the share of fraud cases the alerts caught.",
    hint: "The flagged group was reviewed in full. Each sampled shop in the other group represents many shops.",
    answer:
      "The review found fraud in 30% of alerts. Among unflagged shops the sample suggests 1%, or about 99 missed cases. Estimated recall is 30 ÷ (30 + 99), about 23%. That estimate rests on just two sampled cases. I’d expand the random audit and use the same review standard before changing thresholds.",
  },
  checkout: {
    difficulty: "Hard",
    question: "What could 12 unresolved disputes cost us?",
    prompt:
      "Faster checkout earned ₹9,000 extra after all settled costs. Twelve additional disputes are open. Each lost dispute costs ₹1,000 and a win costs nothing. Finance expects half to be lost. Can you promise a profit?",
    hint: "Give Finance an expected outcome, a worst case and the number of losses that leaves no gain.",
    answer:
      "Six losses would leave ₹3,000. Nine wipe out the gain. Losing all twelve costs ₹3,000 more than we earned. I’d show the range from a ₹3,000 loss to a ₹9,000 gain and keep monitoring until disputes settle.",
  },
  sponsored: {
    difficulty: "Hard",
    question: "Would both sides renew the ad deal?",
    prompt:
      "In equal random groups, a promotion adds 300 brand sales at ₹40 margin each before ad spend. The brand pays the app ₹10,000. The app loses ₹13,000 in total shopping margin compared with control, before ad income. Who gains?",
    hint: "The ad fee changes hands. Write one calculation for the brand and another for the app.",
    answer:
      "The brand keeps ₹12,000 − ₹10,000 = ₹2,000 extra. The app loses ₹13,000 − ₹10,000 = ₹3,000. Even a ₹12,000 fee leaves the app short. I’d change the placement and retest whether fewer organic purchases are displaced.",
  },
  dispatch: {
    difficulty: "Pro",
    question: "Which dispatch rule wins a full day?",
    prompt:
      "A scheduling error gave the new rule more peak hours. Each cell shows rides per hour and the hours observed. Estimate rides per hour for a day with the same number of peak and quiet hours. Assume hours within each row are comparable.",
    table: {
      headings: ["Period", "Old rule", "New rule"],
      rows: [
        ["Peak", "100 × 2 h", "98 × 8 h"],
        ["Quiet", "50 × 8 h", "48 × 2 h"],
      ],
    },
    hint: "First use the observed hours. Then give peak and quiet hours equal weight for both rules.",
    answer:
      "Observed averages are 60 for old and 88 for new. An even split gives (100 + 50) ÷ 2 = 75 for old and (98 + 48) ÷ 2 = 73 for new. I’d keep the old rule and repeat with balanced random time blocks. Check for lingering trips, and estimate uncertainty across blocks.",
  },
  smartwatch: {
    difficulty: "Medium",
    question: "Which delivery partner gets the watch contract?",
    prompt:
      "For 500 identical doorstep visits, partner A bills ₹24 per visit. Partner B bills ₹30 only for watches customers keep. We expect 360 kept watches either way. When would you switch?",
    hint: "One bill stays fixed as the number of kept watches changes.",
    answer:
      "A costs ₹12,000. B costs ₹10,800, so I’d pick B. At 400 kept watches both cost ₹12,000. Above 400 I’d pick A, assuming inspection quality and customer outcomes remain equal.",
  },
  pizza: {
    difficulty: "Easy",
    question: "How many customers actually got an answer?",
    prompt:
      "A bot closed 800 of 1,000 complaints. Of those 800, 160 reopened the same issue within a week. The team calls this an 80% success rate. What would you report instead?",
    hint: "Count all original complaints once. What can silence tell you?",
    answer:
      "640 of 1,000 complaints, or 64%, closed automatically and stayed closed for a week. That’s the most I can say. Some customers may have given up. I’d sample closed chats and check whether promised refunds arrived before calling the issue resolved.",
  },
  cashback: {
    difficulty: "Medium",
    question: "How much of the sale survived payday?",
    prompt:
      "These are sales per customer across two randomly assigned groups. Each extra ₹100 in sales earns ₹25 before rewards. Cashback costs ₹8 per customer offered the deal. Should we run it again?",
    table: {
      headings: ["Period", "Offer", "No offer"],
      rows: [
        ["Week 1", "₹650", "₹550"],
        ["Weeks 2–4 combined", "₹1,120", "₹1,200"],
      ],
    },
    hint: "Add the two periods in each group before applying the margin.",
    answer:
      "The ₹100 lead shrank by ₹80. Over four weeks the gain was ₹20 in sales, worth ₹5 in margin. After ₹8 in rewards we lost ₹3 per customer. We’d need ₹32 of extra sales to cover the reward. I’d pause the repeat campaign.",
  },
  pass: {
    difficulty: "Pro",
    question: "Which pass price should we test again?",
    prompt:
      "Each random group has 1,000 eligible shoppers. The table shows total shopping contribution after delivery costs and before pass fees. Everyone who buys pays the full fee. Pick the best offer for the next test. Would another ₹25 of delivery costs per pass sold change your pick?",
    table: {
      headings: ["Pass", "Buyers", "Contribution"],
      rows: [
        ["None", "0", "₹80,000"],
        ["₹99", "200", "₹64,000"],
        ["₹149", "100", "₹71,000"],
      ],
    },
    hint: "Add the fees once. Compare each group with offering no pass at all.",
    answer:
      "₹99 brings in ₹83,800 and ₹149 brings in ₹85,900. I’d retest ₹149. Its gain is ₹5.90 per eligible shopper versus ₹3.80 for ₹99. Another ₹25 per pass would leave ₹149 ahead of control by ₹3,400 and put ₹99 behind by ₹1,200. I’d check uncertainty and renewal costs before launch.",
  },
  eta: {
    difficulty: "Hard",
    question: "How many late dinners would you trade for a tighter estimate?",
    prompt:
      "For 100 dinners, model A promises delivery five minutes too early on 90 and 30 minutes too early on ten. Model B promises delivery eight minutes too early on all 100. Each minute late costs ₹1. How large must a flat penalty for each delay over 15 minutes be for B to win?",
    hint: "Add the minutes for each model. Only one triggers the extra penalty.",
    answer:
      "A costs 90 × ₹5 + 10 × ₹30 = ₹750 before penalties. B costs ₹800. A’s ten long delays erase its ₹50 lead at ₹5 each. Above ₹5 I’d choose B. I’d estimate that penalty from compensation and support costs.",
  },
  milk: {
    difficulty: "Hard",
    question: "Would you stock milk to save the rest of the basket?",
    prompt:
      "The last packet has a 60% chance of selling. A sale earns ₹5 and waste costs ₹15. If a shopper wanted that packet and it was missing, one in four would leave behind ₹24 of other basket margin. Would you stock it?",
    hint: "Only shoppers who wanted the packet could abandon their basket because it was missing.",
    answer:
      "Milk alone adds 0.60 × ₹5 − 0.40 × ₹15 = −₹3. The basket adds 0.60 × 0.25 × ₹24 = ₹3.60. I’d stock it for an expected gain of ₹0.60. If only one in five would leave, the basket saves ₹2.88 and the answer flips.",
  },
  headway: {
    difficulty: "Pro",
    question: "How long do riders wait across two unequal bus gaps?",
    prompt:
      "Three buses leave at minutes 0, 6 and 20. Passengers arrive uniformly between minutes 0 and 20 and everyone boards the next bus. Write SQL to find the average wait for a passenger.",
    hint: "A 14-minute gap attracts more passengers than a six-minute gap. Use the previous departure to find each gap.",
    answer:
      "Of 20 expected arrivals at one per minute, six wait three minutes on average and fourteen wait seven. That’s (18 + 98) ÷ 20 = 5.8 minutes. Giving both gaps equal weight would give five. With several routes, calculate gaps separately by stop, route, direction and service day.",
    sql: `WITH departures(minute_mark) AS (
  VALUES (0), (6), (20)
), gaps AS (
  SELECT minute_mark - LAG(minute_mark)
    OVER (ORDER BY minute_mark) AS gap
  FROM departures
)
SELECT SUM(gap * gap) / (2.0 * SUM(gap)) AS avg_wait
FROM gaps WHERE gap IS NOT NULL;`,
  },
  berth: {
    difficulty: "Hard",
    question: "Can one berth earn all three fares?",
    prompt:
      "The train stops at A, B, C and D in order. Three passengers are ready to book. A to C pays ₹1,200, B to D pays ₹1,400 and C to D pays ₹500. You can sell the berth again at the station where someone leaves. Which requests do you accept?",
    hint: "Draw three short stretches. Mark which ones each passenger needs.",
    answer:
      "Take A to C and C to D for ₹1,700. The largest single fare covers both B to C and C to D, so you can’t pair it with either of the others. If the C to D passenger hadn’t confirmed, you’d need a sale probability above ₹200 ÷ ₹500 = 40% to prefer the split.",
  },
};
