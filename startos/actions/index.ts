import { sdk } from '../sdk'
import { configure } from './configure'
import { selectIndexer } from './selectIndexer'
import { clearBackendCache } from './clearBackendCache'

export const actions = sdk.Actions.of()
  .addAction(configure)
  .addAction(selectIndexer)
  .addAction(clearBackendCache)
