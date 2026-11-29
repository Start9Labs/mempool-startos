import { configJson } from '../fileModels/mempool-config.json'
import { storeJson } from '../fileModels/store.json'
import { i18n } from '../i18n'
import { sdk } from '../sdk'
import {
  clnMountpoint,
  isLowRam,
  lndCertPath,
  lndMacaroonPath,
  selectedNode,
} from '../utils'
const { InputSpec, Value, Variants } = sdk

const lowRam = isLowRam()

const clnWarning = i18n(
  "Choosing Core Lightning gives Mempool full control of your Core Lightning node, including its funds, because Mempool connects to it over the node's unrestricted RPC. Choosing LND gives Mempool read-only access.",
)
const indexingRamWarning = i18n(
  'Indexing is memory-intensive and is recommended only on devices with 16 GB of RAM or more. The historical backfill runs alongside Bitcoin, your Electrum indexer, and any Lightning node, and on a smaller device it can push the system into out-of-memory crashes. The other settings on this form carry no such risk.',
)
const lightningRamWarning = i18n(
  'Lightning network data is memory-intensive and is recommended only on devices with 16 GB of RAM or more. Running it alongside Bitcoin and an Electrum indexer on a smaller device can trigger out-of-memory crashes that take down Mempool or one of its dependencies.',
)

