import { T, utils } from '@start9labs/start-sdk'
import { totalmem } from 'os'
import { rpcHostId, rpcPort } from 'bitcoin-core-startos/startos/utils'
import { controlHostId, restPort } from 'lnd-startos/startos/interfaces'
import { socksHostId, socksPort } from 'tor-startos/startos/utils'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'

export const randomPassword = {
  charset: 'a-z,A-Z,1-9',
  len: 22,
}

export function getDbPassword(): string {
  return utils.getDefaultString(randomPassword)
}

export const uiPort = 8080
// Host id of the Web UI binding (see interfaces.ts). Exported so dependents
// (am-i-exposed / canary) can resolve Mempool's UI over the bridge.
export const mainHostId = 'main'
export const apiPort = 8999
export const dbPort = 3306
export const poolsPort = 8998
export const btcMountpoint = '/mnt/bitcoind'
export const lndMountpoint = '/mnt/lnd'
export const clnMountpoint = '/mnt/cln'

export const lndCertPath = `${lndMountpoint}/tls.cert`
export const lndMacaroonPath = `${lndMountpoint}/readonly.macaroon`

/** A bridge address is always `startos.internal:<port>`; split it into a HOST/PORT pair. */
export const hostPort = (addr: string) => {
  const i = addr.lastIndexOf(':')
  return { HOST: addr.slice(0, i), PORT: Number(addr.slice(i + 1)) }
}

// Upstream's retry loop is `while (retry < EXTERNAL_MAX_RETRY)`, so the previous
// value of 1 meant a single attempt with no backoff for the price feeds and the
// pools fetch. It also capped the pools updater's Tor circuit rotation, which
// puts each retry on a fresh circuit (`circuit<n>` as the SOCKS username) — at 1
// there was never a second circuit to try. Single source of truth: referenced by
// the file model defaults and by the 3.3.1:23 migration that rewrites the value
// older installs already have.
export const EXTERNAL_RETRY = {
  EXTERNAL_MAX_RETRY: 3,
  EXTERNAL_RETRY_INTERVAL: 5,
}

// `MEMPOOL.POOLS_JSON_URL` / `POOLS_JSON_TREE_URL`, pointed at the bundled
// snapshot the `pools` daemon serves. Upstream treats a missing sha as fatal —
// `index.ts` exits 1 rather than start without one — so this is the difference
// between a first start that needs no network and one that cannot recover
// without it. Plain http on purpose: upstream's pools updater installs its SOCKS
// agent as `httpsAgent` only, so an http URL is exempt from the proxy and the
// snapshot stays reachable with Tor egress on (see UPDATING.md).
export const poolsJsonUrl = `http://127.0.0.1:${poolsPort}/pools-v2.json`
export const poolsTreeUrl = `http://127.0.0.1:${poolsPort}/tree`

/**
 * bitcoind's RPC bridge address (`startos.internal:8332`) for mempool-config's `CORE_RPC`,
 * replacing `bitcoind.startos:8332`. `null` while bitcoind is absent — the
 * caller then omits `CORE_RPC` rather than writing a fake address; the
 * `.const()` heals with the real address when bitcoind reappears.
 */
export const bitcoindRpcBridge = (effects: T.Effects) =>
  sdk.host
    .getBridgeAddress(effects, {
      packageId: 'bitcoind',
      hostId: rpcHostId,
      internalPort: rpcPort,
      ssl: false,
    })
    .const()

/**
 * LND's REST bridge address (`startos.internal:8080`), the base for `LND.REST_API_URL`.
 * LND terminates its own TLS against the mounted `tls.cert`, so the caller
 * prefixes `https://`. `null` until LND's REST binding publishes at
 * wallet-unlock — the caller then omits `LND` rather than writing a fake URL.
 */
export const lndRestBridge = (effects: T.Effects) =>
  sdk.host
    .getBridgeAddress(effects, {
      packageId: 'lnd',
      hostId: controlHostId,
      internalPort: restPort,
    })
    .const()

/**
 * Tor's SOCKS bridge address (`startos.internal:9050`) for mempool-config's `SOCKS5PROXY`.
 * No `fallbackPort`: this proxy anonymizes every external request the backend
 * makes, so when tor is absent the helper resolves `null` and the caller writes
 * no proxy rather than leaking the traffic to a dead port. The `.const()` heals
 * when tor appears.
 */
