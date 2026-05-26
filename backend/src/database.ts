// Database layers. Provides PgClient and Drizzle ORM as Effect layers for injection into handlers.

import { Layer, Config } from "effect";
import { PgClient } from "@effect/sql-pg"
import { layer as PgDrizzleLayer, PgDrizzle } from '@effect/sql-drizzle/Pg'

export const PgLive = PgClient.layerConfig({
  url: Config.redacted("DATABASE_URL"),
});
export const DbLive = PgDrizzleLayer.pipe(Layer.provide(PgLive))

export { PgDrizzle as Db }
