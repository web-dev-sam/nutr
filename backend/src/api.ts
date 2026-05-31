// API shape. Composes all HttpApiGroups into AppHttpApi. No handlers or layers here.

import { HttpApi } from 'effect/unstable/httpapi'
import { HealthApiGroup } from './api/health'
import { SyncApiGroup } from './api/sync'

export const AppHttpApi = HttpApi.make('nutr').add(HealthApiGroup).add(SyncApiGroup)
