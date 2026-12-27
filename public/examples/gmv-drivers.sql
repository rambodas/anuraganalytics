-- PostgreSQL | Why did Net GMV fall 8%?
-- Run in a fresh session. All data is fictional. Money is in rupees.
-- Each week runs from Monday 00:00 IST up to the next Monday 00:00 IST.
-- Category and platform are fixed at entry. At most one order per session.
-- Net value is measured 7 days after each order, including zero-value orders.
CREATE TEMP TABLE weekly_sales (
  week_start date,
  category text,
  platform text,
  sessions integer NOT NULL,
  orders integer NOT NULL,
  net_gmv bigint NOT NULL,
  PRIMARY KEY (week_start, category, platform)
);

-- Cross the same segments with two weeks. Only mobile web electronics moves.
INSERT INTO weekly_sales
SELECT wk, category, platform, visits, n, n * rupees
FROM (VALUES
  ('Fashion',     'Android',    150000, 15000, 15000, 1200),
  ('Fashion',     'iOS',         90000,  9000,  9000, 1200),
  ('Fashion',     'Mobile web',  60000,  6000,  6000, 1200),
  ('Grocery',     'Android',    250000, 25000, 25000,  480),
  ('Grocery',     'iOS',        150000, 15000, 15000,  480),
  ('Grocery',     'Mobile web', 100000, 10000, 10000,  480),
  ('Electronics', 'Android',     60000,  6000,  6000, 2000),
  ('Electronics', 'iOS',         40000,  4000,  4000, 2000),
  ('Electronics', 'Mobile web', 100000, 10000,  6000, 2000)
) AS s(category, platform, visits, prior_n, current_n, rupees)
CROSS JOIN LATERAL (VALUES
  (DATE '2026-11-30', prior_n),
  (DATE '2026-12-07', current_n)
) AS weeks(wk, n);

-- One row per electronics mobile web session. These sessions are already
-- in weekly_sales. Never add the two tables together.
-- Each flag represents a step reached in order. The first 10,000 sessions
-- in each week tapped Apply before checkout. One attempt per session here.
CREATE TEMP TABLE web_funnel (
  week_start date,
  session_id integer,
  saw_product boolean NOT NULL,
  cart boolean NOT NULL,
  tapped boolean NOT NULL,
  received boolean NOT NULL,
  approved boolean NOT NULL,
  checkout boolean NOT NULL,
  ordered boolean NOT NULL,
  PRIMARY KEY (week_start, session_id)
);

INSERT INTO web_funnel
SELECT wk, i, i <= 50000, i <= 25000, i <= 10000,
       i <= requests, i <= requests * 9 / 10,
       i <= starts OR i BETWEEN 10001 AND 16500,
       i <= starts * 8 / 10 OR i BETWEEN 10001 AND 15200
FROM (VALUES
  (DATE '2026-11-30', 9500, 6000),
  (DATE '2026-12-07', 1500, 1000)
) AS weeks(wk, requests, starts)
CROSS JOIN generate_series(1, 100000) AS sessions(i);

-- Check the business totals before drilling down.
SELECT week_start, sum(sessions) AS visits, sum(orders) AS placed,
       sum(net_gmv) AS rupees,
       round(100.0 * sum(orders) / nullif(sum(sessions), 0), 2) AS conversion_pct,
       round(sum(net_gmv) / nullif(sum(orders), 0), 2) AS net_per_order
FROM weekly_sales
GROUP BY week_start ORDER BY week_start;

-- 1. Rank the change by segment. Missing weeks remain NULL for inspection.
WITH segments AS (
  SELECT category, platform,
    sum(net_gmv) FILTER (
      WHERE week_start = DATE '2026-11-30'
    ) AS prior_gmv,
    sum(net_gmv) FILTER (
      WHERE week_start = DATE '2026-12-07'
    ) AS current_gmv
  FROM weekly_sales
  WHERE week_start IN (DATE '2026-11-30', DATE '2026-12-07')
  GROUP BY category, platform
)
SELECT category, platform, prior_gmv, current_gmv,
       current_gmv - prior_gmv AS change_rs
FROM segments
ORDER BY change_rs, category, platform;

-- 2. Compare two denominators for the promo journey.
SELECT week_start,
  count(*) FILTER (WHERE cart) AS carts,
  count(*) FILTER (WHERE checkout) AS starts,
  count(*) FILTER (WHERE ordered) AS orders,
  count(*) FILTER (WHERE tapped) AS taps,
  count(*) FILTER (WHERE tapped AND received) AS requests,
  round(100.0 * count(*) FILTER (WHERE tapped AND received)
    / nullif(count(*) FILTER (WHERE tapped), 0), 1) AS reach_pct,
  round(100.0 * count(*) FILTER (WHERE received AND approved)
    / nullif(count(*) FILTER (WHERE received), 0), 1) AS approval_pct
FROM web_funnel
GROUP BY week_start
ORDER BY week_start;

-- 3. Extra practice. Did checkout starts fall among people who never tapped?
SELECT week_start, tapped, count(*) AS carts,
       count(*) FILTER (WHERE checkout) AS starts,
       count(*) FILTER (WHERE ordered) AS orders
FROM web_funnel
WHERE cart
GROUP BY week_start, tapped
ORDER BY week_start, tapped;
