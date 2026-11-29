import { FileHelper, z } from '@start9labs/start-sdk'
import { rpcCookieName } from 'bitcoin-core-startos/startos/utils'
import { sdk } from '../sdk'
import {
  btcMountpoint,
  clnMountpoint,
  EXTERNAL_RETRY,
  lndCertPath,
  lndMacaroonPath,
  poolsJsonUrl,
  poolsTreeUrl,
} from '../utils'

const mempoolSection = z.looseObject({
  // enforced
  BACKEND: z.enum(['none', 'electrum']).catch('none'),
  // configurable
  OFFICIAL: z.boolean().catch(false),
  NETWORK: z.enum(['mainnet', 'testnet']).catch('mainnet'),
  ENABLED: z.boolean().catch(true),
  HTTP_PORT: z.number().catch(8999),
  SPAWN_CLUSTER_PROCS: z.number().catch(0),
  API_URL_PREFIX: z.string().catch('/api/v1/'),
  // enforced: every poll re-reads the whole mempool and rebuilds the projection, so a home server polls slowly
  POLL_RATE_MS: z.literal(30000).catch(30000),
  CACHE_DIR: z.string().catch('./cache'),
  CACHE_ENABLED: z.boolean().catch(true),
  CLEAR_PROTECTION_MINUTES: z.number().catch(20),
  RECOMMENDED_FEE_PERCENTILE: z.number().catch(50),
  BLOCK_WEIGHT_UNITS: z.number().catch(4000000),
  INITIAL_BLOCKS_AMOUNT: z.number().catch(8),
  MEMPOOL_BLOCKS_AMOUNT: z.literal(4).catch(4),
  // enforced: also the most a start re-indexes after downtime, so it stays small
  INDEXING_BLOCKS_AMOUNT: z.literal(2016).catch(2016),
  // enforced: the summaries backfill fetches every transaction of every block one RPC at a time, hours of sustained drive reads; Goggles and Audit build on it
  BLOCKS_SUMMARIES_INDEXING: z.literal(false).catch(false),
  GOGGLES_INDEXING: z.literal(false).catch(false),
  USE_SECOND_NODE_FOR_MINFEE: z.boolean().catch(false),
  EXTERNAL_ASSETS: z.array(z.string()).catch([]),
  EXTERNAL_MAX_RETRY: z.number().catch(EXTERNAL_RETRY.EXTERNAL_MAX_RETRY),
  EXTERNAL_RETRY_INTERVAL: z
    .number()
    .catch(EXTERNAL_RETRY.EXTERNAL_RETRY_INTERVAL),
  USER_AGENT: z.string().catch('mempool'),
  // Upstream log priorities (backend/src/logger.ts); the wrapper supports the
  // debug/info/warn/err subset the Indexing action exposes and
  // pins 'info' by default (upstream's in-source default is 'debug'). 'debug' is
  // the only level at which the CPFP backfill logs
  // per-block progress (issue #63).
  STDOUT_LOG_MIN_PRIORITY: z
    .enum(['debug', 'info', 'warn', 'err'])
    .catch('info'),
  AUTOMATIC_POOLS_UPDATE: z.boolean().catch(false),
  // enforced: the bundled snapshot is the only source, so a value left over from
  // an older install is repaired by the next `merge` rather than migrated
  POOLS_JSON_URL: z.literal(poolsJsonUrl).catch(poolsJsonUrl),
  POOLS_JSON_TREE_URL: z.literal(poolsTreeUrl).catch(poolsTreeUrl),
  POOLS_UPDATE_DELAY: z.number().catch(604800),
  AUDIT: z.literal(false).catch(false),
  RUST_GBT: z.boolean().catch(true),
  LIMIT_GBT: z.boolean().catch(false),
  CPFP_INDEXING: z.boolean().catch(false),
  // enforced: each save serializes the whole mempool, so it runs every ~6 h rather than upstream's hourly
  DISK_CACHE_BLOCK_INTERVAL: z.literal(36).catch(36),
  MAX_PUSH_TX_SIZE_WEIGHT: z.number().catch(4000000),
  ALLOW_UNREACHABLE: z.boolean().catch(true),
  PRICE_UPDATES_PER_HOUR: z.number().catch(1),
  MAX_TRACKED_ADDRESSES: z.number().catch(100),
  UNIX_SOCKET_PATH: z.string().catch(''),
})

