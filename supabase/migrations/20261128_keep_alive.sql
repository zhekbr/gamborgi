-- ============================================================
-- KEEP-ALIVE TABLE TO PREVENT SUPABASE FREE-TIER PAUSING
-- ============================================================
-- A lightweight write (UPSERT of 1 row) reliably resets Supabase's
-- 7-day inactivity counter. Write access is restricted to service_role.

CREATE TABLE IF NOT EXISTS keep_alive (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  last_ping TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE keep_alive ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "keep_alive_service_only" ON keep_alive;
CREATE POLICY "keep_alive_service_only"
ON keep_alive FOR ALL
TO service_role
USING (true)
WITH CHECK (true);

INSERT INTO keep_alive (id, last_ping)
VALUES (1, NOW())
ON CONFLICT (id) DO UPDATE SET last_ping = EXCLUDED.last_ping;
