import { HttpApiError, HttpApiMiddleware, HttpApiSecurity } from 'effect/unstable/httpapi'

/**
 * An authorization tag for enforcing authorization middlewares.
 * @category tags
 */
export class Authorization extends HttpApiMiddleware.Service<Authorization>()('Authorization', {
  error: HttpApiError.Unauthorized,
  security: {
    bearer: HttpApiSecurity.bearer,
  },
}) {}