const coreRpcSection = z.looseObject({
  // Resolved to bitcoind's LXC-bridge address at runtime (see init/watchHosts);
  // absent until bitcoind resolves — no fake placeholder is written.
  HOST: z.string().optional().catch(undefined),
  PORT: z.number().catch(8332),
  COOKIE_PATH: z
    .literal(`${btcMountpoint}/${rpcCookieName}`)
    .catch(`${btcMountpoint}/${rpcCookieName}`),
  // configurable
  USERNAME: z.string().catch(''),
  PASSWORD: z.string().catch(''),
  TIMEOUT: z.number().catch(60000),
  COOKIE: z.boolean().catch(true),
  DEBUG_LOG_PATH: z.string().catch(''),
})

const electrumSection = z.looseObject({
  // The selected indexer's LXC-bridge address, resolved at runtime (see
  // init/watchHosts); absent until the indexer resolves — no fake placeholder
  // is written. Which indexer is selected is StartOS state kept in store.json,
  // not here (HOST is the same bridge IP whichever indexer is chosen).
  HOST: z.string().optional().catch(undefined),
  PORT: z.number().optional().catch(50001),
  TLS_ENABLED: z.boolean().optional().catch(false),
})

const databaseSection = z.looseObject({
  // enforced
  ENABLED: z.literal(true).catch(true),
  HOST: z.literal('127.0.0.1').catch('127.0.0.1'),
  PORT: z.literal(3306).catch(3306),
  SOCKET: z.literal('').catch(''),
  DATABASE: z.literal('mempool').catch('mempool'),
  USERNAME: z.literal('mempool').catch('mempool'),
  // configurable
  PASSWORD: z.string().catch(''),
  TIMEOUT: z.number().catch(180000),
  PID_DIR: z.string().catch(''),
})

const syslogSection = z.looseObject({
  // enforced
  ENABLED: z.literal(false).catch(false),
})

const statisticsSection = z.looseObject({
  // configurable
  ENABLED: z.boolean().catch(true),
  TX_PER_SECOND_SAMPLE_PERIOD: z.number().catch(150),
})

const maxmindSection = z.looseObject({
  // enforced
  ENABLED: z.literal(false).catch(false),
})

const lightningSection = z.looseObject({
  // configurable
  ENABLED: z.boolean().catch(false),
  BACKEND: z.enum(['lnd', 'cln']).catch('lnd'),
  STATS_REFRESH_INTERVAL: z.number().catch(3600),
  GRAPH_REFRESH_INTERVAL: z.number().catch(3600),
  LOGGER_UPDATE_INTERVAL: z.number().catch(30),
  FORENSICS_INTERVAL: z.number().catch(43200),
  FORENSICS_RATE_LIMIT: z.number().catch(20),
})

const lndSection = z.looseObject({
  // enforced
  TLS_CERT_PATH: z.literal(lndCertPath).catch(lndCertPath),
  MACAROON_PATH: z.literal(lndMacaroonPath).catch(lndMacaroonPath),
  // Resolved to LND's LXC-bridge REST address at runtime (see init/watchHosts);
  // absent until LND resolves — no fake placeholder is written.
  REST_API_URL: z.string().optional().catch(undefined),
  // configurable
  TIMEOUT: z.number().catch(10000),
})

const clightningSection = z.looseObject({
  // enforced
  SOCKET: z
    .literal(`${clnMountpoint}/lightning-rpc`)
    .catch(`${clnMountpoint}/lightning-rpc`),
})

