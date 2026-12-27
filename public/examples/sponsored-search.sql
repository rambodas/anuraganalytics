-- The Retail Media Trap | Anurag Das | PostgreSQL
-- Run in a fresh session. Fictional data with constructed counts, no permanent tables.
-- Experiment 1. One row per shopper on the first eligible search. 'loyal'
-- means a branded query matching all six most recent category purchases.
-- No brand in the query => generic. Other branded queries => other_brand.
-- Cart = relevant item from these results added within ten minutes.
-- Orders = any completed basket placed within 24 hours, at most one in this toy data.
-- Each completed basket contributes Rs 60 after variable costs, before ads.
-- One billable click at most per shopper, Rs 10 net, zero ad serving cost assumed.
-- Deterministic fixture indices encode outcomes. In practice use the assignment log.
CREATE TEMP TABLE search_test (
  shopper int PRIMARY KEY,
  arm text NOT NULL CHECK (arm IN ('one','two')),
  intent text NOT NULL,
  cart int NOT NULL CHECK (cart IN (0,1)),
  orders int NOT NULL CHECK (orders IN (0,1)),
  ad_rs numeric NOT NULL,
  trade_rs numeric NOT NULL
);
WITH design (base,arm,intent,n,carts,buys,clicks) AS (
 VALUES
 (0,'one','generic',50000,16000,8000,4000),
 (50000,'one','other_brand',30000,12000,6000,3000),
 (80000,'one','loyal',20000,12000,6000,3000),
 (100000,'two','generic',50000,16400,8150,6000),
 (150000,'two','other_brand',30000,12000,6000,4500),
 (180000,'two','loyal',20000,10400,5050,3500)
)
INSERT INTO search_test
SELECT base+i,arm,intent,(i<=carts)::int,(i<=buys)::int,
       10*((113*i)%n < clicks)::int,60*(i<=buys)::int
FROM design CROSS JOIN LATERAL generate_series(1,n) AS x(i);

-- Experiment 2. Separate advertiser holdout on own-brand queries.
-- 'brand_sales' counts all the brand's sales on the platform in seven days.
-- 'credited' is the subset attributed to clicks. Each pack costs Rs 250.
CREATE TEMP TABLE brand_test (
  shopper int PRIMARY KEY,
  arm text NOT NULL CHECK (arm IN ('holdout','eligible')),
  spend numeric NOT NULL,
  credited numeric NOT NULL,
  brand_sales numeric NOT NULL,
  CHECK (credited BETWEEN 0 AND brand_sales)
);
INSERT INTO brand_test
SELECT i,'holdout',0,0,250*(i<=2000)::int
FROM generate_series(1,10000) s(i)
UNION ALL
SELECT i+10000,'eligible',10*(i<=1000)::int,250*(i<=400)::int,
       250*(i<=400 OR i BETWEEN 1001 AND 2640)::int
FROM generate_series(1,10000) s(i);

-- 1. First eligible search and full basket economics, including non-clickers.
SELECT coalesce(intent, 'all') AS segment, arm,
       count(*) AS shoppers, sum(cart) AS carts,
       round(100 * avg(cart), 2) AS cart_pct,
       sum(orders) AS baskets,
       sum(ad_rs) AS ads,
       sum(trade_rs + ad_rs) AS total_rs
FROM search_test
GROUP BY GROUPING SETS ((intent, arm), (arm))
ORDER BY segment, arm;

-- 2. Compare attributed ROAS and incremental ROAS. Only the eligible arm spends.
WITH results AS (
  SELECT arm, count(*) AS n,
         sum(credited) AS credited,
         sum(spend) AS cost,
         avg(brand_sales) AS sales_per_shopper
  FROM brand_test
  GROUP BY arm
)
SELECT e.credited / nullif(e.cost, 0) AS roas,
       (e.sales_per_shopper - h.sales_per_shopper)
       * e.n / nullif(e.cost, 0) AS incremental_roas
FROM results e CROSS JOIN results h
WHERE e.arm = 'eligible' AND h.arm = 'holdout';

-- Bonus. Approximate intervals for independent, equally weighted shoppers.
-- Endpoints are differences in percentage points or rupees per shopper.
-- For a campaign with fixed realised spend, divide brand lift per shopper
-- by spend per eligible shopper for a simple sensitivity range for iROAS.
WITH outcomes AS (
  SELECT arm='two' AS treatment, metric, val
  FROM search_test
  CROSS JOIN LATERAL (VALUES
    ('cart_pp',100.0*cart),
    ('platform_rs',ad_rs+trade_rs)
  ) AS v(metric,val)
  UNION ALL
  SELECT arm='eligible','brand_rs',brand_sales FROM brand_test
), stats AS (
  SELECT treatment,metric,avg(val) AS estimate,var_samp(val)/count(*) AS v
  FROM outcomes GROUP BY treatment,metric
), diffs AS (
  SELECT t.metric, t.estimate-c.estimate AS delta, sqrt(t.v+c.v) AS se
  FROM stats t JOIN stats c USING(metric)
  WHERE t.treatment AND NOT c.treatment
)
SELECT metric, round(delta,3) AS lift, round(delta-1.96*se,3) AS low95,
       round(delta+1.96*se,3) AS high95
FROM diffs ORDER BY metric;
