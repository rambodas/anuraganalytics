-- The AI Support Trap | Anurag Das | PostgreSQL
-- Run this entire file once in a new session. All tables are temporary.
-- These deterministic teaching examples do not describe any real platform.
-- Part 1: order 999, restaurant 7, 21:00 IST. Each order here is one pizza.
SET TIME ZONE 'Asia/Kolkata';
CREATE TEMP TABLE deliveries (
  order_id int PRIMARY KEY,
  kitchen int NOT NULL,
  delivered_at timestamptz NOT NULL
);
CREATE TEMP TABLE reports (
  report_id int PRIMARY KEY,
  order_id int NOT NULL REFERENCES deliveries,
  reason text NOT NULL,
  received_at timestamptz NOT NULL
);
INSERT INTO deliveries
SELECT i, 7, timestamptz '2026-12-18 19:00+05:30' + (i-1)*interval '5 minutes'
FROM generate_series(1,20) s(i);
INSERT INTO deliveries VALUES
 (999,7,'2026-12-18 20:55+05:30'), -- current complaint
 (21,7,'2026-12-18 18:59:59+05:30'),
 (22,7,'2026-12-18 21:00+05:30'),
 (23,8,'2026-12-18 19:30+05:30');
INSERT INTO reports VALUES
 (1,1,'burnt','2026-12-18 19:05+05:30'),
 (2,1,'burnt','2026-12-18 19:08+05:30'), -- same order, new chat
 (3,2,'burnt','2026-12-18 19:18+05:30'),
 (4,9,'burnt','2026-12-18 20:59:59+05:30'),
 (5,4,'late','2026-12-18 20:30+05:30'),
 (6,5,'burnt','2026-12-18 21:00+05:30'), -- boundary
 (7,6,'burnt','2026-12-18 21:10+05:30'), -- future information
 (8,21,'burnt','2026-12-18 19:12+05:30'),
 (9,23,'burnt','2026-12-18 19:50+05:30'),
 (10,999,'burnt','2026-12-18 20:59+05:30');

-- Part 2: a separate, fully observed experiment. One row per customer.
-- Values encode the worked example, not a live assignment algorithm.
-- Repeat contacts relate to the index order only. All linked cases settled.
-- Future contribution is after costs on later orders, excluding index costs.
CREATE TEMP TABLE cases (
  customer_id int PRIMARY KEY,
  arm text NOT NULL CHECK (arm IN ('standard','context')),
  first_agent int NOT NULL CHECK (first_agent IN (0,1)),
  later_contacts int NOT NULL CHECK (later_contacts >= 0),
  refund_rs numeric NOT NULL,
  returned int NOT NULL CHECK (returned IN (0,1)),
  future_rs numeric NOT NULL
);
WITH design(k,arm,first_n,later_n,paid_n,back_n) AS (
  VALUES (0,'standard',1000,2500,2000,5000),
         (1,'context',3000,500,2500,5500)
)
INSERT INTO cases
SELECT k*10000+i, arm,
       ((i*103)%10000 < first_n)::int,
       ((i*277)%10000 < later_n)::int,
       800 * ((i*439)%10000 < paid_n)::int,
       (i < back_n)::int,
       CASE WHEN i < 2500 THEN 200 WHEN i < back_n THEN 1000 ELSE 0 END
FROM design CROSS JOIN generate_series(0,9999) s(i);

-- 1. Check the restaurant at the moment we need to make the decision.
WITH recent AS (
  SELECT d.order_id,
         EXISTS (
           SELECT 1 FROM reports r
           WHERE r.order_id = d.order_id
             AND r.reason = 'burnt'
             AND r.received_at < t.cutoff
         ) AS reported
  FROM deliveries d
  CROSS JOIN (
    SELECT timestamptz '2026-12-18 21:00+05:30' AS cutoff
  ) t
  WHERE d.kitchen = 7 AND d.order_id <> 999
    AND d.delivered_at >= t.cutoff - interval '2 hours'
    AND d.delivered_at < t.cutoff
)
SELECT count(*) AS delivered,
       count(*) FILTER (WHERE reported) AS burnt,
       round(100 * avg(reported::int), 1) AS pct
FROM recent;

-- 2. Score each policy per assigned customer.
WITH scored AS (
  SELECT *,
         4 + 120 * (first_agent + later_contacts) AS help_rs
  FROM cases
)
SELECT arm, count(*) AS customers,
       sum(first_agent) AS initial, sum(later_contacts) AS later,
       round(100 * avg(returned), 1) AS repeat_pct,
       avg(help_rs) AS support, avg(refund_rs) AS refunds,
       avg(future_rs) AS future,
       avg(future_rs - refund_rs - help_rs) AS nfv,
       round(stddev_samp(future_rs - refund_rs - help_rs), 2) AS sd
FROM scored
GROUP BY arm
ORDER BY arm DESC;

-- Bonus: approximate 95% intervals for independent customer assignments.
-- Use the full precision standard deviations, not the displayed rounded values.
WITH stats AS (
  SELECT arm, metric, avg(x) AS estimate,
         var_samp(x)/count(*) AS v
  FROM cases
  CROSS JOIN LATERAL (VALUES
    ('repeat_pp',100.0*returned),
    ('nfv_rs',future_rs-refund_rs-4-120*(first_agent+later_contacts))
  ) AS m(metric,x)
  GROUP BY arm,metric
), differences AS (
  SELECT a.metric, a.estimate-b.estimate AS diff, sqrt(a.v+b.v) AS se
  FROM stats a JOIN stats b USING (metric)
  WHERE a.arm='context' AND b.arm='standard'
)
SELECT metric, round(diff,2) AS lift, round(se,2) AS se,
       round(diff-1.96*se,2) AS low95, round(diff+1.96*se,2) AS high95
FROM differences ORDER BY metric;