const inputSpec = InputSpec.of({
  node: Value.union({
    name: i18n('Bitcoin Node'),
    description: i18n(
      '- Bitcoin on this server: the Bitcoin service installed on this server, reached through its RPC cookie.\n- External node: a Bitcoin Core node on another machine, reached over RPC with a username and password.\nEither node must be archival (prune=0) with transaction indexing (txindex=1).',
    ),
    warning: i18n(
      'Mempool keeps its network setting, database and cache when changing nodes. A different network or chain needs a fresh installation configured for that network. Clear Backend Cache does not erase the database.',
    ),
    default: 'bitcoind',
    variants: Variants.of({
      bitcoind: {
        name: i18n('Bitcoin on this server (recommended)'),
        spec: InputSpec.of({}),
      },
      external: {
        name: i18n('External node'),
        spec: InputSpec.of({
          host: Value.text({
            name: i18n('Host'),
            description: i18n(
              'The address of the node as this server reaches it: an IP address or hostname, without a scheme or port. Mempool talks to it over plain HTTP, so the RPC password and every response cross the network unencrypted: use a node on the same local network, never a public address.',
            ),
            default: null,
            required: true,
            placeholder: '192.168.1.10',
          }),
          port: Value.number({
            name: i18n('RPC Port'),
            description: i18n(
              "The port of the node's JSON-RPC interface (8332 on mainnet by default).",
            ),
            default: 8332,
            required: true,
            min: 1,
            max: 65535,
            integer: true,
          }),
          username: Value.text({
            name: i18n('RPC Username'),
            description: i18n(
              "A user from an rpcauth or rpcuser line in the node's bitcoin.conf. The node must also admit this server: rpcbind and rpcallowip in that file.",
            ),
            default: null,
            required: true,
          }),
          password: Value.text({
            name: i18n('RPC Password'),
            description: i18n('The password that goes with the username.'),
            default: null,
            required: true,
            masked: true,
          }),
        }),
      },
    }),
  }),
  lightning: Value.select({
    name: i18n('Lightning Node'),
    description: i18n(
      '- LND: the Lightning tab shows network data from LND on this server.\n- Core Lightning: the Lightning tab shows network data from Core Lightning on this server.\n- None: the Lightning tab is hidden.',
    ),
    warning: [
      clnWarning,
      i18n(
        'Lightning network data adds a burst of heavy database writes at every start and every 12 hours, which warms your drive for several minutes.',
      ),
      lowRam && lightningRamWarning,
    ]
      .filter(Boolean)
      .join(' '),
    default: 'none',
    values: {
      lnd: i18n('LND'),
      cln: i18n('Core Lightning'),
      none: i18n('None'),
    },
  }),
  torProxy: Value.toggle({
    name: i18n('Use Tor for External Requests'),
    description: i18n(
      'Sends every request Mempool makes to the internet — fiat exchange rates, the mining pool definitions, and the external data server — through the Tor service running on this server. Bitcoin, your Electrum indexer, and the database are reached directly and are unaffected.',
    ),
    warning: i18n('This requires the Tor service to be installed and running.'),
    default: false,
  }),
  CPFP_INDEXING: Value.toggle({
    name: i18n('CPFP Indexing'),
    description: i18n(
      'Historically indexes CPFP (Child-Pays-For-Parent) relationships, enabling the full CPFP view on older blocks.',
    ),
    warning: lowRam ? indexingRamWarning : null,
    default: false,
  }),
  blockSummaries: Value.union({
    name: i18n('Block Summaries Indexing'),
    description: i18n(
      'Indexes a compact per-transaction summary of every block. Powers the expected-vs-actual fee visualization and per-block fee histograms. Required for Block Audit.',
    ),
    warning: [
      i18n(
        'Indexing block summaries fetches every transaction of every block from Bitcoin one at a time. On a Server Pure the first backfill of two weeks of blocks kept the drive working hard for about 11 hours, with its controller at 80–92 °C, and every new block adds about a minute of work. Turn it on only on a server whose drive is well cooled.',
      ),
      lowRam && indexingRamWarning,
    ]
      .filter(Boolean)
      .join(' '),
    default: 'disabled',
    variants: Variants.of({
      disabled: { name: i18n('Disabled'), spec: InputSpec.of({}) },
      enabled: {
        name: i18n('Enabled'),
        spec: InputSpec.of({
          GOGGLES_INDEXING: Value.toggle({
            name: i18n('Goggles Indexing'),
            description: i18n(
              'Indexes per-transaction metadata (RBF, script types, annex, sighash). Powers the colored goggles overlay filters on mempool and block views, including annex and sighash highlighting.',
            ),
            default: false,
          }),
          AUDIT: Value.toggle({
            name: i18n('Block Audit'),
            description: i18n(
              'On every new block, compares what miners included vs. what the mempool predicted and flags missing, added, prioritized, and accelerated transactions. Requires Block Summaries Indexing.',
            ),
            default: false,
          }),
        }),
      },
    }),
  }),
  STATISTICS_ENABLED: Value.toggle({
    name: i18n('Enable Statistics'),
    description: i18n(
      "Records mempool statistics, such as transactions and vbytes per second, in the database for Mempool's charts. Turning it off stops those periodic database writes, and the statistics charts have no data.",
    ),
    default: true,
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

export const configure = sdk.Action.withInput(
  'configure',

  {
    name: i18n('Configure'),
    description: i18n(
      'Choose the Bitcoin node Mempool reads from and the Lightning node for its Lightning tab, whether its internet requests go over Tor, optional CPFP indexing, mempool statistics, and the log level. Changes apply on the next service restart.',
    ),
    warning: null,
    allowedStatuses: 'any',
    group: null,
    visibility: 'enabled',
  },

  inputSpec,

  // The node and Tor choices are StartOS state; an external node's address and
  // credentials, and everything else, are read back from where the backend reads them.
  async ({ effects }) => {
    const config = await configJson.read().const(effects)
    if (!config) throw new Error('Config file not found')
    const { MEMPOOL, STATISTICS, LIGHTNING, CORE_RPC } = config
    return {
      node:
        (await selectedNode(effects)) === 'external'
          ? {
              selection: 'external' as const,
              value: {
                host: CORE_RPC.HOST ?? '',
                port: CORE_RPC.PORT,
                username: CORE_RPC.USERNAME,
                password: CORE_RPC.PASSWORD,
              },
            }
          : { selection: 'bitcoind' as const },
      lightning: LIGHTNING.ENABLED ? LIGHTNING.BACKEND : ('none' as const),
      torProxy:
        (await storeJson.read((s) => s?.torProxy).const(effects)) ?? false,
      CPFP_INDEXING: MEMPOOL.CPFP_INDEXING,
      blockSummaries: MEMPOOL.BLOCKS_SUMMARIES_INDEXING
        ? {
            selection: 'enabled' as const,
            value: {
              GOGGLES_INDEXING: MEMPOOL.GOGGLES_INDEXING,
              AUDIT: MEMPOOL.AUDIT,
            },
          }
        : { selection: 'disabled' as const },
      STATISTICS_ENABLED: STATISTICS.ENABLED,
      STDOUT_LOG_MIN_PRIORITY: MEMPOOL.STDOUT_LOG_MIN_PRIORITY,
    }
  },

  // An external node's address and credentials go straight into CORE_RPC, which init/watchHosts then leaves alone.
  async ({ effects, input }) => {
    const external = input.node.selection === 'external' && input.node.value
    const leavingExternal =
      !external && (await selectedNode(effects)) === 'external'
    await configJson.merge(effects, {
      CORE_RPC: external
        ? {
            HOST: external.host,
            PORT: external.port,
            USERNAME: external.username,
            PASSWORD: external.password,
            COOKIE: false,
          }
        : {
            // The external host must go before cookie auth returns, or the cookie is sent there until init writes the local address.
            ...(leavingExternal && { HOST: undefined }),
            USERNAME: '',
            PASSWORD: '',
            COOKIE: true,
          },
      LIGHTNING:
        input.lightning === 'none'
          ? { ENABLED: false }
          : { ENABLED: true, BACKEND: input.lightning },
      ...(input.lightning === 'lnd' && {
        LND: { TLS_CERT_PATH: lndCertPath, MACAROON_PATH: lndMacaroonPath },
      }),
      ...(input.lightning === 'cln' && {
        CLIGHTNING: { SOCKET: `${clnMountpoint}/lightning-rpc` },
      }),
      MEMPOOL: {
        CPFP_INDEXING: input.CPFP_INDEXING,
        ...(input.blockSummaries.selection === 'enabled'
          ? { BLOCKS_SUMMARIES_INDEXING: true, ...input.blockSummaries.value }
          : {
              BLOCKS_SUMMARIES_INDEXING: false,
              GOGGLES_INDEXING: false,
              AUDIT: false,
            }),
        STDOUT_LOG_MIN_PRIORITY: input.STDOUT_LOG_MIN_PRIORITY,
      },
      STATISTICS: { ENABLED: input.STATISTICS_ENABLED },
    })
    // After CORE_RPC, so the address init writes for a newly chosen local node isn't overwritten.
    await storeJson.merge(effects, {
      node: external ? 'external' : 'bitcoind',
      torProxy: input.torProxy,
    })
  },
)
