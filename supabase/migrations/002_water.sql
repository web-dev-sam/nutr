-- Nutr — water tracking
-- Run after 001_initial.sql: SQL Editor → New query → paste → Run

-- Water logs are stored as food_entries (amount_eaten = ml, nutrients = 0) and
-- flagged with is_water so they can be excluded from the food log + totals.
ALTER TABLE food_entries  ADD COLUMN IF NOT EXISTS is_water BOOLEAN;

-- Optional custom daily water goal (ml). NULL = use the calculated 30ml/kg default.
ALTER TABLE user_settings ADD COLUMN IF NOT EXISTS water_goal_override FLOAT;
