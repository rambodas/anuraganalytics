-- Five posts for Asha | PostgreSQL. Run in a fresh session.
-- All observations are fictional. Each table and view is temporary.
-- The request is at 08:30 IST on 29 December. Only settled labels are used.
CREATE TEMP TABLE candidates (
  id text PRIMARY KEY, author text NOT NULL, topic text NOT NULL,
  bucket text NOT NULL, hours_old int NOT NULL
);
-- One row per unique post AFTER permissions, safety, freshness and seen checks.
INSERT INTO candidates VALUES
  ('A','Neha','jobs','network jobs',1),
  ('B','Kabir','SQL','followed SQL',2),
  ('C','Meera','experiments','experiments',3),
  ('D','Dev','SQL','suggested SQL',7),
  ('E','Kabir','SQL','followed SQL',9),
  ('F','Data Circle','meetups','local meetups',4),
  ('G','Zoya','operations','hospital operations',8),
  ('H','Adi','routines','routines',1);

-- One row per earlier first-slot assignment for this reader.
CREATE TEMP TABLE first_slot (
  request_id text PRIMARY KEY, bucket text NOT NULL, served_at timestamptz NOT NULL
);
-- One row per action on that assigned post. Delivery retries may duplicate rows.
CREATE TEMP TABLE actions (request_id text, kind text, acted_at timestamptz);
CREATE TEMP TABLE past_counts (bucket text PRIMARY KEY, n int, positives int);
INSERT INTO past_counts VALUES
  ('followed SQL',30,8), ('suggested SQL',80,13), ('experiments',80,12),
  ('network jobs',30,4), ('local meetups',10,1), ('routines',20,0);
INSERT INTO first_slot
SELECT bucket || '-' || i, bucket,
       timestamptz '2026-12-28 08:30+05:30' - i * interval '7 hours'
FROM past_counts CROSS JOIN LATERAL generate_series(1, n) AS g(i);
INSERT INTO actions
SELECT f.request_id, 'save', f.served_at + interval '4 minutes'
FROM first_slot f JOIN past_counts c USING (bucket)
WHERE f.request_id IN (
  SELECT c.bucket || '-' || i FROM generate_series(1, c.positives) AS g(i)
);
-- A duplicate, a second positive, a like, an action exactly at the label cutoff,
-- an action before assignment and an immature request. None may add a positive.
INSERT INTO actions SELECT * FROM actions WHERE request_id = 'followed SQL-1';
INSERT INTO actions
SELECT request_id, 'comment', served_at + interval '6 minutes'
FROM first_slot WHERE request_id = 'followed SQL-1';
INSERT INTO actions
SELECT request_id, 'like', served_at + interval '5 minutes'
FROM first_slot WHERE request_id = 'routines-1';
INSERT INTO actions
SELECT request_id, 'comment', served_at + interval '24 hours'
FROM first_slot WHERE request_id = 'routines-2';
INSERT INTO actions
SELECT request_id, 'save', served_at - interval '1 minute'
FROM first_slot WHERE request_id = 'routines-3';
INSERT INTO first_slot VALUES
  ('pending','hospital operations','2026-12-28 08:30+05:30'),
  ('too old','network jobs','2026-11-30 08:29+05:30');

CREATE TEMP VIEW history AS
SELECT f.bucket, count(*) AS n,
       count(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM actions a
         WHERE a.request_id = f.request_id
           AND a.kind IN ('save','comment')
           AND a.acted_at >= f.served_at
           AND a.acted_at < f.served_at + interval '24 hours'
       )) AS hits
FROM first_slot f
WHERE f.served_at >= timestamptz '2026-11-30 08:30+05:30'
  AND f.served_at <  timestamptz '2026-12-28 08:30+05:30'
GROUP BY f.bucket;

CREATE TEMP VIEW scored AS
SELECT c.*, coalesce(h.hits, 0) AS hits, coalesce(h.n, 0) AS n,
       (coalesce(h.hits, 0) + 2.0) /
       (coalesce(h.n, 0) + 20) AS score
FROM candidates c LEFT JOIN history h USING (bucket);

SELECT id, author, hits, n, round(100 * score, 1) AS pct
FROM scored ORDER BY score DESC, hours_old, id;

-- Pick the best remaining post, reconsidering skipped topics after each slot.
-- One post per author, no adjacent repetition of the same topic.
CREATE TEMP VIEW feed AS
WITH RECURSIVE picks(slot, ids, authors, last_topic) AS (
  SELECT 0, ARRAY[]::text[], ARRAY[]::text[], NULL::text
  UNION ALL
  SELECT p.slot + 1, p.ids || s.id, p.authors || s.author, s.topic
  FROM picks p
  CROSS JOIN LATERAL (
    SELECT * FROM scored
    WHERE author <> ALL(p.authors)
      AND topic IS DISTINCT FROM p.last_topic
    ORDER BY score DESC, hours_old, id
    LIMIT 1
  ) s
  WHERE p.slot < 5
)
SELECT slot, ids[slot] AS id FROM picks WHERE slot > 0;
SELECT * FROM feed ORDER BY slot;

-- Pro. One first eligible request per distinct reader. Randomised F vs G at
-- slot five with the first four fixed. Counts below are invented test outcomes.
-- Each block of 1000 contains 400 readers who saw the fifth post.
CREATE TEMP TABLE trial (
  member_id int PRIMARY KEY, fifth text, reached boolean,
  hit_first_four boolean, hit_fifth boolean
);
INSERT INTO trial
SELECT i, CASE WHEN i <= 9000 THEN 'F' ELSE 'G' END,
       j <= 400, j BETWEEN 21 AND 240,
       j <= CASE WHEN i <= 9000 THEN 28 ELSE 36 END
FROM generate_series(1,10000) AS g(i)
CROSS JOIN LATERAL (SELECT (i - 1) % 1000 + 1 AS j) AS block;

SELECT fifth, count(*) AS assigned,
       count(*) FILTER (WHERE reached) AS seen,
       count(*) FILTER (WHERE hit_fifth) AS fifth_hits,
       count(*) FILTER (WHERE hit_first_four AND hit_fifth) AS both,
       count(*) FILTER (WHERE hit_first_four OR hit_fifth) AS any_hit
FROM trial GROUP BY fifth ORDER BY fifth;

-- Your turn. Within the G arm, move eight fifth-post successes from members
-- who already had a hit to those who didn't, without changing fifth_hits.
-- Uncomment both lines and rerun the SELECT immediately above.
-- UPDATE trial SET hit_fifth = false WHERE member_id BETWEEN 9029 AND 9036;
-- UPDATE trial SET hit_fifth = true  WHERE member_id BETWEEN 9241 AND 9248;
