-- Nutr — initial schema
-- Run this in your Supabase project: SQL Editor → New query → paste → Run

-- ── user settings (singleton row, id = 'default') ────────────────────────────
CREATE TABLE IF NOT EXISTS user_settings (
  id                    TEXT        PRIMARY KEY DEFAULT 'default',
  device_id             UUID,
  weight                TEXT,
  height                TEXT,
  age                   TEXT,
  gender                FLOAT,
  activity              FLOAT,
  goal                  FLOAT,
  protein_goal_override FLOAT,
  fiber_goal            FLOAT       NOT NULL DEFAULT 25,
  updated_at            TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- ── food log entries ─────────────────────────────────────────────────────────
CREATE TABLE IF NOT EXISTS food_entries (
  id                TEXT        PRIMARY KEY,
  device_id         UUID,
  date              DATE        NOT NULL,
  name              TEXT        NOT NULL,
  amount_eaten      FLOAT       NOT NULL,
  protein_per100g   FLOAT       NOT NULL,
  kcal_per100g      FLOAT,
  fiber_per100g     FLOAT,
  container_start   FLOAT,
  container_end     FLOAT,
  start_auto_filled BOOLEAN,
  group_id          TEXT,
  percentage        FLOAT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS food_entries_date ON food_entries (date);

-- ── food groups (batch/recipe objects) ───────────────────────────────────────
CREATE TABLE IF NOT EXISTS food_groups (
  id              TEXT   PRIMARY KEY,
  device_id       UUID,
  name            TEXT   NOT NULL,
  protein_per100g FLOAT  NOT NULL,
  kcal_per100g    FLOAT,
  fiber_per100g   FLOAT,
  total_weight    FLOAT  NOT NULL,
  created_at_ms   BIGINT NOT NULL
);

-- ── Row Level Security ───────────────────────────────────────────────────────
-- This is your private Supabase project, so "allow all" is fine.
-- Tighten policies later if you add multi-user auth.

ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow all" ON user_settings FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE food_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow all" ON food_entries FOR ALL USING (true) WITH CHECK (true);

ALTER TABLE food_groups ENABLE ROW LEVEL SECURITY;
CREATE POLICY "allow all" ON food_groups FOR ALL USING (true) WITH CHECK (true);
