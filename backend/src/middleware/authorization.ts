import { Config, Effect, Layer, Redacted } from 'effect'
import { HttpApiError } from 'effect/unstable/httpapi'

import { Authorization } from '../api/security'

export const AuthorizationLive = Layer.effect(
  Authorization,
  Effect.gen(function* () {
    const secret = yield* Config.redacted('API_SECRET')
    return {
      bearer: (
        httpEffect: Effect.Effect<any, any, any>,
        { credential }: { credential: Redacted.Redacted }
      ) =>
        Redacted.value(credential) === Redacted.value(secret)
          ? httpEffect
          : Effect.fail(new HttpApiError.Unauthorized()),
    }
  })
)
