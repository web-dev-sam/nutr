import { eq } from 'drizzle-orm'
import { Effect, Layer, Match } from 'effect'
import { HttpApiBuilder } from 'effect/unstable/httpapi'

import { AppHttpApi } from '../api'
import type { SyncEvent } from '../api/sync'
import { Db } from '../database'
import { foodLogs, foods, userSettings } from '../db/schema'
import { AuthorizationLive } from '../middleware/authorization'

const processEvent = (event: SyncEvent): Effect.Effect<void, Error, Db> =>
  Effect.gen(function* () {
    const db = yield* Db
    yield* Match.value(event).pipe(
      Match.when({ type: 'food_add' as const }, ({ data }) =>
        Effect.tryPromise(() => db.insert(foods).values(data))
      ),
      Match.when({ type: 'food_update' as const }, ({ data: { id, ...fields } }) =>
        Effect.tryPromise(() => db.update(foods).set(fields).where(eq(foods.id, id)))
      ),
      Match.when({ type: 'food_delete' as const }, ({ data }) =>
        Effect.tryPromise(() => db.delete(foods).where(eq(foods.id, data.id)))
      ),
      Match.when({ type: 'food_log_add' as const }, ({ data }) =>
        Effect.tryPromise(() => db.insert(foodLogs).values(data))
      ),
      Match.when({ type: 'food_log_update' as const }, ({ data: { id, ...fields } }) =>
        Effect.tryPromise(() => db.update(foodLogs).set(fields).where(eq(foodLogs.id, id)))
      ),
      Match.when({ type: 'food_log_delete' as const }, ({ data }) =>
        Effect.tryPromise(() => db.delete(foodLogs).where(eq(foodLogs.id, data.id)))
      ),
      Match.when({ type: 'user_settings_update' as const }, ({ data }) =>
        Effect.tryPromise(() =>
          db
            .insert(userSettings)
            .values({ id: 'default', ...data })
            .onConflictDoUpdate({
              target: userSettings.id,
              set: { ...data, updated_at: new Date() },
            })
        )
      ),
      Match.exhaustive
    ) as Effect.Effect<unknown, Error, never>
  })

export const SyncHandlerLive = HttpApiBuilder.group(AppHttpApi, 'sync', (handlers) =>
  handlers.handle('sync', ({ payload }) =>
    Effect.gen(function* () {
      const results = yield* Effect.forEach(payload.events, (event, index) =>
        processEvent(event).pipe(
          Effect.as({ index, ok: true, error: undefined as string | undefined }),
          Effect.catch((e) => Effect.succeed({ index, ok: false, error: String(e) }))
        )
      )
      return {
        ok: results.every((r) => r.ok),
        processed: results.length,
        results,
      }
    })
  )
).pipe(Layer.provide(AuthorizationLive))
