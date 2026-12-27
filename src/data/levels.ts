export const levels = ["Easy", "Medium", "Hard", "Pro"] as const;
export type Difficulty = (typeof levels)[number];

export const levelDescriptions: Record<Difficulty, string> = {
  Easy: "Start with a familiar customer problem. Find the friction and choose a small change to test.",
  Medium:
    "Break a business metric into parts and compare customer groups to explain what changed.",
  Hard: "Spot misleading comparisons, challenge assumptions and decide whether to roll out a change.",
  Pro: "Combine SQL and machine learning to solve problems at scale, from predicting delivery times to finding unmet demand.",
};
