-- Measuring a sponsored search launch | PostgreSQL | Anurag Das
-- Run once in a fresh session. No permanent tables. Fictional teaching data.
-- Each shopper enters once on the first eligible atta search. One advertiser.
-- Query intent is recorded before random assignment. No ads on later searches.
-- The following indices construct example outcomes, not randomisation code.
-- Cart = relevant add from this search within 10 minutes. Basket = completed
-- order placed within 24 hours, via any channel on the platform.
-- At most one click, basket and sponsor pack per shopper in this exercise.
-- The sponsor pays Rs 10 per click. Ad serving cost is assumed zero.
-- A click followed by a sponsor purchase in the window gets attribution.
CREATE TEMP TABLE search_test (
  shopper int PRIMARY KEY,
  arm text NOT NULL CHECK (arm IN ('control','sponsored')),
  intent text NOT NULL CHECK (intent IN ('generic','branded')),
  cart int NOT NULL CHECK (cart IN (0,1)),
  basket int NOT NULL CHECK (basket IN (0,1)),
  clicked int NOT NULL CHECK (clicked IN (0,1)),
  brand_pack int NOT NULL CHECK (brand_pack BETWEEN 0 AND basket),
  CHECK (arm = 'sponsored' OR clicked = 0)
);

WITH cells(base,arm,intent,n_cart,n_basket,n_pack,n_click,n_credited) AS (
  VALUES
    (0,'control','generic',16000,8000,4500,0,0),
    (50000,'control','branded',24000,12000,3500,0,0),
    (100000,'sponsored','generic',16400,8150,4800,2000,900),
    (150000,'sponsored','branded',22400,11050,3360,2000,700)
)
INSERT INTO search_test
SELECT base+i,arm,intent,(i<=n_cart)::int,(i<=n_basket)::int,
       (i<=n_credited OR i>50000-(n_click-n_credited))::int,
       (i<=n_pack)::int
FROM cells CROSS JOIN generate_series(1,50000) s(i);

-- 1. Platform and shopper outcomes.
SELECT arm, count(*) AS shoppers,
       round(100 * avg(cart), 2) AS cart_pct,
       sum(basket) AS baskets,
       sum(clicked) * 10 AS ad_revenue,
       sum(basket * 60 + clicked * 10) AS contribution
FROM search_test
GROUP BY arm
ORDER BY arm;

-- 2. Diagnose by original query and compare all sales with credited sales.
SELECT intent, arm,
       count(*) AS shoppers,
       sum(cart) AS adds,
       sum(basket) AS baskets,
       sum(brand_pack) AS all_brand_packs,
       sum(brand_pack * clicked) AS credited_packs,
       sum(clicked) * 10 AS spend
FROM search_test
GROUP BY intent, arm
ORDER BY intent, arm;

-- Bonus: all-brand sales per shopper and campaign return, allowing unequal groups.
WITH stats AS (
  SELECT arm, count(*) AS n, avg(brand_pack * 250) AS sales,
         sum(brand_pack * clicked * 250) AS credited,
         sum(clicked * 10) AS cost
  FROM search_test GROUP BY arm
)
SELECT a.credited::numeric / nullif(a.cost,0) AS reported_roas,
       (a.sales - b.sales) * a.n / nullif(a.cost,0) AS incremental_roas
FROM stats a CROSS JOIN stats b
WHERE a.arm='sponsored' AND b.arm='control';

-- Approximate 95% intervals under independent shopper assignment.
-- Each interval is for one metric. cart_pp is measured in percentage points.
WITH stats AS (
  SELECT arm,metric,avg(v) AS est,var_samp(v)/count(*) AS variance
  FROM search_test
  CROSS JOIN LATERAL (VALUES ('cart_pp',100.0*cart),
    ('platform_rs',60*basket+10*clicked),('brand_rs',250*brand_pack)
  ) AS m(metric,v)
  GROUP BY arm,metric
), diffs AS (
  SELECT a.metric,a.est-b.est AS delta,sqrt(a.variance+b.variance) AS se
  FROM stats a JOIN stats b USING(metric)
  WHERE a.arm='sponsored' AND b.arm='control'
)
SELECT metric,round(delta,3) AS lift,round(delta-1.96*se,3) AS low95,
       round(delta+1.96*se,3) AS high95
FROM diffs ORDER BY metric;
