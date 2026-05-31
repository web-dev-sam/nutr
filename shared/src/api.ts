// Shared API contracts. Import these in handlers (backend) and API clients (frontend).
import { Schema } from 'effect'

export const HealthResponse = Schema.Struct({
  status: Schema.Literal('ok'),
})
export type HealthResponse = typeof HealthResponse.Type
