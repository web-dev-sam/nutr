import { boolean, date, integer, pgTable, real, serial, text, timestamp } from 'drizzle-orm/pg-core'

export const foods = pgTable('foods', {
  id: serial('id').primaryKey(),
  name: text('name').notNull().unique(),
  protein_per100g: real('protein_per100g').notNull(),
  kcal_per100g: real('kcal_per100g').notNull(),
  fiber_per100g: real('fiber_per100g'),
  fat_per100g: real('fat_per100g'),
  carb_per100g: real('carb_per100g'),
})

export const foodLogs = pgTable('food_logs', {
  id: serial('id').primaryKey(),
  date: date('date').notNull(),
  food_id: integer('food_id').references(() => foods.id),
  name: text('name').notNull(),
  protein_per100g: real('protein_per100g').notNull(),
  kcal_per100g: real('kcal_per100g').notNull(),
  fiber_per100g: real('fiber_per100g'),
  fat_per100g: real('fat_per100g'),
  carb_per100g: real('carb_per100g'),
  amount_eaten: real('amount_eaten').notNull(),
  container_start: real('container_start'),
  container_end: real('container_end'),
  start_auto_filled: boolean('start_auto_filled'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
})

export const userSettings = pgTable('user_settings', {
  id: text('id').primaryKey().default('default'),
  weight: real('weight'),
  height: real('height'),
  age: integer('age'),
  gender: real('gender'),
  activity: real('activity'),
  goal: real('goal'),
  protein_goal: real('protein_goal'),
  fiber_goal: real('fiber_goal').notNull().default(25),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
})
