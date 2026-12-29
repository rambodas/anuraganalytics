-- Whitefield, Bengaluru | PostgreSQL | all data are fictional.
-- Run once in a fresh session. All tables and views are temporary.
-- One 500 ml milk SKU. Times are store-local (IST), no replenishment.
-- 1. What happened after the app showed the product as unavailable?
CREATE TEMP TABLE availability (
  store text, sku text, off_at timestamp, back_at timestamp,
  PRIMARY KEY (store, sku, off_at), CHECK (off_at < back_at)
);
INSERT INTO availability VALUES
  ('Whitefield','milk500','2026-12-29 10:00','2026-12-30 06:00');

-- One row per logged event. A session belongs to one store-day.
-- 'paid' means successful checkout, with any other milk purchase flagged
-- on that event. Repeated telemetry must not multiply sessions.
CREATE TEMP TABLE events (
  store text, session_id text, at_time timestamp, kind text, sku text,
  other_milk boolean DEFAULT false
);
INSERT INTO events VALUES
  ('Whitefield','s0','2026-12-29 09:59','view','milk500',false),
  ('Whitefield','s1','2026-12-29 10:00','search','milk500',false),
  ('Whitefield','s1','2026-12-29 10:01','view','milk500',false),
  ('Whitefield','s1','2026-12-29 10:01','view','milk500',false),
  ('Whitefield','s1','2026-12-29 10:02','cart','alternative',false),
  ('Whitefield','s1','2026-12-29 10:03','paid',NULL,true),
  ('Whitefield','s2','2026-12-29 10:04','view','milk500',false),
  ('Whitefield','s2','2026-12-29 10:05','paid',NULL,false),
  ('Whitefield','s3','2026-12-29 10:06','search','milk500',false),
  ('Whitefield','s3','2026-12-29 10:07','view','milk500',false),
  ('Whitefield','s4','2026-12-30 06:00','view','milk500',false),
  ('Indiranagar','s5','2026-12-29 11:00','view','milk500',false);

CREATE TEMP VIEW blocked_sessions AS
WITH blocked AS (
  SELECT e.store, e.session_id, min(e.at_time) AS first_view
  FROM events e JOIN availability a USING (store, sku)
  WHERE e.store = 'Whitefield' AND e.sku = 'milk500'
    AND e.kind = 'view'
    AND e.at_time >= a.off_at AND e.at_time < a.back_at
  GROUP BY e.store, e.session_id
)
SELECT b.session_id,
       CASE WHEN bool_or(p.other_milk) THEN 'other milk'
            WHEN count(p.at_time) > 0 THEN 'no milk'
            ELSE 'no purchase' END AS outcome
FROM blocked b LEFT JOIN events p
  ON p.store = b.store AND p.session_id = b.session_id
 AND p.kind = 'paid' AND p.at_time > b.first_view
GROUP BY b.store, b.session_id;

SELECT * FROM blocked_sessions ORDER BY session_id;

-- 2. Find days similar to tomorrow. One row per prior Whitefield weekday.
-- visits_7d counts app visits in the seven full days BEFORE each order cutoff.
-- The high-stock audit dates were selected before observing demand.
-- All selected audit days stayed available. If one sells out, investigate
-- censoring rather than treating the recorded total as demand.
CREATE TEMP TABLE history (
  day date PRIMARY KEY, visits_7d int NOT NULL,
  audit boolean NOT NULL, promo boolean NOT NULL,
  before_10 int NOT NULL, packets int NOT NULL,
  CHECK (before_10 BETWEEN 0 AND packets)
);
INSERT INTO history VALUES
  ('2026-12-14', 7100, true,  false,  50, 130),
  ('2026-12-15', 9800, true,  false,  75, 180),
  ('2026-12-16',10100, true,  false, 110, 250),
  ('2026-12-17',10001, false, false, 100, 100),
  ('2026-12-18',10010, true,  true,  185, 450),
  ('2026-12-21',10200, true,  false, 116, 320),
  ('2026-12-22', 9950, true,  false,  85, 220),
  ('2026-12-23',10030, true,  false, 114, 280),
  ('2026-12-24',12400, true,  false, 135, 340);

-- Assume tomorrow is a regular weekday with 10,000 visits in the lookback.
CREATE OR REPLACE TEMP VIEW neighbours AS
SELECT day, before_10, packets
FROM history
WHERE audit AND NOT promo AND day < DATE '2026-12-30'
ORDER BY abs(visits_7d - 10000), day DESC
LIMIT 5;

SELECT array_agg(packets ORDER BY packets) AS scenarios,
       avg(packets) AS mean_packets,
       sum(before_10) AS morning, sum(packets) AS full_day,
       round(100.0 * sum(before_10) / nullif(sum(packets), 0), 1) AS morning_pct
FROM neighbours;

-- 3. Compare every feasible single-packet quantity, not just round numbers.
-- Each scenario has equal probability. Loss is relative to perfect foresight.
CREATE TEMP VIEW policy_cost AS
SELECT q, shortage,
       avg(greatest(q - packets, 0)) AS leftovers,
       avg(greatest(packets - q, 0)) AS unmet,
       avg(15 * greatest(q - packets, 0)
           + shortage * greatest(packets - q, 0)) AS loss
FROM neighbours
CROSS JOIN generate_series(0, 400) AS stock(q)
CROSS JOIN (VALUES (5), (30)) AS costs(shortage)
GROUP BY q, shortage;

SELECT q, round(leftovers, 1) AS leftovers, round(unmet, 1) AS unmet,
       round(max(loss) FILTER (WHERE shortage = 5), 2) AS milk_loss,
       round(max(loss) FILTER (WHERE shortage = 30), 2) AS basket_loss
FROM policy_cost
WHERE q IN (100, 180, 220, 250, 280, 320)
GROUP BY q, leftovers, unmet ORDER BY q;

SELECT DISTINCT ON (shortage) shortage, q, round(loss, 2) AS best_loss
FROM policy_cost
ORDER BY shortage, loss, q;

-- 4. Walk forward on the next audit day. We already froze the forecast
-- before seeing the outcome. This one day illustrates scoring, not proof.
-- Suppose 240 packets sold with stock remaining. Compare the policies.
SELECT q, 15 * greatest(q - 240, 0)
          + 5 * greatest(240 - q, 0) AS milk_loss
FROM (VALUES (100), (220), (250), (280)) AS choices(q)
ORDER BY q;

-- Your turn: edit the shortage costs in step 3, then rerun in a fresh
-- session. Try 22.50 instead of 30. Is 280 still strictly better than 250?
-- Check all tied minima, as DISTINCT ON returns the smallest winner.
SELECT shortage, min(q) AS first_best, max(q) AS last_best
FROM (SELECT *, min(loss) OVER (PARTITION BY shortage) AS best
      FROM policy_cost) AS scored
WHERE loss = best GROUP BY shortage ORDER BY shortage;
