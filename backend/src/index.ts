// Entry point. Assembles ApiLive from all handler layers, wires the HTTP server, and boots on import.meta.main.

import { config } from "dotenv"
config({ path: "../.env" })

import { HttpApiBuilder, HttpRouter, HttpServer, HttpServerResponse } from "@effect/platform"
import { BunHttpServer, BunRuntime } from "@effect/platform-bun"
import { Effect, Layer } from "effect"
import { AppHttpApi } from "./api"
import { DbLive } from "./database"
import { HealthHandlerLive } from "./handlers/health"
import { SyncHandlerLive } from "./handlers/sync"

const ApiLive = HttpApiBuilder.api(AppHttpApi).pipe(
  Layer.provide(HealthHandlerLive),
  Layer.provide(SyncHandlerLive),
  Layer.provide(DbLive),
)

const ServerLive = HttpApiBuilder.serve((httpApp) =>
  HttpRouter.empty.pipe(
    HttpRouter.mountApp("/api", httpApp),
    Effect.catchTag("RouteNotFound", () =>
      HttpServerResponse.text("Not Found", { status: 404 })
    )
  )
).pipe(
  HttpServer.withLogAddress,
  Layer.provide(ApiLive),
  Layer.provide(BunHttpServer.layer({ port: 3000 }))
)

if (import.meta.main) {
  BunRuntime.runMain(Layer.launch(ServerLive))
}
