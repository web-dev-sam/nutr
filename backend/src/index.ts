// Entry point. Assembles the HTTP server from all handler layers and boots on import.meta.main.

import { config } from 'dotenv'
config({ path: '../.env' })

import { HttpApiBuilder } from 'effect/unstable/httpapi'
import { HttpRouter, HttpServer } from 'effect/unstable/http'
import { BunHttpServer, BunRuntime } from '@effect/platform-bun'
import { Layer } from 'effect'
import { AppHttpApi } from './api'
import { DbLive } from './database'
import { HealthHandlerLive } from './handlers/health'
import { SyncHandlerLive } from './handlers/sync'

const ApiLive = HttpApiBuilder.layer(AppHttpApi).pipe(
  Layer.provide(HealthHandlerLive),
  Layer.provide(SyncHandlerLive)
)

const ServerLive = HttpRouter.serve(ApiLive).pipe(
  HttpServer.withLogAddress,
  Layer.provide(DbLive),
  Layer.provide(BunHttpServer.layer({ port: 3000 }))
)

if (import.meta.main) {
  BunRuntime.runMain(Layer.launch(ServerLive))
}