export const torSocksBridge = (effects: T.Effects) =>
  sdk.host
    .getBridgeAddress(effects, {
      packageId: 'tor',
      hostId: socksHostId,
      internalPort: socksPort,
    })
    .const()

export type NodeChoice = 'bitcoind' | 'external'

/**
 * Which Bitcoin node Mempool reads from, StartOS state held in store.json.
 * Absent means the Bitcoin service on this server: that is what every install
 * used before the choice existed, so no migration seeds it.
 */
export async function selectedNode(effects: T.Effects): Promise<NodeChoice> {
  return (await storeJson.read((s) => s.node).const(effects)) ?? 'bitcoind'
}

export type Indexer = 'electrs' | 'fulcrum'
export type IndexerChoice = Indexer | 'none' | 'external'

// electrs and fulcrum are optional dependencies Mempool does not depend on at
// the npm level, so their host ids are string literals rather than imported
// constants. Both bind the plaintext Electrum port 50001; electrs groups it
// under host `electrum`, fulcrum under host `main`.
const INDEXER_HOSTS: Record<Indexer, { packageId: string; hostId: string }> = {
  electrs: { packageId: 'electrs', hostId: 'electrum' },
  fulcrum: { packageId: 'fulcrum', hostId: 'main' },
}
const electrumPort = 50001

/**
 * The user's selected Electrum indexer, StartOS state held in store.json (not in
 * the upstream mempool-config.json). Installs predating store.json are seeded
 * from the legacy `<indexer>.startos` value in ELECTRUM.HOST by the 3.3.1:16
 * migration, so no runtime fallback is needed here. 'external' means an
 * Electrum server reached over the network, whose address the Select Indexer
 * action wrote into ELECTRUM itself.
 */
export async function selectedIndexer(
  effects: T.Effects,
): Promise<IndexerChoice | undefined> {
  return (await storeJson.read((s) => s.indexer).const(effects)) ?? undefined
}

/**
 * The selected indexer's plaintext (non-TLS) Electrum bridge address
 * (`startos.internal:50001`), replacing `<indexer>.startos:50001`. `null` while the
 * indexer is absent — the caller then writes `MEMPOOL.BACKEND: 'none'` and omits
 * `ELECTRUM.HOST`/`PORT`; the `.const()` heals when it reappears.
 */
export const electrumBridge = (effects: T.Effects, indexer: Indexer) => {
  const { packageId, hostId } = INDEXER_HOSTS[indexer]
  return sdk.host
    .getBridgeAddress(effects, {
      packageId,
      hostId,
      internalPort: electrumPort,
      ssl: false,
    })
    .const()
}

// totalmem() is the service-container share, not host RAM: StartOS caps it 1 GiB
// below MemTotal, so a 16 GB device reports ~14.6 GiB — less with an iGPU carve-out.
export const LOW_RAM_BYTES = 12 * 1024 ** 3

export const isLowRam = () => totalmem() < LOW_RAM_BYTES

// The backend's own progress counters (`loadingIndicators`) for the work that runs behind a healthy API.
const SYNC_TASKS = {
  mempool: 'Loading the mempool',
  'block-indexing': 'Indexing blocks',
  'daily-hashrate-indexing': 'Indexing daily hashrates',
  'weekly-hashrate-indexing': 'Indexing weekly hashrates',
} as const

/** Reports loading until the backend publishes its first progress snapshot. */
export async function checkSync() {
  const res = await fetch(`http://127.0.0.1:${apiPort}/api/v1/init-data`, {
    signal: AbortSignal.timeout(5_000),
  }).catch(() => null)
  const data = res?.ok
    ? ((await res.json().catch(() => null)) as {
        loadingIndicators?: Record<string, number>
      } | null)
    : null
  const loadingIndicators = data?.loadingIndicators
  if (!loadingIndicators)
    return { result: 'loading' as const, message: i18n('Waiting for the API') }
  const busy = Object.entries(SYNC_TASKS)
    .filter(([task]) => (loadingIndicators[task] ?? 100) < 100)
    // Upstream often holds a counter at 0 until the task finishes, so 0 is not progress.
    .map(([task, label]) =>
      loadingIndicators[task] > 0
        ? `${i18n(label)}: ${loadingIndicators[task]}%`
        : i18n(label),
    )
  return busy.length
    ? { result: 'loading' as const, message: busy.join(', ') }
    : { result: 'success' as const, message: i18n('Synced') }
}
