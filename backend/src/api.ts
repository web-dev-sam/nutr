// API shape. Composes all HttpApiGroups into AppHttpApi. No handlers or layers here.

import { HttpApi } from "@effect/platform"
import { HealthGroup } from "./api/health"

export const AppHttpApi = HttpApi.make("Nutr")
  .add(HealthGroup)
