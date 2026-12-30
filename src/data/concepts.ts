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
      "Rank payer accounts by the amount each paid a shop today. Divide the top five accounts’ combined amount by all collections today. Did a handful of people account for most of the money?",
  },
  smartwatch: {
    title: "Unit economics",
    definition:
      "Pick a unit, such as an order, and compare what you earn with what you spend on it. Remember to account for failed orders.",
  },
};

// Anchor every rotation to Monday at midnight in India, regardless of the reader's time zone.
export function weekIndex(count: number, now = Date.now()) {
  const monday = Date.parse("2024-01-01T00:00:00+05:30");
  const week = Math.floor((now - monday) / (7 * 24 * 60 * 60 * 1000));
  return count ? ((week % count) + count) % count : 0;
}
