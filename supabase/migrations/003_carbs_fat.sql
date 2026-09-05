-- Nutr — carbs & fat tracking
-- Run after 002_water.sql: SQL Editor → New query → paste → Run

ALTER TABLE food_entries  ADD COLUMN IF NOT EXISTS carbs_per100g FLOAT;
ALTER TABLE food_entries  ADD COLUMN IF NOT EXISTS fat_per100g   FLOAT;

ALTER TABLE food_groups   ADD COLUMN IF NOT EXISTS carbs_per100g FLOAT;
ALTER TABLE food_groups   ADD COLUMN IF NOT EXISTS fat_per100g   FLOAT;

-- Optional custom daily goals (g). NULL = use the calculated defaults
-- (fat: 30% of the calorie budget at 9 kcal/g; carbs: remaining calories at 4 kcal/g).
ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS carbs_goal_override FLOAT;
ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS fat_goal_override   FLOAT;
