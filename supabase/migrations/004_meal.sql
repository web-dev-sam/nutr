-- Nutr — user-chosen meal category
-- Run after 003_carbs_fat.sql: SQL Editor → New query → paste → Run

-- 'breakfast' | 'lunch' | 'dinner' | 'snack'. NULL = derive from the entry's creation time.
ALTER TABLE food_entries  ADD COLUMN IF NOT EXISTS meal TEXT;
