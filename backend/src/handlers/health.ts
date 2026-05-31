// Health route handlers. Implements the endpoints declared in api/health.ts.

import { HttpApiBuilder } from 'effect/unstable/httpapi'
import { Effect } from 'effect'
import { AppHttpApi } from '../api'

export const HealthHandlerLive = HttpApiBuilder.group(AppHttpApi, 'health', (handlers) => {
  return handlers.handle('get', () => Effect.succeed({ status: 'ok' as const }))
})
