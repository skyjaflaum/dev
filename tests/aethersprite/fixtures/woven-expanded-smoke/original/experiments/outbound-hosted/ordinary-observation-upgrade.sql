-- Local fixture upgrade. Apply before granting the scoped observation column.
-- PostgreSQL fills old rows with independent opaque values during the ALTER.
ALTER TABLE event ADD COLUMN IF NOT EXISTS observation_ref uuid NOT NULL DEFAULT gen_random_uuid();

-- IF NOT EXISTS alone would silently accept a conflicting legacy column.
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_attribute a
      JOIN pg_attrdef d ON d.adrelid = a.attrelid AND d.adnum = a.attnum
     WHERE a.attrelid = 'event'::regclass AND a.attname = 'observation_ref'
       AND a.atttypid = 'uuid'::regtype AND a.attnotnull AND NOT a.attisdropped
       AND pg_get_expr(d.adbin, d.adrelid) IN ('gen_random_uuid()', 'pg_catalog.gen_random_uuid()')
  ) THEN
    RAISE EXCEPTION 'invalid observation_ref column definition';
  END IF;
END $$;
