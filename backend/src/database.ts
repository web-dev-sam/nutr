// Database layer. Provides a Drizzle ORM instance as an Effect service for injection into handlers.

import { Config, Context, Effect, Layer, Redacted } from 'effect'
import { drizzle, type NodePgDatabase } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './db/schema'

export class Db extends Context.Service<Db, NodePgDatabase<typeof schema>>()('Db') {}

export const DbLive = Layer.effect(
  Db,
  Effect.gen(function* () {
    const url = yield* Config.redacted('DATABASE_URL')
    const pool = new Pool({ connectionString: Redacted.value(url) })
    return drizzle(pool, { schema })
  })
)
