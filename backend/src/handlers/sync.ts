import { HttpApiBuilder } from "@effect/platform"
import { eq } from "drizzle-orm"
import { Effect, Layer, Match } from "effect"
import type { SqlError } from "@effect/sql/SqlError"
import { AppHttpApi } from "../api"
import { Db } from "../database"
import { foodLogs, foods, userSettings } from "../db/schema"
import type { SyncEvent } from "../api/sync"
import { AuthorizationLive } from "../middleware/authorization"

const processEvent = (event: SyncEvent): Effect.Effect<void, SqlError, Db> =>
  Effect.gen(function* () {
    const db = yield* Db
    yield* (Match.value(event).pipe(
      Match.when({ type: "food_add" }, ({ data }) =>
        db.insert(foods).values(data),
      ),
      Match.when({ type: "food_update" }, ({ data: { id, ...fields } }) =>
        db.update(foods).set(fields).where(eq(foods.id, id)),
      ),
      Match.when({ type: "food_delete" }, ({ data }) =>
        db.delete(foods).where(eq(foods.id, data.id)),
      ),
      Match.when({ type: "food_log_add" }, ({ data }) =>
        db.insert(foodLogs).values(data),
      ),
      Match.when({ type: "food_log_update" }, ({ data: { id, ...fields } }) =>
        db.update(foodLogs).set(fields).where(eq(foodLogs.id, id)),
      ),
      Match.when({ type: "food_log_delete" }, ({ data }) =>
        db.delete(foodLogs).where(eq(foodLogs.id, data.id)),
      ),
      Match.when({ type: "user_settings_update" }, ({ data }) =>
        db
          .insert(userSettings)
          .values({ id: "default", ...data })
          .onConflictDoUpdate({
            target: userSettings.id,
            set: { ...data, updated_at: new Date() },
          }),
      ),
      Match.exhaustive,
    ) as Effect.Effect<unknown, SqlError, never>)
  })

export const SyncHandlerLive = HttpApiBuilder.group(
  AppHttpApi,
  "sync",
  (handlers) =>
    handlers.handle("sync", ({ payload }) =>
      Effect.gen(function* () {
        const results = yield* Effect.forEach(payload.events, (event, index) =>
          processEvent(event).pipe(
            Effect.as({ index, ok: true, error: undefined as string | undefined }),
            Effect.catchAll((e) =>
              Effect.succeed({ index, ok: false, error: String(e) })
            ),
          ),
        )
        return {
          ok: results.every((r) => r.ok),
          processed: results.length,
          results,
        }
      }),
    ),
).pipe(Layer.provide(AuthorizationLive))
