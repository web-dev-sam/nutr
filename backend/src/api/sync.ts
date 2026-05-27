import { HttpApiEndpoint, HttpApiGroup } from "@effect/platform"
import { Schema } from "effect"
import { Authorization } from "./security"

// ── shared nutritional fields ────────────────────────────────────────
const NutritionSnapshot = {
  name: Schema.String,
  protein_per100g: Schema.Number,
  kcal_per100g: Schema.Number,
  fiber_per100g: Schema.optional(Schema.Number),
  fat_per100g: Schema.optional(Schema.Number),
  carb_per100g: Schema.optional(Schema.Number),
}

// ── foods events ─────────────────────────────────────────────────────
const FoodAdd = Schema.Struct({
  type: Schema.Literal("food_add"),
  data: Schema.Struct(NutritionSnapshot),
})

const FoodUpdate = Schema.Struct({
  type: Schema.Literal("food_update"),
  data: Schema.Struct({
    id: Schema.Number,
    name: Schema.optional(Schema.String),
    protein_per100g: Schema.optional(Schema.Number),
    kcal_per100g: Schema.optional(Schema.Number),
    fiber_per100g: Schema.optional(Schema.Number),
    fat_per100g: Schema.optional(Schema.Number),
    carb_per100g: Schema.optional(Schema.Number),
  }),
})

const FoodDelete = Schema.Struct({
  type: Schema.Literal("food_delete"),
  data: Schema.Struct({ id: Schema.Number }),
})

// ── food_log events ──────────────────────────────────────────────────
const FoodLogAdd = Schema.Struct({
  type: Schema.Literal("food_log_add"),
  data: Schema.Struct({
    date: Schema.String,
    food_id: Schema.optional(Schema.Number),
    ...NutritionSnapshot,
    amount_eaten: Schema.Number,
    container_start: Schema.optional(Schema.Number),
    container_end: Schema.optional(Schema.Number),
    start_auto_filled: Schema.optional(Schema.Boolean),
  }),
})

const FoodLogUpdate = Schema.Struct({
  type: Schema.Literal("food_log_update"),
  data: Schema.Struct({
    id: Schema.Number,
    date: Schema.optional(Schema.String),
    food_id: Schema.optional(Schema.Number),
    name: Schema.optional(Schema.String),
    protein_per100g: Schema.optional(Schema.Number),
    kcal_per100g: Schema.optional(Schema.Number),
    fiber_per100g: Schema.optional(Schema.Number),
    fat_per100g: Schema.optional(Schema.Number),
    carb_per100g: Schema.optional(Schema.Number),
    amount_eaten: Schema.optional(Schema.Number),
    container_start: Schema.optional(Schema.Number),
    container_end: Schema.optional(Schema.Number),
    start_auto_filled: Schema.optional(Schema.Boolean),
  }),
})

const FoodLogDelete = Schema.Struct({
  type: Schema.Literal("food_log_delete"),
  data: Schema.Struct({ id: Schema.Number }),
})

// ── user_settings event ──────────────────────────────────────────────
const UserSettingsUpdate = Schema.Struct({
  type: Schema.Literal("user_settings_update"),
  data: Schema.Struct({
    weight: Schema.optional(Schema.Number),
    height: Schema.optional(Schema.Number),
    age: Schema.optional(Schema.Number),
    gender: Schema.optional(Schema.Number),
    activity: Schema.optional(Schema.Number),
    goal: Schema.optional(Schema.Number),
    protein_goal: Schema.optional(Schema.Number),
    fiber_goal: Schema.optional(Schema.Number),
  }),
})

// ── union + request/response ─────────────────────────────────────────
export const SyncEvent = Schema.Union(
  FoodAdd,
  FoodUpdate,
  FoodDelete,
  FoodLogAdd,
  FoodLogUpdate,
  FoodLogDelete,
  UserSettingsUpdate,
)
export type SyncEvent = typeof SyncEvent.Type

export const SyncRequest = Schema.Struct({
  events: Schema.Array(SyncEvent),
})

export const EventResult = Schema.Struct({
  index: Schema.Number,
  ok: Schema.Boolean,
  error: Schema.optional(Schema.String),
})

export const SyncResponse = Schema.Struct({
  ok: Schema.Boolean,
  processed: Schema.Number,
  results: Schema.Array(EventResult),
})

export const SyncApiGroup = HttpApiGroup.make("sync")
  .add(
    HttpApiEndpoint.post("sync", "/sync")
      .setPayload(SyncRequest)
      .addSuccess(SyncResponse),
  )
  .middleware(Authorization)
