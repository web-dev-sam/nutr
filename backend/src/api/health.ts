// Health API schema. Defines response types and the HttpApiGroup shape — no implementation.

import { HttpApiEndpoint, HttpApiGroup } from 'effect/unstable/httpapi'
import { Schema } from 'effect'

export const HealthResponse = Schema.Struct({
  status: Schema.Literal('ok'),
})
export type HealthResponse = typeof HealthResponse.Type

export const HealthApiGroup = HttpApiGroup.make('health').add(
  HttpApiEndpoint.get('get', '/api/health', { success: HealthResponse })
)
