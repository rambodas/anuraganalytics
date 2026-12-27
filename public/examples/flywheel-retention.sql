-- Flywheel analytics | Anurag Das | PostgreSQL
-- Run the whole file in a fresh session. Uses temporary tables only.
-- These are deterministic teaching data. Counts are constructed, not observed.
-- Identity keys are local to each dataset. No connection to a real customer.
-- The four monthly states are food, grocery, both and neither.
-- Each observation window is [signup + 30*(m-1) days, signup + 30*m days).
-- Only completed orders qualify. Inactive windows are explicitly represented.
CREATE TEMP TABLE history (
  customer_id int NOT NULL,
  month_no int CHECK (month_no BETWEEN 1 AND 6),
  state text NOT NULL CHECK (state IN ('food','both','grocery','neither')),
  PRIMARY KEY (customer_id, month_no)
);

-- Food starters. Four groups in month two with distinct month-three paths.
WITH paths AS (
  SELECT i,
    CASE WHEN i<=5000 THEN 'food' WHEN i<=7000 THEN 'both'
         WHEN i<=7500 THEN 'grocery' ELSE 'neither' END AS m2,
    CASE WHEN i<=3000 THEN 'food' WHEN i<=3400 THEN 'both'
         WHEN i<=3500 THEN 'grocery' WHEN i<=5000 THEN 'neither'
         WHEN i<=5500 THEN 'food' WHEN i<=6500 THEN 'both'
         WHEN i<=6700 THEN 'grocery' WHEN i<=7000 THEN 'neither'
         WHEN i<=7050 THEN 'food' WHEN i<=7150 THEN 'both'
         WHEN i<=7350 THEN 'grocery' WHEN i<=7500 THEN 'neither'
         WHEN i<=7900 THEN 'food' WHEN i<=7950 THEN 'both'
         WHEN i<=8000 THEN 'grocery' ELSE 'neither' END AS m3
  FROM generate_series(1,10000) AS s(i)
)
INSERT INTO history
SELECT i,m,CASE m WHEN 1 THEN 'food' WHEN 2 THEN m2 WHEN 3 THEN m3
  ELSE CASE WHEN (i*17)%10 < 10-m THEN
         CASE WHEN m3='neither' THEN 'food' ELSE m3 END
       ELSE 'neither' END END
FROM paths CROSS JOIN generate_series(1,6) AS s(m);

-- A further 2,000 customers bought both in month one.
INSERT INTO history
SELECT 10000+i,m,
  CASE WHEN m=1 OR i<=1760 THEN 'both' ELSE 'neither' END
FROM generate_series(1,2000) AS s(i) CROSS JOIN generate_series(1,6) AS t(m);

-- A separate, fully observed trial. Row grain is one assigned customer.
-- Monthly flags are 1 for at least one completed order, 0 otherwise.
-- Contributions include all variable costs and welcome offers, before CAC.
CREATE TEMP TABLE trial (
  customer_id int PRIMARY KEY,
  arm text NOT NULL CHECK (arm IN ('usual','plain','saved')),
  food6 int NOT NULL CHECK (food6 IN (0,1)),
  grocery4 int NOT NULL CHECK (grocery4 IN (0,1)),
  grocery5 int NOT NULL CHECK (grocery5 IN (0,1)),
  grocery6 int NOT NULL CHECK (grocery6 IN (0,1)),
  food_360 numeric NOT NULL, grocery_360 numeric NOT NULL
);
-- Construct counts within each arm. The row indices encode outcomes only
-- to make the example reproducible. In practice use the random assignment log.
WITH design (k,arm,overlap,g_only,f_only,regular,ever) AS (
  VALUES (0,'usual',500,500,3000,400,1600),
         (1,'plain',900,600,2600,500,3200),
         (2,'saved',1000,700,2600,800,4800)
)
INSERT INTO trial
SELECT k*10000+i,arm,
  (i<=overlap OR i BETWEEN overlap+g_only+1 AND overlap+g_only+f_only)::int,
  (i<=regular OR (i>regular AND i<=ever AND i%3=1))::int,
  (i<=regular OR (i>regular AND i<=ever AND i%3=2))::int,
  (i<=overlap+g_only)::int,
  40*(CASE WHEN i<=3500 THEN 20 WHEN i<=7000 THEN 8 ELSE 4 END),
  CASE WHEN i<=ever THEN 100+100*((i-1)%4) ELSE 0 END
FROM design CROSS JOIN generate_series(1,10000) AS s(i);

-- The exercises below use only these two finished tables.

-- Exercise 1
SELECT a.state AS month_1,
       count(*) AS customers,
       count(*) FILTER (WHERE b.state <> 'neither') AS retained,
       round(100 * avg((b.state <> 'neither')::int), 1) AS pct
FROM history a
JOIN history b USING (customer_id)
WHERE a.month_no = 1 AND b.month_no = 6
GROUP BY a.state
ORDER BY a.state DESC;

-- Exercise 2
SELECT b.state AS month_2, count(*) AS customers,
       count(*) FILTER (WHERE c.state = 'food') AS food,
       count(*) FILTER (WHERE c.state = 'both') AS both,
       count(*) FILTER (WHERE c.state = 'grocery') AS grocery,
       count(*) FILTER (WHERE c.state = 'neither') AS neither
FROM history a
JOIN history b USING (customer_id)
JOIN history c USING (customer_id)
WHERE a.month_no = 1 AND a.state = 'food'
  AND b.month_no = 2 AND c.month_no = 3
GROUP BY b.state
ORDER BY customers DESC;

-- Exercise 3
SELECT arm, count(*) AS assigned,
       sum(grocery6) AS grocery_buyers,
       sum(food6 * grocery6) AS both,
       sum(greatest(food6, grocery6)) AS retained,
       sum(grocery4 * grocery5 * grocery6) AS regulars,
       round(avg(food_360), 2) AS food_rs,
       round(avg(grocery_360), 2) AS grocery_rs,
       round(avg(food_360 + grocery_360), 2) AS total_rs,
       round(stddev_samp(food_360 + grocery_360), 2) AS sd_rs
FROM trial
GROUP BY arm
ORDER BY retained;

-- Bonus: reproduce the article's two approximate 95% intervals.
-- The retention effect is in percentage points, contribution in rupees.
-- These are individual intervals, not simultaneous multiple-test bounds.
WITH measures AS (
  SELECT arm, m.metric, m.val
  FROM trial
  CROSS JOIN LATERAL (VALUES
    ('retention_pp', 100.0 * greatest(food6, grocery6)),
    ('contribution_rs', food_360 + grocery_360)
  ) AS m(metric,val)
  WHERE arm IN ('plain','saved')
), stats AS (
  SELECT metric, arm, avg(val) AS estimate,
    CASE WHEN metric = 'retention_pp'
      THEN var_pop(val) / count(*)
      ELSE var_samp(val) / count(*) END AS variance_of_mean
  FROM measures
  GROUP BY metric, arm
), effects AS (
  SELECT s.metric, s.estimate - p.estimate AS lift,
         sqrt(s.variance_of_mean + p.variance_of_mean) AS se
  FROM stats s JOIN stats p USING (metric)
  WHERE s.arm='saved' AND p.arm='plain'
)
SELECT metric, round(lift,2) AS lift, round(se,3) AS se,
       round(lift - 1.96 * se,3) AS low_95,
       round(lift + 1.96 * se,3) AS high_95
FROM effects ORDER BY metric;
