-- The missing ₹499 order. Run in a fresh PostgreSQL session.
-- All names, identifiers, amounts and events are simulated.
-- This is the payments app's own data. There are no external platform joins.
CREATE TEMP TABLE recipients (payee text PRIMARY KEY);
INSERT INTO recipients VALUES ('P'), ('Q'), ('R'), ('S');

-- Each row is a delivery of a final successful credit event.
-- A repeated delivery of one payment has the same immutable payload.
CREATE TEMP TABLE credits (
  payment_id text NOT NULL, payee text NOT NULL, payer text NOT NULL,
  paid_at timestamptz NOT NULL, received_at timestamptz NOT NULL,
  rupees int NOT NULL
);
CREATE TEMP VIEW windows AS
SELECT k, timestamptz '2026-12-30 19:10+05:30' - k * interval '168 hours' AS cut
FROM generate_series(0, 4) g(k);

-- Four comparison Wednesdays and the current Wednesday.
-- For each window, seed prior credits for returning payers only.
CREATE TEMP VIEW seed AS
SELECT w.k, w.cut, r.payee, i,
       concat_ws('-',r.payee,w.k,i) AS person,
       i <= CASE WHEN w.k > 0 THEN 9
                 WHEN r.payee = 'P' THEN 90 ELSE 6 END AS is_returning
FROM windows w CROSS JOIN recipients r
CROSS JOIN LATERAL generate_series(1, CASE WHEN w.k = 0 THEN 120 ELSE 12 END) g(i)
WHERE r.payee IN ('P','Q');

INSERT INTO credits
SELECT 'past-' || person, payee, person,
       cut - interval '1 day', cut - interval '1 day', 399
FROM seed WHERE is_returning;

INSERT INTO credits
SELECT 'now-' || person, payee, person, event_at, event_at, 499
FROM seed
CROSS JOIN LATERAL (
  SELECT cut - interval '10 minutes' + (i-1) * interval '5 seconds' AS event_at
) t;

-- R has four new payers and no baseline. S has no payments.
INSERT INTO credits
SELECT 'r-'||i, 'R', 'guest-'||i, cut - interval '1 minute',
       cut - interval '1 minute', 499
FROM windows CROSS JOIN generate_series(1,4) g(i) WHERE k=0;
-- One retry, one credit exactly at the cutoff, one late delivery.
INSERT INTO credits SELECT * FROM credits WHERE payment_id = 'now-Q-0-2';
INSERT INTO credits
SELECT 'boundary', 'Q', 'other', cut, cut, 499 FROM windows WHERE k=0;
INSERT INTO credits
SELECT 'late', 'P', 'late', cut - interval '2 minutes',
       cut + interval '1 minute', 499 FROM windows WHERE k=0;

-- Replay what the analyst could see at each cutoff. One row per payment.
CREATE TEMP VIEW known AS
SELECT DISTINCT ON (w.k,c.payment_id)
       w.k, w.cut, c.payment_id, c.payee, c.payer, c.paid_at, c.rupees
FROM windows w JOIN credits c
  ON c.received_at < w.cut AND c.paid_at < w.cut
 AND c.paid_at >= w.cut - interval '10 minutes' - interval '672 hours'
ORDER BY w.k,c.payment_id,c.received_at;

-- Collapse to one row per payer and payee per window before computing shares.
-- A payer is new here if no paid relationship appeared in the preceding 28 days.
CREATE TEMP VIEW pairs AS
SELECT k, payee, payer,
       count(*) FILTER (WHERE paid_at >= cut - interval '10 minutes') AS payments,
       sum(rupees) FILTER (WHERE paid_at >= cut - interval '10 minutes') AS amount,
       bool_or(paid_at < cut - interval '10 minutes') AS seen_before
FROM known
GROUP BY k, payee, payer
HAVING bool_or(paid_at >= cut - interval '10 minutes');

CREATE TEMP VIEW features AS
SELECT w.k, r.payee, coalesce(sum(p.payments),0)::int AS payments,
       coalesce(sum(p.amount),0)::bigint AS amount,
       count(p.payer) AS payers,
       count(p.payer) FILTER (WHERE NOT p.seen_before) AS new_payers
FROM windows w CROSS JOIN recipients r
LEFT JOIN pairs p ON p.k = w.k AND p.payee = r.payee
GROUP BY w.k,r.payee;

SELECT payee, payments, amount, payers, new_payers,
       round(100.0 * new_payers / nullif(payers, 0), 1) AS new_pct
FROM features WHERE k = 0 ORDER BY payee;

-- Volume uses a median. The share pools payer-window observations.
CREATE TEMP VIEW comparison AS
WITH baseline AS (
  SELECT payee, percentile_cont(0.5) WITHIN GROUP (ORDER BY payments) AS typical,
         sum(new_payers)::numeric / nullif(sum(payers),0) AS usual_share
  FROM features WHERE k > 0 GROUP BY payee
)
SELECT f.payee, f.payments, f.payers, f.new_payers,
       b.typical, f.payments / nullif(b.typical,0) AS multiple,
       round(100 * b.usual_share,1) AS usual_pct,
       round(100.0 * f.new_payers / nullif(f.payers,0),1) AS now_pct,
       f.new_payers - f.payers * b.usual_share AS excess_new
FROM features f JOIN baseline b USING (payee)
WHERE f.k=0;
SELECT * FROM comparison ORDER BY payee;

-- Independent offline exercise. One row per band of ranked seller-days.
-- Each day's label is final after review. These are separate synthetic data.
CREATE TEMP TABLE bands (end_rank int PRIMARY KEY, cases int, abuse int);
INSERT INTO bands VALUES (50,50,35),(100,50,20),(250,150,15),(10000,9750,30);
CREATE TEMP VIEW results AS
SELECT end_rank, sum(abuse) OVER win AS found,
       sum(cases-abuse) OVER win AS legitimate,
       sum(abuse) OVER () AS all_abuse
FROM bands WINDOW win AS (ORDER BY end_rank);
SELECT end_rank, found, legitimate, all_abuse-found AS missed,
       round(100.0*found/end_rank,1) AS precision_pct,
       round(100.0*found/all_abuse,1) AS recall_pct,
       1000*found - 200*legitimate - 50*end_rank AS value_rupees
FROM results WHERE end_rank<=250 ORDER BY end_rank;
-- Try changing the cost of delaying a legitimate seller from 200 to 25.
