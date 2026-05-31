import { HttpApiError } from '@effect/platform'
import { Config, Effect, Layer, Redacted } from 'effect'
import { Authorization } from '../api/security'

export const AuthorizationLive = Layer.effect(
  Authorization,
  Effect.gen(function* () {
    const secret = yield* Config.redacted('API_SECRET')
    return Authorization.of({
      bearer: (token) =>
        Redacted.value(token) === Redacted.value(secret)
          ? Effect.void
          : Effect.fail(new HttpApiError.Unauthorized()),
    })
  }),
)
