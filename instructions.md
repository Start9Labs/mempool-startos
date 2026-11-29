# Mempool

## Documentation

- [Start9 Bitcoin Guides](https://docs.start9.com/bitcoin-guides/) — archival versus pruned Bitcoin nodes on StartOS, and what a block explorer needs from one.
- [Mempool project README](https://github.com/mempool/mempool/blob/master/README.md) — upstream project overview and installation reference.

## What you get on StartOS

- A **Web UI** interface — the Mempool block explorer, visualizer, fee estimator, and REST/WebSocket API in one site.
- Blocks, transactions and the mempool read from the Bitcoin service on this server, or from a Bitcoin Core node you run on another machine.
- Address lookup powered by a separate StartOS Electrum indexer (Fulcrum or Electrs), by an Electrum server elsewhere on your network, or left off.
- An optional **Lightning** explorer that pulls network data from a local LND or Core Lightning node.
- A bundled MariaDB sidecar; you do not configure a database.
- Everything needed for a first start bundled in — Mempool never has to reach the internet to come up, and does not contact GitHub at all.

## Getting set up

Mempool needs a Bitcoin node, an Electrum-style indexer, and (optionally) a Lightning node to be useful. Install dependencies before or alongside Mempool, or point Mempool at a node and an indexer you already run elsewhere.

1. Install **Bitcoin** if you don't have it. Mempool posts a critical task on Bitcoin requiring `txindex` enabled and pruning disabled, with an autoconfig action attached — accept it. The task re-appears any time those conditions stop being met.
   If your archival node runs on another machine instead, skip this step: after installing Mempool, open **Configure**, choose **External node** and enter that node's host, RPC port, username and password (see Actions). It must be archival with `txindex` enabled, and its `bitcoin.conf` must admit this server with `rpcbind`, `rpcallowip` and an `rpcauth` line. Keep that node on the same local network as this server: Mempool speaks to it over plain HTTP, so the password and the data are not encrypted on the way, and a public address would expose both.
2. Install **Fulcrum** (recommended) or **Electrs**, unless you run one elsewhere.
3. After installing Mempool, run the **Select Indexer** task that appears for Mempool and pick **Fulcrum**, **Electrs**, **External Electrum server** (enter its host, port and whether it needs TLS), or **None**. Nothing is picked for you, and Mempool will not start until you answer.
4. Optionally install **LND** or **Core Lightning**, then open **Configure** and pick the backend under **Lightning Node** you want feeding the Lightning tab.
5. Start Mempool. If Bitcoin or the indexer on this server is still starting or syncing, Mempool waits for it and says so under **Dependencies**, then starts on its own.

## Its load on your server

Mempool keeps working the whole time it runs, whether or not anyone has it open. It polls Bitcoin every 30 seconds, which is a light, steady load, and every indexing toggle adds to it.

The heavy part is starting after time off. Mempool then indexes every block it missed, up to about two weeks of them, reading each one from Bitcoin and writing it to its database. For several minutes that keeps your drive busy and noticeably warmer. The **Sync** health check shows the progress ("Indexing blocks: 42%") while the others are already green, and the drive settles once it reaches 100%. If you stop Mempool between uses, expect that catch-up each time you start it again.

## Using Mempool

### Web UI

Open the **Web UI** interface to reach Mempool. The home page shows the live mempool, recent blocks, and fee estimates; use the search bar for transactions, blocks, and (once an indexer is selected) addresses. The **Lightning** tab appears when Enable Lightning is configured against a running LND or Core Lightning node. WebSocket and REST API consumers use the same hostname as the Web UI.

### Actions

- **Configure** — every setting on one form:
  - **Bitcoin Node** — read from the Bitcoin service on this server (default) or from a Bitcoin Core node on another machine, given its host, RPC port, username and password. With an external node, the Bitcoin service is no longer a dependency. This changes the RPC connection, not Mempool's network setting, and preserves the database and cache. A different network or chain needs a fresh installation configured for that network; **Clear Backend Cache** does not erase the database. The connection is plain HTTP, so use a node on your local network, never a public address. While an external node is selected, an **External node** health check tells you if it is unreachable, rejects the credentials, denies RPC access, is pruned, lacks `txindex`, or is still syncing.
  - **Lightning Node** — choose LND, Core Lightning, or none for the Lightning tab's data source. Lightning adds a burst of heavy database writes at every start and every 12 hours, which warms your drive for several minutes. LND gives Mempool read-only access; Core Lightning gives it full control of the node, including its funds, and the form warns about this. On a low-memory box the form also warns that the Lightning network sync is memory-hungry, and turning it on alongside Bitcoin and your indexer can tip such a box into out-of-memory crashes. You can still proceed.
  - **Use Tor for External Requests** — send the handful of requests Mempool makes to the internet — fiat exchange rates, mining pool updates, and the external data server — through the **Tor** service on your server instead of over clearnet. Useful if your ISP or country blocks those endpoints, or if your server's own name resolution is unreliable, since a SOCKS proxy looks hostnames up at the proxy rather than locally. **Tor must be installed and running while this is on.** If it is not, Mempool keeps running but shows as unhealthy, and those requests go over clearnet until Tor is back. Turning the setting off puts everything back on clearnet deliberately. Nothing about Bitcoin, your indexer, or the database changes either way — those are always reached directly on your own network.
  - **Indexing, statistics and logs:**
    - **Enable Statistics** — leave on (default) for the tx/s and vbytes/s charts; turn off to stop the periodic statistics writes to the database, which leaves those charts without data.
    - **CPFP Indexing** — indexes Child-Pays-For-Parent relationships so older blocks show the full CPFP view. Turning it on starts a backfill of up to the last two weeks of blocks on the next start, which takes several minutes and keeps your drive busy while it runs. Indexing is memory-hungry — 16 GB of RAM or more is recommended, and on a smaller box the form carries a warning saying so.
    - **Log Level** — Info by default. Debug also shows the per-block progress of a CPFP backfill, but is very noisy; switch back once you have what you need.
    - **Block Summaries Indexing** — off by default. Turning it on powers the expected-versus-actual block views and per-block fee histograms, and reveals two more options: **Goggles Indexing** (the colored overlay filters on past blocks) and **Block Audit** (what miners included versus what Mempool predicted). It is the most expensive thing Mempool can do: its first backfill fetches every transaction of the last two weeks of blocks from Bitcoin, which kept a Server Pure's drive working hard for about 11 hours, and each new block adds about a minute. Turn it on only if your server's drive is well cooled.
- **Select Indexer** — choose the Electrum backend: Fulcrum, Electrs, an External Electrum server (host, port, TLS), or None. Mempool's dependency set updates accordingly, and None leaves address lookups off. An external server must index the same chain as the node Mempool reads from.
- **Clear Backend Cache** — delete the backend's on-disk mempool/RBF cache. Use it if the backend is stuck failing to start with a "JavaScript heap out of memory" error while loading its cache. Stop Mempool first; the cache is rebuilt automatically on the next start (a short mempool resync — blocks, database, and settings are untouched). Mempool also does this on its own: if a start crashes before the API becomes healthy, the next start drops the cache and rebuilds from live data, so a boot loop self-heals without you touching anything.

## If your server can't reach the internet

Mempool needs almost nothing from the internet — Bitcoin, your indexer, and the database are all on your own network — so it starts and serves blocks even when your server is cut off, web interface included. One thing does notice: fiat exchange rates go missing.

If that happens, the service log says so in a line at the top of a start. The cause is usually the server rather than Mempool, and the fix is to set explicit DNS servers under **System → DNS**. Don't go by whether the list there looks populated — a VPN or StartTunnel gateway supplies its own resolver, which reaches nothing whenever the tunnel is down or blocked, and your services can be left with that one entry and no fallback while the server itself still resolves fine. If your network blocks the addresses rather than the lookups, **Route External Requests Over Tor** is the other way around it.

## First run and upgrades

- **First run.** When first running Mempool, previous block fee estimates show as zero values until the service catches up. Lookups may be slow or time out while the service is still warming up, or if there are too many other things running on your system.
- **After an update.** Your mempool needs to reindex following an update, which can take up to an hour depending on your hardware.

## Backups

StartOS backs up your Mempool **configuration** — your indexer, Lightning, and indexing selections. Everything Mempool displays is derived from your own Bitcoin node, so the database itself is not copied into the backup; after a restore, Mempool rebuilds it by re-indexing from your node. Recent blocks and fees appear quickly, and full historical charts — mining, hashrate, and any block-summary indexing you enabled — backfill over the next few hours, adding some load on your Bitcoin node while they catch up.

## Limitations

- **Mainnet only.** Testnet, testnet4, signet, regtest, and Liquid are not available.
- **Electrum backend only.** The Esplora backend is not used.
- **One indexer and one Lightning node at a time.** You cannot run Fulcrum and Electrs, or LND and CLN, simultaneously against Mempool.
- **No paid acceleration, no MaxMind GeoIP, no Redis, no Stratum, no replication** — these upstream features are deliberately disabled.
- **Memory.** Mempool runs alongside Bitcoin, an Electrum indexer, and (optionally) a Lightning node, all memory-hungry. The backend's V8 heap ceiling scales with the RAM available to it (a 16 GB box gets ~2.9 GB, more on larger machines) so it has room to reload its cache at startup without a "JavaScript heap out of memory" crash; if the cache is ever too large to reload even so, the backend drops it and rebuilds from live data rather than looping. 16 GB or more is recommended, especially for Lightning or indexing — on an 8 GB box the stack is tight and enabling heavy extras can still trigger out-of-memory crashes.
