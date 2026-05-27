import { HttpApiError, HttpApiMiddleware, HttpApiSecurity } from "@effect/platform"

/**
 * An authorization tag for enforcing authorization middlewares.
 * @category tags
 */
export class Authorization extends HttpApiMiddleware.Tag<Authorization>()(
  "Authorization",
  {
    failure: HttpApiError.Unauthorized,
    security: {
      bearer: HttpApiSecurity.bearer,
    },
  }
) { }
