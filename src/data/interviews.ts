import type { ExerciseId } from "./practice";

export const paths = {
  metrics: {
    name: "Metrics & SQL",
    goal: "Trace a surprising number back to the rows that produced it.",
  },
  growth: {
    name: "Product growth",
    goal: "Work out which customers changed their behaviour and why.",
  },
  experiments: {
    name: "Experiments & risk",
    goal: "Decide whether a result will hold up when everyone gets the change.",
  },
  economics: {
    name: "Pricing & profit",
    goal: "Find the cost that could turn a promising idea into a loss.",
  },
  operations: {
    name: "Capacity & forecasting",
    goal: "Make a call before you know who will turn up.",
  },
};

type Interview = {
  path: keyof typeof paths;
  title: string;
  brief: string;
  followUp: string;
  response: string;
  check: string;
};

// Keep each interview independent of the two practice questions.
// Group by path and put the more approachable cases first.
export const interviews = {
  sales: {
    path: "metrics",
    title: "Should the eyewear chain run a weekend sale?",
    brief:
      "Sales fell 12% across 30 stores. The marketing lead wants to run a weekend sale. You have half an hour before the review. What do you pull first?",
    followUp:
      "The same number of people walked in. Eye tests fell sharply at just two stores. Is that enough to explain the decline?",
    response:
      "I’d compare the same stores and trading days, then split sales into visitors, orders per visitor and rupees per order. With visits flat, I’d hold off on the sale. I’d add up the rupees lost at those two stores and compare that with the chain’s loss. Then I’d check appointment capacity and test-to-order conversion by hour. A missing optometrist and a quieter till need different fixes.",
    check:
      "Did you check whether those two stores were large enough to move the total?",
  },
  judgement: {
    path: "metrics",
    title: "Can we trust the AI summary before the review?",
    brief:
      "An assistant says a restaurant lost 500 orders because 500 people saw “Sold out”. The owner wants to hire a second cook. You have the event log. What would you tell her?",
    followUp:
      "Half those people checked out with another dish. Does that mean we lost the other 250 orders?",
    response:
      "I’d count each visit once and match it to an order, even if the customer chose a different dish. We have 250 people without a purchase so far. Some may have come back later or never intended to buy. I’d compare matched lunch periods with and without extra portions, then weigh extra margin against wages and waste before hiring.",
    check:
      "Did you separate a missed sale of one dish from a lost order for the restaurant?",
  },
  gmv: {
    path: "metrics",
    title: "Where did the missing ₹8 lakh go?",
    brief:
      "An online store’s net sales fell from ₹1 crore to ₹92 lakh in a week. Product says checkout broke. Finance says returns went up. How would you decide who should investigate?",
    followUp:
      "₹6 lakh of extra refunds were issued for orders placed last month. What should go into this week’s review?",
    response:
      "I’d first agree on when refunds hit the report. If we subtract them when issued, the extra refunds explain ₹6 lakh of this week’s ₹8 lakh fall. I’d ask Finance to reconcile those refunds to the original orders. For the remaining ₹2 lakh I’d compare new orders, basket size and other deductions. I’d investigate checkout only if attempts or completions changed.",
    check: "Could someone add up your explanation and get back to ₹8 lakh?",
  },
  joins: {
    path: "metrics",
    title: "Why do Monday’s sales look twice as high in SQL?",
    brief:
      "A dashboard joins orders to payment attempts and sums order value. It agrees with Finance most days. On Mondays the dashboard is almost twice as high. How would you debug it?",
    followUp:
      "Finance suggests SUM(DISTINCT amount). Two different orders were both worth ₹699. What happens?",
    response:
      "I’d pick a Monday order with multiple payment attempts and count its rows before and after the join. Two ₹699 orders should contribute ₹1,398. Distinct amounts would count only ₹699. If we want paid order value, I’d keep one row per order and check whether a successful payment exists. For cash received, I’d reconcile the actual captured payments instead.",
    check:
      "Did you define what one output row represents and which amount you’re adding?",
  },
  retries: {
    path: "metrics",
    title: "Can we rerun yesterday’s job without changing today’s sales?",
    brief:
      "A daily job writes 90% of the order file and then fails. Yesterday’s dashboard is already visible. How would you recover it?",
    followUp:
      "An order arrived this morning with yesterday’s timestamp. The source also resent 500 old rows.",
    response:
      "I’d flag yesterday as incomplete, keep the last verified report available and rebuild yesterday in a separate table. I’d use order IDs and source versions to keep the latest valid record per order, including late arrivals. After matching counts and totals to the source, I’d replace only yesterday’s data in one operation. I’d rerun the same input and check that nothing changed.",
    check: "Did you explain what readers see while the repair is running?",
  },
  retention: {
    path: "growth",
    title: "Did faster deliveries drive regulars away?",
    brief:
      "A grocery app cut delivery time in half. Thirty-day repeat purchase fell from 40% to 32%. What would you check before blaming the faster service?",
    followUp:
      "Returning shoppers look fine. The new service launched alongside a first-order coupon in two cities.",
    response:
      "I’d compare first-time buyers who have had a full 30 days to return. I’d split them by city and coupon eligibility and check both the repeat rate and each group’s share of sign-ups. If the mix explains the fall, I’d investigate acquisition. If comparable buyers also fell, I’d look at missing items and cancellations and test the service change separately from the coupon.",
    check:
      "Did you allow for a different mix of customers as well as a change within each group?",
  },
  reorder: {
    path: "growth",
    title: "What if only your best customers use the new button?",
    brief:
      "People who tap Buy Again place four orders a month. Everyone else places one. Should we put the button on the home screen?",
    followUp:
      "The team offers to compare each user’s orders in the month before and after their first tap.",
    response:
      "I’d ask when a shopper first became eligible to reorder. A first tap can happen precisely because someone has decided to buy again. I’d randomly give eligible shoppers either the current screen or the new placement. I’d count all completed orders per assigned shopper over the next month and check for accidental orders and cancellations.",
    check:
      "Would a shopper who never tapped the button still count in your result?",
  },
  search: {
    path: "growth",
    title: "Should we stock the product people keep searching for?",
    brief:
      "A grocery app sees thousands of searches for “curd” with no results. A buyer wants a new supplier. How would you estimate the opportunity?",
    followUp:
      "Several stores already stock it as “dahi”. Others sell out by noon.",
    response:
      "I’d replay the search against the catalogue and stock at the shopper’s store at that time. I’d separate missing synonyms, stockouts and stores that never carry the product. I’d test the synonym fix where stock exists and extra stock where it runs out. I’d compare completed baskets and total category margin, including substitutions and spoilage.",
    check:
      "Did you give the search team and the buying team different actions?",
  },
  flywheel: {
    path: "growth",
    title: "Does a second service make people stay?",
    brief:
      "Customers who order food and groceries stay longer than customers who only order food. Growth wants to give every food customer a grocery coupon. How would you decide?",
    followUp:
      "Grocery purchases rise during the offer. Food orders fall by the same amount.",
    response:
      "Heavy users have more chances to try both services. I’d randomise the offer among food-only customers and keep a group without it. After the coupon expires I’d compare the share still ordering anywhere on the app and total contribution per assigned customer after discounts. If people simply shifted orders, I wouldn’t call it a retention win.",
    check: "Did you specify when you would look again after the subsidy ends?",
  },
  feed: {
    path: "growth",
    title: "Which post gets the fifth slot?",
    brief:
      "Four posts are already in someone’s feed. A popular SQL post and a career story compete for the final slot. What would you show?",
    followUp:
      "The SQL post gets twice as many clicks, but most of those readers already clicked one of the first four.",
    response:
      "If the goal is to give more readers at least one useful post, I’d compare how many extra people save or meaningfully read something across all five. I’d randomly vary the fifth slot for comparable readers while keeping the first four fixed. I’d also check hides and later visits before making that choice permanent.",
    check: "Did you measure what the fifth post adds to the whole feed?",
  },
  fraud: {
    path: "experiments",
    title: "Which 100 merchants should investigators call today?",
    brief:
      "An offline payments app has two crore merchants and room to review 100 today. What would put a shop near the top of your list?",
    followUp:
      "A new shop took 20 times the neighbourhood average. It is a ticket counter near a stadium.",
    response:
      "I’d compare like businesses at the same time and location, then look for several clues together. A burst at a ticket counter may be normal. I’d check distinct payers, scan methods, repeat amounts, confirmed complaints and how much data is missing. I’d review the strongest cases, reserve a random sample to check misses and track how many alerts turn out to be genuine issues.",
    check: "Did you say how you’d discover mistakes outside the top 100?",
  },
  checkout: {
    path: "experiments",
    title: "Checkout improved on Friday. Can we launch on Monday?",
    brief:
      "A shorter payment flow lifts successful checkouts. You have three days of data and no increase in disputes. Is the test over?",
    followUp:
      "Most disputes arrive two weeks after purchase. The launch team wants a decision now.",
    response:
      "I’d show early contribution per assigned shopper and calculate how many extra disputes would erase it. I’d keep exposure limited, agree on a loss limit and retain a comparison group until both groups have had time to report disputes. Then I’d include refunds, support and dispute losses before recommending a wider rollout.",
    check: "Did you offer a decision for Monday and a date for a better one?",
  },
  sponsored: {
    path: "experiments",
    title: "Who actually won the sponsored search test?",
    brief:
      "Advertising revenue is up 40% and fewer searches lead to a cart. A brand wants proof that promoted listings brought in new orders. What would you measure?",
    followUp:
      "Almost every paid click came from a shopper who typed the brand’s exact name.",
    response:
      "I’d separate searches for a specific brand from generic searches. Among eligible shoppers I’d randomly withhold that promotion from some and count all purchases of the brand, including unpaid clicks. I’d compare extra brand margin with ad spend. For the platform I’d check total basket contribution plus ad income and watch abandonment and repeat use.",
    check:
      "Did your comparison count a shopper who found the brand without an ad?",
  },
  dispatch: {
    path: "experiments",
    title: "Did the new matching algorithm just take someone else’s cab?",
    brief:
      "Riders using a new dispatch rule complete 8% more trips than the control group. Both groups draw from the same drivers. How would you test a citywide launch?",
    followUp:
      "A driver accepts a trip at 8:55 and is still busy when you switch rules at 9:00.",
    response:
      "I’d switch the whole market between rules in randomised blocks, balancing weekdays and hours. I’d use trip durations and the time it takes supply to recover to pick block lengths and a transition period to exclude in both arms. I’d compare total rides per measured hour, rider wait and driver earnings. I’d check whether the result changes with a longer transition period.",
    check:
      "Would your experiment still work if drivers crossed zone boundaries?",
  },
  smartwatch: {
    path: "economics",
    title: "Would you fund open-box delivery for a ₹5,000 watch?",
    brief:
      "Shoppers buy inexpensive straps but leave before buying a watch. A partner offers doorstep inspection for a fee. How would you find out whether it helps?",
    followUp:
      "More watches ship, but shoppers can refuse them at the door and the partner charges for every attempt.",
    response:
      "I’d first check whether shoppers see a watch they want at a competitive price. Where inspection is available, I’d randomly show the option to eligible shoppers and leave the rest on standard delivery. I’d wait for the return window, then compare profit per assigned shopper after inspection fees, refusals and returns. I’d use the difference before fees to negotiate a ceiling per attempt.",
    check: "Did your calculation include the inspections that led to no sale?",
  },
  pizza: {
    path: "economics",
    title: "The bot closed my chat. Who paid for the second call?",
    brief:
      "A support bot closes more refund requests on its own. The support head wants to cut staffing. How would you check the savings?",
    followUp:
      "Customers now open a fresh ticket the next morning because the first ticket is closed.",
    response:
      "I’d group contacts about the same order and issue, then count the total cost over a fixed follow-up window. I’d compare similar complaints randomly routed to the two flows and include repeat calls, refunds and agent time. I’d also check unresolved complaints and repeat purchases. A cheaper first response can leave a more expensive problem tomorrow.",
    check: "Did you follow the complaint across channels and ticket IDs?",
  },
  cashback: {
    path: "economics",
    title: "How much of the cashback sale was next week’s shopping?",
    brief:
      "A grocery offer generated a large sales lift during the first week. The team wants to repeat it every month. What would you ask for?",
    followUp:
      "Spending fell below the comparison group for the next three weeks.",
    response:
      "I’d keep the original random groups and add up four weeks of spending per assigned customer, including anyone who never bought. Then I’d use actual item margins and subtract the platform’s share of cashback once. If the early gain disappears, I’d check whether shoppers brought purchases forward and test a smaller offer before committing more money.",
    check:
      "Did you distinguish extra sales from extra contribution after the reward?",
  },
  pass: {
    path: "economics",
    title: "How would you price a pass nobody has bought yet?",
    brief:
      "A shopping app wants an annual delivery pass. Subscribers to a weekend trial ordered three times as much as other shoppers. Can we use that to set the price?",
    followUp:
      "A random free trial increased orders. Does that tell you how many customers will pay ₹999?",
    response:
      "Frequent buyers have the most reason to volunteer. I’d use a random trial to estimate extra orders, lost delivery fees and extra fulfilment cost. That gives a starting price to test. I’d then compare real paid offers with a no-offer group and measure contribution per eligible customer, including people who decline. I’d check longer-term usage before promising annual returns.",
    check:
      "Did you distinguish the cost of the benefit from willingness to pay?",
  },
  eta: {
    path: "operations",
    title: "Which delivery estimate would you put on the restaurant page?",
    brief:
      "One model is usually within five minutes but occasionally misses by half an hour. The other is always eight minutes off. How do you pick?",
    followUp:
      "The biggest delays are almost all on rainy Fridays. Showing longer times also reduces orders.",
    response:
      "I’d ask how often each model promises food too early. I’d compare typical misses, the worst tenth and the share arriving over 15 minutes late by day and weather. Then I’d test the promise customers actually see and measure orders per visitor alongside cancellations and complaints. I’d check rainy evenings separately before choosing one policy for every hour.",
    check: "Did you account for people who leave before placing an order?",
  },
  milk: {
    path: "operations",
    title: "We sold 100 packets of milk every day. How many should we order?",
    brief:
      "A store stocks 100 packets. On some days it sells out by breakfast, on others just before closing. Can a sales forecast tell the difference?",
    followUp: "A buyer suggests stocking 150 everywhere tomorrow.",
    response:
      "I’d look at the time of the last sale, inventory checks and orders after restocking. Early sellouts hide demand. I’d try small increases in comparable stores on randomly chosen days, tracking extra units sold, waste and changes in the rest of the basket. I’d stop adding stock when the next packet’s expected gain no longer covers the expected waste.",
    check: "How would you distinguish a sold-out shelf from a quiet afternoon?",
  },
  headway: {
    path: "operations",
    title: "Why do passengers wait longer when the timetable looks fine?",
    brief:
      "Two bus services both average ten minutes between departures. One runs at even intervals. The other alternates between two and eighteen minutes. Which would you take if you reached the stop at random?",
    followUp:
      "Most riders arrive together when a Metro train pulls in. Does your answer change?",
    response:
      "With steady arrivals, eighteen out of twenty passengers land in the long gap. The average wait is (2 × 1 + 18 × 9) ÷ 20 = 8.2 minutes, versus five with even spacing. For Metro arrivals I’d line up actual arrival and boarding times. I’d also count people left behind and any delay to riders already on board before suggesting a hold.",
    check:
      "Did you weight the gaps by passengers and name the assumption behind that calculation?",
  },
  berth: {
    path: "operations",
    title: "Should we turn down a confirmed ₹2,500 fare?",
    brief:
      "One berth remains. Three shorter journeys could earn ₹2,900. On eight of ten comparable trips all three sold. What else would you need to know?",
    followUp:
      "The ninth trip sold one ticket for ₹900. Nobody booked the tenth. Your colleague’s report only includes trips with sales.",
    response:
      "I’d check that the berth was available on all ten trips. Waiting earned (8 × ₹2,900 + ₹900) ÷ 10 = ₹2,410 per trip. I’d take ₹2,500 for revenue. If the goal is access, the shorter tickets carried 25 people instead of ten. That’s ₹900 less for 15 extra passengers on this berth. I’d check what alternatives those travellers had.",
    check:
      "Did you include the empty trip and explain what could change your decision?",
  },
} satisfies Record<ExerciseId, Interview>;
