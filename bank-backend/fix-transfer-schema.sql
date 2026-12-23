-- =============================================================================
-- SCHEMA CORRECTION SCRIPT
-- Removes NOT NULL constraint from to_account_id in transfers table
-- to allow external transfers to non-system accounts.
-- =============================================================================

BEGIN;

-- Alter the column to allow NULL values
ALTER TABLE transfers ALTER COLUMN to_account_id DROP NOT NULL;

COMMIT;
