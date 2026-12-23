# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

## This repo

- **Keep the indexer choice in `store.json`, never in `mempool-config.json`.** `ELECTRUM.HOST` is the same bridge address whichever indexer is chosen, so it cannot carry the choice. Don't add a runtime fallback for the old `<indexer>.startos` value; the `3.3.1:16` migration seeds it once.
- **The Bitcoin node choice lives in `store.json` (`node`), beside the indexer choice, and absent means this server's Bitcoin.** An external node's address and credentials are the only `CORE_RPC` values the package does not derive, and an external Electrum server's the only `ELECTRUM` ones; `init/watchHosts` must not subscribe to bitcoind's bridge while `node` is `external`, or a Bitcoin service installed for some other purpose restarts and reclaims a Mempool that reads elsewhere. `bitcoind` is declared `optional` with `enabled` for the same reason; it is required in effect.
- **The external-node health check (`startos/externalNode.ts`) is the only place that talks to the node from the package's own runtime.** It uses `fetch` with the `CORE_RPC` credentials over plain HTTP; the backend has no TLS for `CORE_RPC` either, which is why the form insists on a local-network node. Keep its messages specific (unreachable / credentials / pruned / txindex / syncing): with an external node nothing else on the server can tell the user what is wrong.
- **The `electrs` and `fulcrum` host ids and the plaintext Electrum port are literals in `startos/utils.ts`**, because neither package is an npm dependency. Recheck them whenever either changes its interfaces.
- **Clear the boot sentinel on every healthy API report, never once per run.** Daemons relaunches the `api` daemon within a run and each launch writes a fresh sentinel, so a once-per-run flag leaves a good start's sentinel behind and the next clean restart wipes the cache; clearing before the API is healthy lets an OOM boot loop run forever.
- **Don't hand a user back upstream's load settings.** `POLL_RATE_MS`, `MEMPOOL_BLOCKS_AMOUNT`, `INDEXING_BLOCKS_AMOUNT`, the Lightning refresh intervals and MariaDB's `innodb_flush_log_at_trx_commit=2` are enforced because each, at upstream's value, measurably overheated a home server's drive or CPU; the numbers are in README § Limitations. Exposing one as a setting brings the problem back. Block Summaries stays off by default behind its measured warning, with Goggles and Block Audit nested under it.
- **Don't reuse or drop the `main` volume.** It exists only for the `3.3.1:3` migration, which cleans an old install's `start9/` directory.
