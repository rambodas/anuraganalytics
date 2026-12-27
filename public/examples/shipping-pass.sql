-- PostgreSQL | Pricing a free-shipping pass. All figures are fictional.
-- Run once in a fresh session. All objects are temporary. Amounts in INR.
-- A separate 30-day wallet pilot. Each row represents one assigned shopper.
CREATE TEMP TABLE wallet_pilot (
  shopper_id int PRIMARY KEY,
  group_name text NOT NULL,
  month_one int NOT NULL,
  month_two int NOT NULL
);
INSERT INTO wallet_pilot
SELECT i, CASE WHEN i <= 1000 THEN 'usual' ELSE 'wallet' END,
       CASE WHEN i <= 1000 THEN 1 + i % 2 ELSE 2 END,
       CASE WHEN i <= 1000 THEN 1 + i % 2 ELSE 1 + (i % 5 = 0)::int END
FROM generate_series(1, 2000) AS t(i);

-- Credit lasts 30 days. Each waived fee uses INR 50, capped at 10 orders.
SELECT group_name, count(*) AS assigned, sum(month_one) AS first_30,
       sum(month_two) AS next_30,
       sum(CASE WHEN group_name = 'wallet'
                THEN least(500, 50 * month_one) ELSE 0 END) AS credit_used
FROM wallet_pilot GROUP BY group_name ORDER BY group_name;

-- A DIFFERENT, paid test. One row per customer, including non-buyers.
-- offer_rs = 0 means no offer, not a free pass. Customers decide on day 0.
-- Balanced past-order strata with hand-set outcomes, not a random simulator.
CREATE TEMP TABLE assignment (
  customer_id int PRIMARY KEY,
  offer_rs int NOT NULL,
  prior_orders int NOT NULL,
  fee_paid int NOT NULL,
  CHECK (fee_paid IN (0, offer_rs))
);
INSERT INTO assignment
SELECT block_id * 10000 + i, price,
       CASE WHEN i <= 5000 THEN 20 WHEN i <= 7000 THEN 40 ELSE 0 END,
       CASE WHEN i <= buyers_20 OR i BETWEEN 5001 AND 5000 + buyers_40
            THEN price ELSE 0 END
FROM (VALUES
  (0,    0,    0,    0),
  (1, 1200, 3000, 1000),
  (2, 1500, 1200,  800),
  (3, 1800,  100,  700)
) AS offers(block_id, price, buyers_20, buyers_40)
CROSS JOIN generate_series(1,10000) AS people(i);

-- One summary per customer with orders over the same 365 days after assignment.
-- No row for zero orders. Each non-member pays exactly the shipping cost.
-- Within each active stratum, order counts vary by +/- 4 around the mean.
-- Prior activity is descriptive. Use the randomized no-offer group for lift.
CREATE TEMP TABLE order_totals (
  customer_id int PRIMARY KEY REFERENCES assignment,
  orders int NOT NULL,
  margin_before_shipping int NOT NULL,
  shipping_collected int NOT NULL,
  delivery_cost int NOT NULL
);
INSERT INTO order_totals
SELECT customer_id, n, 50 * n,
       CASE WHEN fee_paid > 0 THEN 0 ELSE 50 * n END, 50 * n
FROM (
  SELECT customer_id, fee_paid,
         CASE WHEN fee_paid > 0 THEN 50 ELSE prior_orders END
           + CASE WHEN customer_id % 2 = 0 THEN 4 ELSE -4 END AS n
  FROM assignment WHERE prior_orders > 0
) AS generated;

-- 1. What is each offer worth per customer assigned?
CREATE TEMP VIEW pass_results AS
SELECT a.customer_id, a.offer_rs, a.fee_paid, a.prior_orders,
       coalesce(o.orders, 0) AS orders,
       a.fee_paid + coalesce(
         o.margin_before_shipping + o.shipping_collected
         - o.delivery_cost, 0
       ) AS contribution
FROM assignment a
LEFT JOIN order_totals o USING (customer_id);

SELECT offer_rs, count(*) AS assigned,
       count(*) FILTER (WHERE fee_paid > 0) AS buyers,
       sum(orders) AS total_orders,
       round(avg(contribution), 2) AS rs_per_customer
FROM pass_results
GROUP BY offer_rs
ORDER BY offer_rs;

-- 2. Describe who bought the pass. Do not estimate causal lift from this cut.
SELECT offer_rs,
       count(*) FILTER (WHERE prior_orders = 20) AS lighter,
       count(*) FILTER (WHERE prior_orders = 40) AS heavier,
       round(avg(prior_orders), 1) AS prior_avg,
       round(avg(orders), 1) AS member_avg
FROM pass_results
WHERE fee_paid > 0
GROUP BY offer_rs
ORDER BY offer_rs;

-- 3. Reconcile every offer to the same control and try a delivery cost shock.
-- Extra INR 5 on every shipment in BOTH groups. Customer prices stay fixed.
WITH results AS (
  SELECT offer_rs, avg(contribution) AS actual,
         avg(contribution - 5 * orders) AS stressed
  FROM pass_results GROUP BY offer_rs
)
SELECT t.offer_rs, round(t.actual - c.actual, 2) AS lift_rs,
       round(t.stressed - c.stressed, 2) AS stressed_lift_rs
FROM results t CROSS JOIN results c
WHERE c.offer_rs = 0 AND t.offer_rs > 0
ORDER BY t.offer_rs;
