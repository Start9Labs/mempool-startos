import { configJson } from '../fileModels/mempool-config.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import { isLowRam } from '../utils'
const { InputSpec, Value } = sdk

const lowRamWarning = isLowRam()
  ? i18n(
      'Indexing is memory-intensive and is recommended only on devices with 16 GB of RAM or more. The historical backfill runs alongside Bitcoin, your Electrum indexer, and any Lightning node, and on a smaller device it can push the system into out-of-memory crashes. The other settings on this form carry no such risk.',
    )
  : null

const inputSpec = InputSpec.of({
  STATISTICS_ENABLED: Value.toggle({
    name: i18n('Enable Statistics'),
    description: i18n(
      "Records mempool statistics, such as transactions and vbytes per second, in the database for Mempool's charts. Turning it off stops those periodic database writes, and the statistics charts have no data.",
    ),
    default: true,
  }),
  CPFP_INDEXING: Value.toggle({
    name: i18n('CPFP Indexing'),
    description: i18n(
      'Historically indexes CPFP (Child-Pays-For-Parent) relationships, enabling the full CPFP view on older blocks.',
    ),
    default: false,
  }),
  STDOUT_LOG_MIN_PRIORITY: Value.select({
    name: i18n('Log Level'),
    description: i18n(
      '- Debug: everything, including the per-block progress of an indexing backfill. Very noisy; switch back to Info once you have what you need.\n- Info: normal operation. Backfill progress is hidden, so the log can look idle while a backfill runs.\n- Warning: only warnings and errors.\n- Error: only errors.',
    ),
    default: 'info',
    values: {
      debug: i18n('Debug (verbose — shows indexing backfill progress)'),
      info: i18n('Info (default)'),
      warn: i18n('Warning'),
      err: i18n('Error'),
    },
  }),
})

export const indexing = sdk.Action.withInput(
  'indexing',

  {
    name: i18n('Indexing'),
    description: i18n(
      'CPFP indexing, mempool statistics, and the log level. Changes apply on the next service restart. Turning on CPFP indexing starts a backfill of up to the last two weeks of blocks on the next start, which keeps your drive busy for several minutes; its progress is logged at Debug only. Indexing is memory-intensive and is recommended only on devices with 16 GB of RAM or more.',
    ),
    warning: lowRamWarning,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  },

  inputSpec,

  async ({ effects }) => {
    const config = await configJson.read().const(effects)
    if (!config) throw new Error('Config file not found')
    const { MEMPOOL, STATISTICS } = config
    return {
      STATISTICS_ENABLED: STATISTICS.ENABLED,
      CPFP_INDEXING: MEMPOOL.CPFP_INDEXING,
      STDOUT_LOG_MIN_PRIORITY: MEMPOOL.STDOUT_LOG_MIN_PRIORITY,
    }
  },

  async ({ effects, input }) => {
    return configJson.merge(effects, {
      MEMPOOL: {
        CPFP_INDEXING: input.CPFP_INDEXING,
        STDOUT_LOG_MIN_PRIORITY: input.STDOUT_LOG_MIN_PRIORITY,
      },
      STATISTICS: { ENABLED: input.STATISTICS_ENABLED },
    })
  },
)