const socks5ProxySection = z.looseObject({
  // Resolved to tor's LXC-bridge SOCKS address at runtime (see
  // init/watchTorProxy); absent while the proxy is off or tor is uninstalled —
  // no fake placeholder is written, since anonymizing traffic must never be
  // dialed at an address that isn't tor. Whether the user wants the proxy is
  // StartOS state kept in store.json, not here.
  HOST: z.string().optional().catch(undefined),
  PORT: z.number().optional().catch(undefined),
  ENABLED: z.boolean().catch(false),
  USE_ONION: z.boolean().catch(true),
  USERNAME: z.string().catch(''),
  PASSWORD: z.string().catch(''),
})

const externalDataServerSection = z.looseObject({
  // configurable
  MEMPOOL_API: z.string().catch('https://mempool.space/api/v1'),
  MEMPOOL_ONION: z
    .string()
    .catch(
      'http://mempoolhqx4isw62xs7abwphsq7ldayuidyx2v2oethdhhj6mlo2r6ad.onion/api/v1',
    ),
  LIQUID_API: z.string().catch('https://liquid.network/api/v1'),
  LIQUID_ONION: z
    .string()
    .catch(
      'http://liquidmom47f6s3m53ebfxn47p76a6tlnxib3wp6deux7wuzotdr6cyd.onion/api/v1',
    ),
})

const redisSection = z.looseObject({
  // enforced
  ENABLED: z.literal(false).catch(false),
})

const replicationSection = z.looseObject({
  // enforced
  ENABLED: z.literal(false).catch(false),
})

const mempoolServicesSection = z.looseObject({
  // enforced
  API: z
    .literal('https://mempool.space/api/v1/services')
    .catch('https://mempool.space/api/v1/services'),
  // configurable
  ACCELERATIONS: z.boolean().catch(false),
})

const stratumSection = z.looseObject({
  // enforced
  ENABLED: z.literal(false).catch(false),
})

const fiatPriceSection = z.looseObject({
  // configurable
  ENABLED: z.boolean().catch(true),
  PAID: z.boolean().catch(false),
  API_KEY: z.string().catch(''),
})

const shape = z.looseObject({
  MEMPOOL: mempoolSection.catch(() => mempoolSection.parse({})),
  CORE_RPC: coreRpcSection.catch(() => coreRpcSection.parse({})),
  ELECTRUM: electrumSection.catch(() => electrumSection.parse({})),
  DATABASE: databaseSection.catch(() => databaseSection.parse({})),
  SYSLOG: syslogSection.catch(() => syslogSection.parse({})),
  STATISTICS: statisticsSection.catch(() => statisticsSection.parse({})),
  MAXMIND: maxmindSection.catch(() => maxmindSection.parse({})),
  LIGHTNING: lightningSection.catch(() => lightningSection.parse({})),
  LND: lndSection.catch(() => lndSection.parse({})),
  CLIGHTNING: clightningSection.catch(() => clightningSection.parse({})),
  SOCKS5PROXY: socks5ProxySection.catch(() => socks5ProxySection.parse({})),
  EXTERNAL_DATA_SERVER: externalDataServerSection.catch(() =>
    externalDataServerSection.parse({}),
  ),
  REDIS: redisSection.catch(() => redisSection.parse({})),
  REPLICATION: replicationSection.catch(() => replicationSection.parse({})),
  MEMPOOL_SERVICES: mempoolServicesSection.catch(() =>
    mempoolServicesSection.parse({}),
  ),
  STRATUM: stratumSection.catch(() => stratumSection.parse({})),
  FIAT_PRICE: fiatPriceSection.catch(() => fiatPriceSection.parse({})),
})

export const configJson = FileHelper.json(
  {
    base: sdk.volumes.config,
    subpath: '/mempool-config.json',
  },
  shape,
)

export type ConfigJson = z.infer<typeof shape>
