-- Nutr — groups store their member entries; logging a portion re-adds the members, scaled
-- Run after 004_meal.sql: SQL Editor → New query → paste → Run

-- JSON array of { name, amountEaten, proteinPer100g, kcalPer100g?, fiberPer100g?, carbsPer100g?, fatPer100g? }
ALTER TABLE food_groups ADD COLUMN IF NOT EXISTS members JSONB;

-- Existing groups only kept batch averages: carry them over as a single member.
UPDATE food_groups
SET members = jsonb_build_array(jsonb_strip_nulls(jsonb_build_object(
  'name',           name,
  'amountEaten',    total_weight,
  'proteinPer100g', protein_per100g,
  'kcalPer100g',    kcal_per100g,
  'fiberPer100g',   fiber_per100g,
  'carbsPer100g',   carbs_per100g,
  'fatPer100g',     fat_per100g
)))
WHERE members IS NULL;

ALTER TABLE food_groups ALTER COLUMN members SET NOT NULL;

ALTER TABLE food_groups
  DROP COLUMN protein_per100g,
  DROP COLUMN kcal_per100g,
  DROP COLUMN fiber_per100g,
  DROP COLUMN carbs_per100g,
  DROP COLUMN fat_per100g,
  DROP COLUMN total_weight;
