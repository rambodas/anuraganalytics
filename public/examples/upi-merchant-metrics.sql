-- Fictional UPI case study. Run once in a fresh PostgreSQL session.
-- Each row is a successful payment. Dates are local to India.
CREATE TEMP TABLE shop_payments (
    payment_id integer PRIMARY KEY,
    shop_id integer NOT NULL,
    paid_on date NOT NULL,
    payer_id integer NOT NULL,
    rupees integer NOT NULL
);

-- Monday. Accounts 1 to 20 paid twice, 21 to 180 paid once.
INSERT INTO shop_payments
SELECT n, 42, DATE '2026-12-28', 1 + (n - 1) % 180,
       CASE WHEN n % 2 = 0 THEN 80 ELSE 120 END
FROM generate_series(1, 200) AS rows(n);

-- Tuesday. Account 1 paid 181 times, 2 to 20 once each.
INSERT INTO shop_payments
SELECT 200 + n, 42, DATE '2026-12-29', GREATEST(1, n - 180),
       CASE WHEN n % 2 = 0 THEN 80 ELSE 120 END
FROM generate_series(1, 200) AS rows(n);

-- Daily totals and payments per payer. Expect 1.11 and 10.00.
SELECT shop_id, paid_on,
  COUNT(*) AS payments,
  SUM(rupees) AS collected,
  COUNT(DISTINCT payer_id)
    AS payers,
  ROUND(
    COUNT(*)::numeric /
    COUNT(DISTINCT payer_id), 2
  ) AS payments_per_payer
FROM shop_payments
GROUP BY shop_id, paid_on
ORDER BY shop_id, paid_on;

-- Tuesday's three most frequent payers. Expect counts of 181, 1 and 1.
SELECT payer_id, COUNT(*) AS payments
FROM shop_payments
WHERE shop_id = 42
  AND paid_on = '2026-12-29'
GROUP BY payer_id
ORDER BY payments DESC, payer_id
LIMIT 3;
