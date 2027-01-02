import { getCollection } from "astro:content";
import { getSortedPosts } from "@/utils/getSortedPosts";
import { getPostUrl } from "@/utils/getPostPaths";

// Each exercise points to a published post. Keep problem IDs stable for bookmarks.
const exercises = [
  {
    id: "sales",
    post: "lenskart-12-pct-mom-sales-drop-case-study",
    difficulty: "Easy",
    skill: "Revenue analysis",
    question: "Sales fell 12%. Should we spend more on ads?",
    prompt:
      "An eyewear retailer sold ₹10 lakh last month and ₹8.8 lakh this month. Orders fell 12%. The same stores were open for the same number of days and had as many visitors. What would you check first?",
    hint: "Revenue equals visitors × orders per visitor × average order value.",
    answer:
      "Average order value stayed flat because orders and revenue fell by the same percentage. With traffic unchanged, orders per visitor fell 12%. Check where visitors dropped out between the eye test, frame selection and payment before buying more traffic.",
  },
  {
    id: "joins",
    post: "9-silent-traps-in-analytics",
    difficulty: "Easy",
    skill: "SQL joins",
    question: "What happens when you join orders to items?",
    prompt:
      "One ₹900 order contains two items. Another ₹600 order contains one. You join orders to items on order_id and sum the order totals. What total do you get, and how would you fix it?",
    hint: "Write down one row per item. How often does the first order appear?",
    answer:
      "The result is ₹2,400. The join counts ₹900 twice and ₹600 once. The correct total is ₹1,500. Sum from orders or aggregate the items to one row per order before joining. SUM(DISTINCT amount) would lose legitimate orders with equal prices.",
  },
  {
    id: "retention",
    post: "quick-commerce-10-min-delivery-retention-case-study",
    difficulty: "Easy",
    skill: "Retention",
    question: "Did faster delivery hurt repeat orders?",
    prompt:
      "Before faster delivery launched, 40 of 100 first-time buyers ordered again within 30 days. Since launch, 30 of 100 have returned, but half the new shoppers joined last week. Can you call this a decline?",
    hint: "How much time did each customer have to place a second order?",
    answer:
      "The newer customers have had less time to return. Give both groups a full 30 days. For an early read, compare seven-day repeat rates among shoppers with at least seven days of history. If a gap remains, check missing items and substitutions by delivery zone.",
  },
  {
    id: "search",
    post: "zero-result-search-unmet-demand-sql-ai",
    difficulty: "Easy",
    skill: "Demand estimation",
    question: "Do 600 failed searches mean 600 lost sales?",
    prompt:
      "A grocery app records 600 searches for oat milk with no results in a week. They came from 90 shoppers. What number would you give the buying team?",
    hint: "One shopper can try several spellings, find a substitute or leave without buying.",
    answer:
      "Report 90 distinct shoppers showing interest. Group spelling variants and check later purchases and substitutes. To estimate incremental sales, stock the product in a small test and compare category sales with similar control stores.",
  },
  {
    id: "eta",
    post: "foodtech-eta-prediction-engine-swiggy-zomato",
    difficulty: "Easy",
    skill: "Forecasting",
    question: "Can the average error be zero when every delivery is off?",
    prompt:
      "Two deliveries take 25 and 45 minutes. The app promises 35 minutes for each. Your dashboard averages actual time minus promised time. What will it show? What would you add?",
    hint: "Subtract the promised time from each actual time before averaging.",
    answer:
      "The errors are −10 and +10 minutes. They average to zero, yet both estimates missed by 10 minutes. Track absolute error and late deliveries separately. Before lengthening the promise, test how a longer estimate affects checkout.",
  },
  {
    id: "checkout",
    post: "fintech-upi-checkout-conversion-vs-risk-tradeoff",
    difficulty: "Easy",
    skill: "Unit economics",
    question: "How many disputes wipe out a checkout win?",
    prompt:
      "A faster checkout adds $234.36 per 10,000 attempts before dispute costs. Each additional chargeback costs $57. How many additional chargebacks would put you in the red?",
    hint: "Compare the cost of four additional disputes with the cost of five.",
    answer:
      "Four cost $228, leaving $6.36. Five cost $285, a loss of $50.64. Wait until both groups have had the same time to file disputes before trusting the early conversion lift.",
  },
  {
    id: "reorder",
    post: "micro-friction-moat-retention-analytics",
    difficulty: "Medium",
    skill: "Product adoption",
    question: "Did the reorder button make people come back?",
    prompt:
      "People who use one-tap reorder return twice as often as people who ignore it. How would you find out whether the button deserves the credit?",
    hint: "Who would have a reason to use a reorder button in the first place?",
    answer:
      "Frequent buyers already have more reasons to reorder. Take shoppers who have completed one order. Randomly offer the button to half of them and compare 30-day repeat purchases by assignment, including people who never tap it.",
  },
  {
    id: "berth",
    post: "indian-railways-last-berth-allocation",
    difficulty: "Medium",
    skill: "Indian Railways · Fares",
    question: "Would you take ₹1,600 for the last berth?",
    prompt:
      "One passenger offers ₹1,600 for the rest of the route. Another will pay ₹700 to the next station. If you take ₹700, you have a 75% chance of selling the final stretch for ₹1,100. Assume the costs are the same. Which option earns more on average, and when would you switch?",
    hint: "How much of the ₹1,600 do you still need after taking ₹700?",
    answer:
      "Take ₹1,600. The two tickets earn ₹700 + 0.75 × ₹1,100 = ₹1,525 on average. To break even, the final stretch has to sell about 81.8% of the time (₹900 ÷ ₹1,100).",
  },
  {
    id: "dispatch",
    post: "ride-hailing-ab-test-switchback-experiments",
    difficulty: "Hard",
    skill: "A/B testing",
    question: "Did the new booking system create any extra rides?",
    prompt:
      "Two groups of 1,000 riders share a fleet. The old booking system completes 750 rides and the new one completes 810. Can the 60-ride gap arise with no change in total trips?",
    hint: "Start with 780 rides in each group and move 30 available cabs from one group to the other.",
    answer:
      "Yes. One group loses 30 and the other gains 30, so both scenarios total 1,560. To measure the impact on the city, switch the whole fleet between systems in randomly assigned, comparable time slots. Allow time for trips from the previous slot to finish before counting rides.",
  },
  {
    id: "cashback",
    post: "cashback-incrementality-holdout-sql",
    difficulty: "Medium",
    skill: "Cashback",
    question: "Would you repeat a ₹50 cashback offer?",
    prompt:
      "You offer ₹50 back to 10,000 randomly selected shoppers. Only 2,000 earn it. Average spending across everyone offered the deal is ₹630, compared with ₹600 in a random holdout. Both averages cover 28 days. Each extra rupee of sales earns 20 paise before cashback. Did the offer pay for itself?",
    hint: "Calculate the extra margin per person offered cashback. Compare it with the average reward across the same people.",
    answer:
      "The extra ₹30 of spending adds ₹6 of contribution per shopper. Cashback costs ₹10 per shopper on average. That leaves a loss of ₹4 each, or ₹40,000 across 10,000 shoppers. Check later purchases before deciding whether to repeat the offer.",
  },
  {
    id: "smartwatch",
    post: "meesho-high-asp-products",
    difficulty: "Medium",
    skill: "Product strategy",
    question: "What would you pay for open-box delivery?",
    prompt:
      "After the return window closes, shoppers in two equal groups have kept 140 watches with standard delivery and 160 with open-box delivery. Each kept watch earns ₹300 before the inspection fee. Failed orders cost the same in total. The partner bills for all 200 open-box bookings. What fee per booking would wipe out the gain?",
    hint: "How many extra watches did you sell? How many bookings did you pay for?",
    answer:
      "The 20 additional watches earn ₹6,000. Spread that over 200 bookings and you get ₹30 per booking. At ₹50 per booking you would be ₹4,000 worse off, even though more people kept their watches.",
  },
  {
    id: "pass",
    post: "pricing-a-free-delivery-pass",
    difficulty: "Medium",
    skill: "Pricing",
    question: "Would a ₹5 rise in delivery cost change your launch decision?",
    prompt:
      "An annual shipping pass adds ₹2 lakh in contribution and 44,000 extra single-parcel deliveries compared with an equally sized group that saw no offer. The courier raises its fee by ₹5 per parcel for everyone. Prices and order volumes stay the same. Would you expand?",
    hint: "Which delivery costs go up in both groups?",
    answer:
      "The cost increase on the extra deliveries is ₹2,20,000. The original ₹2 lakh gain becomes a ₹20,000 loss. I’d hold off on expanding and test a change to the offer.",
  },
  {
    id: "gmv",
    post: "net-gmv-drop-root-cause-analysis",
    difficulty: "Medium",
    skill: "Root cause analysis",
    question: "Can a broken promo button still show a 90% approval rate?",
    prompt:
      "In both weeks, 10,000 shoppers tapped Apply once each. Each tap can send at most one request. The server approved 90% of the requests it received. Yet approvals fell from 8,550 to 1,350. Where would you look first?",
    hint: "Which taps are missing from the denominator of the approval rate?",
    answer:
      "Divide approvals by 0.9. Only 1,500 requests reached the server this week, down from 9,500. Trace a tap from the browser to the server and check whether an error stops the request from being sent.",
  },
  {
    id: "sponsored",
    post: "sponsored-search-retail-media-trap",
    difficulty: "Hard",
    skill: "Sponsored search",
    question: "The ad report shows ₹10 in sales per ₹1 spent. Renew?",
    prompt:
      "A flour brand spends ₹10,000 on ads. The ad report credits it with ₹1 lakh in sales. The 10,000 shoppers eligible for ads buy 2,040 packs. The 5,000 shoppers randomly held out buy 1,000 packs. Each extra pack contributes ₹50 before advertising. Did the campaign pay for itself?",
    hint: "Scale the holdout to 10,000 shoppers before subtracting. Then compare extra contribution with spend.",
    answer:
      "Without ads we’d expect 2,000 packs. The estimated 40 extra packs earn ₹2,000, leaving an ₹8,000 shortfall. At ₹50 per pack we need 200 extra packs to break even. I’d check uncertainty before renewing.",
  },
  {
    id: "pizza",
    post: "ai-support-trap-refund-analytics",
    difficulty: "Easy",
    skill: "Support costs",
    question: "Did fewer handoffs actually save money?",
    prompt:
      "For every 1,000 complaints followed for seven days, a bot cuts initial handoffs from 300 to 100. Later calls rise from 50 to 220. A handoff costs ₹120 and a later call costs ₹150. All other costs are unchanged. How much did we save?",
    hint: "Compare the cost of 200 avoided handoffs with 170 additional calls.",
    answer:
      "We saved ₹24,000 at first contact but spent an extra ₹25,500 on calls. Total costs rose by ₹1,500, or ₹1.50 per complaint.",
  },
  {
    id: "flywheel",
    post: "flywheel-analytics-retention",
    difficulty: "Easy",
    skill: "Cross-selling",
    question: "Groceries gained 700 buyers. Did the app retain more people?",
    prompt:
      "Two random groups of 10,000 first-time food buyers start with the same welcome offers. In month six, 1,000 people buy groceries on the usual app and 1,700 on the new version. Exactly 6,000 people in each group order nothing. Did app retention improve?",
    hint: "Count everyone who ordered at least once, across all services.",
    answer:
      "Both groups retained 4,000 out of 10,000 customers, or 40%. Groceries gained 700 buyers, but the app saw no net increase in retained customers.",
  },
  {
    id: "milk",
    post: "milk-stockout-demand-forecasting",
    difficulty: "Medium",
    skill: "Inventory planning",
    question: "Should you order the next packet of milk?",
    prompt:
      "There’s a 70% chance the next packet will sell. Selling it earns ₹5. Throwing it away costs ₹15. Assume shoppers will buy the rest of their basket either way. Would you order it?",
    hint: "Imagine making the same decision on ten similar days. How many packets would you throw away?",
    answer:
      "I’d skip it. The expected loss is ₹1 per extra packet. Over ten days I’d expect to earn ₹35 on seven sales and lose ₹45 on three leftovers. I’d need a sale probability above 75% to come out ahead. If running out also costs us the rest of the basket, I’d redo the calculation.",
  },
  {
    id: "feed",
    post: "linkedin-feed-ranking",
    difficulty: "Medium",
    skill: "Feed ranking",
    question: "Did a better fifth post improve the feed?",
    prompt:
      "In both groups of 100 readers, 22 people saved or commented on one of the first four posts. Four readers in A and six in B saved or commented on post five. Two of those four and four of those six had already acted above. Which feed reached more distinct people with at least one action?",
    hint: "If someone saves the first and fifth posts, how many people is that?",
    answer:
      "Both feeds got 24 readers to act. A adds 4 − 2 = 2 new people. B adds 6 − 4 = 2. The fifth post got more responses in B but the share of readers taking any action stayed at 24%.",
  },
  {
    id: "fraud",
    post: "fraud-detection-trust-safety",
    difficulty: "Hard",
    skill: "Trust & Safety",
    question: "Did 80% of customers pay from a saved QR image?",
    prompt:
      "A shop received 400 payments. We know how 100 of them started. Of those, 80 used a QR image saved on a phone. What’s the lowest possible share across all payments? The highest?",
    hint: "How many payments have a known method? Can one person pay twice?",
    answer:
      "We know the method for only 25% of payments. Of those, 80% used a saved QR image. Across all 400 payments the share could be as low as 20% or as high as 95% if all 300 unknown payments used saved images (380 ÷ 400). We also counted payments, so we can’t say how many distinct customers paid this way. I’d check which apps are missing from the data.",
  },
  {
    id: "judgement",
    post: "analytics-career-in-2027",
    difficulty: "Easy",
    skill: "Business judgement",
    question: "How much demand did you miss?",
    prompt:
      "After lunch sold out, 120 customers tried to order. They made 200 attempts between them. When the kitchen reopened, 45 of those customers bought lunch. Nobody else in that group bought that day. Can you tell your manager you lost 75 sales?",
    hint: "Count people who left without buying. What else would have to be true to call each one a lost sale?",
    answer:
      "75 people tried to order and didn’t buy. Some might have left at checkout anyway. Others may have wanted several meals. I’d report the 75 customers and check what they actually buy when more lunches are available.",
  },
  {
    id: "retries",
    post: "practical-data-engineering-interview-questions",
    difficulty: "Medium",
    skill: "Data engineering",
    question: "Would you retry all 100 refunds?",
    prompt:
      "You send one refund request each for 100 different customers. The payment company confirms 98 and you hear nothing about the other two. Its records show 99 of these refunds went through. How many requests would you send again right now?",
    hint: "If you’ve seen 98 confirmations but 99 refunds went through, what happened to one of the two missing replies?",
    answer:
      "None yet. Match your list to the payment company’s records by refund ID. One of the two went through. Ask about the last one. If it’s still processing, wait. If it failed, follow the company’s instructions to retry just that refund. Check that each customer gets the right amount once.",
  },
  {
    id: "headway",
    post: "bmtc-bus-bunching-passenger-wait",
    difficulty: "Hard",
    skill: "BMTC · Bus waits",
    question: "Should the 9:04 bus wait a minute?",
    prompt:
      "Buses leave a stop at 9:00, 9:04 and 9:16. People arrive evenly, one per minute on average. You can hold the middle bus upstream so it leaves this stop at 9:05. Eight people are on board. Everyone fits. Count just this stop and the people on board. Would the hold save time overall?",
    hint: "Who would catch the 9:05 but miss the 9:04? Who else has to wait an extra minute?",
    answer:
      "Let it go. One person arriving between 9:04 and 9:05 saves 11 minutes. The four already waiting each lose a minute, so the stop gains seven minutes. The eight on board lose eight. That’s one extra passenger-minute overall. With seven on board it would be a tie.",
  },
] as const;

export type ExerciseId = (typeof exercises)[number]["id"];

export async function getExercises(locale: string) {
  const posts = getSortedPosts(await getCollection("posts"));
  return exercises.flatMap(exercise => {
    const post = posts.find(entry => entry.id === exercise.post);
    return post
      ? [
          {
            ...exercise,
            thumbnail: post.data.thumbnail,
            caseDifficulty: post.data.difficulty,
            href: getPostUrl(post.id, post.filePath, locale),
          },
        ]
      : [];
  });
}
