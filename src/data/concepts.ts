// Keys match the stable exercise IDs in practice.ts.
export const concepts: Record<string, { title: string; definition: string }> = {
  sales: {
    title: "Revenue decomposition",
    definition:
      "Break sales into traffic, conversion and order value. A change in any one of them can move the total.",
  },
  joins: {
    title: "Table grain",
    definition:
      "The grain tells you what one row represents. An order and an item in that order have different grains.",
  },
  retention: {
    title: "Cohort maturity",
    definition:
      "A group of shoppers is ready for a 30-day retention check once everyone has had 30 days to come back.",
  },
  search: {
    title: "Unmet demand",
    definition:
      "A failed search shows interest. How many of those shoppers would actually buy if the item were available?",
  },
  eta: {
    title: "Mean absolute error",
    definition:
      "Measure how far each prediction was from reality, ignoring the direction. Then average those distances.",
  },
  checkout: {
    title: "Break-even point",
    definition:
      "This is where extra costs exactly match extra earnings. A risk team might measure it in disputed payments.",
  },
  reorder: {
    title: "Selection bias",
    definition:
      "People who choose to try a feature may already behave differently from people who skip it.",
  },
  berth: {
    title: "Expected revenue",
    definition:
      "A ₹1,200 ticket that sells seven times in ten earns an average of ₹840 per opportunity. Count the three times it earns nothing, too.",
  },
  dispatch: {
    title: "Interference",
    definition:
      "One rider’s booking changes which drivers are available to everyone else. An experiment can affect people outside the test group.",
  },
  cashback: {
    title: "Incrementality",
    definition:
      "How much more did customers spend than they would have spent without the offer? That difference is the incremental revenue.",
  },
  pass: {
    title: "Break-even price",
    definition:
      "The fee that leaves the business as well off as it would be without the pass. Count the delivery fees it gives up and the margin on extra orders.",
  },
  gmv: {
    title: "Input metrics",
    definition:
      "An input metric tracks a step that contributes to a business result. For example, how often does tapping Apply actually send the promo code to the server?",
  },
  sponsored: {
    title: "Incremental ROAS",
    definition:
      "The extra sales caused by a campaign divided by the extra ad spend. A random holdout helps estimate what would have sold anyway.",
  },
  pizza: {
    title: "Cost to serve",
    definition:
      "What the company spends helping a customer across every contact about the same problem, including follow-up calls.",
  },
  flywheel: {
    title: "Growth flywheel",
    definition:
      "A loop where using a product makes it more useful the next time, giving customers a reason to return.",
  },
  milk: {
    title: "Censored demand",
    definition:
      "If a store sells its last packet of milk at 10 am, sales tell us the minimum people wanted. We can’t see how many more packets would have sold later.",
  },
  feed: {
    title: "Position bias",
    definition:
      "A post at the top gets more chances to be read. Comparing raw responses across positions can make a post look better simply because we put it first.",
  },
  fraud: {
    title: "Payer concentration",
    definition:
      "What share of today’s payments came from the account that paid most often? If one account made 181 of 200 payments, its share is 90.5%.",
  },
  smartwatch: {
    title: "Unit economics",
    definition:
      "Pick a unit, such as an order, and compare what you earn with what you spend on it. Remember to account for failed orders.",
  },
  judgement: {
    title: "Checking an AI recommendation",
    definition:
      "Underline the number in the recommendation. Did you measure it, or did someone assume it? A shop that sold 1,500 fewer meals last week can’t promise 1,500 extra sales next week.",
  },
  retries: {
    title: "Idempotency",
    definition:
      "Run the same file twice and you should still have one copy of each order. The same idea applies when you retry a refund. The customer should get the money once.",
  },
  headway: {
    title: "Passenger-weighted averages",
    definition:
      "More people turn up during a long gap between buses. When estimating the average wait, give each gap a weight proportional to how many people experienced it.",
  },
};

// Anchor every rotation to Monday at midnight in India, regardless of the reader's time zone.
export function weekIndex(count: number, now = Date.now()) {
  const monday = Date.parse("2024-01-01T00:00:00+05:30");
  const week = Math.floor((now - monday) / (7 * 24 * 60 * 60 * 1000));
  return count ? ((week % count) + count) % count : 0;
}
