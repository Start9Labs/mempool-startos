# AGENTS.md

This is a StartOS service-package repository — it builds a `.s9pk` for StartOS.

Develop it inside a StartOS packaging workspace created by `start-cli s9pk init-workspace`,
which provides the packaging guide and agent context one level up. If you're reading this in a
bare clone with no workspace, the full guide is at <https://docs.start9.com/packaging>.

**Start every task at the recipe index** — `../start-technologies/projects/start-sdk/docs/src/recipes.md`
(or <https://docs.start9.com/packaging/recipes.html>). It maps an intent ("prompt the user to create
admin credentials", "expose a web UI") to the constructs, the reference pages, and a named production
package to copy. Find the recipe before you read this package's neighbours: a package you reach by
grepping may be non-conformant, and the recipe outranks it.

Freshly scaffolded? Work the
[New Package Checklist](../start-technologies/projects/start-sdk/docs/src/new-package-checklist.md)
(or <https://docs.start9.com/packaging/new-package-checklist.html>) from top to bottom. It is a
guide page, not a file in this repo — read it, don't copy it in.

Keep `README.md` (technical reference for an AI support or administering agent) and
`instructions.md` (end-user docs) in sync with your changes. This file restates neither:
whoever changes the package has both, so it carries only what they don't — repo mechanics,
a change that looks right and is not, where the next thing gets added, a naming trap, a
build or test invocation particular to this repo.

**Fix a defect you spot rather than reporting it** — you have the package open and the
context to be sure. File **a GitHub issue on this repo** only when the call isn't yours to
make: you can't pin the cause down, two defensible fixes exist, or it's too large to ride on
the work in hand. An open issue is a report, not a queue — implement one when you're asked
to or when it's labelled `Approved`, then close it with `Closes #<n>`.

Don't record work in the repo instead: no `TODO.md`, no `NOTES.md`, no `PLAN.md`. What you
verified, tried, and decided belongs in the commit message and the PR body.

## This repo

- **Keep the indexer choice in `store.json`, never in `mempool-config.json`.** `ELECTRUM.HOST` is the same bridge address whichever indexer is chosen, so it cannot carry the choice. Don't add a runtime fallback for the old `<indexer>.startos` value; the `3.3.1:16` migration seeds it once.
- **The Bitcoin node choice lives in `store.json` (`node`), beside the indexer choice, and absent means this server's Bitcoin.** An external node's address and credentials are the only `CORE_RPC` values the package does not derive, and an external Electrum server's the only `ELECTRUM` ones; `init/watchHosts` must not subscribe to bitcoind's bridge while `node` is `external`, or a Bitcoin service installed for some other purpose restarts and reclaims a Mempool that reads elsewhere. `bitcoind` is declared `optional` with `enabled` for the same reason; it is required in effect.
- **The external-node health check (`startos/externalNode.ts`) is the only place that talks to the node from the package's own runtime.** It uses `fetch` with the `CORE_RPC` credentials over plain HTTP; the backend has no TLS for `CORE_RPC` either, which is why the form insists on a local-network node. Keep its messages specific (unreachable / credentials / pruned / txindex / syncing): with an external node nothing else on the server can tell the user what is wrong.
- **The `electrs` and `fulcrum` host ids and the plaintext Electrum port are literals in `startos/utils.ts`**, because neither package is an npm dependency. Recheck them whenever either changes its interfaces.
- **Clear the boot sentinel on every healthy API report, never once per run.** Daemons relaunches the `api` daemon within a run and each launch writes a fresh sentinel, so a once-per-run flag leaves a good start's sentinel behind and the next clean restart wipes the cache; clearing before the API is healthy lets an OOM boot loop run forever.
- **Don't hand a user back upstream's load settings.** `POLL_RATE_MS`, `MEMPOOL_BLOCKS_AMOUNT`, `INDEXING_BLOCKS_AMOUNT`, the Lightning refresh intervals and MariaDB's `innodb_flush_log_at_trx_commit=2` are enforced because each, at upstream's value, measurably overheated a home server's drive or CPU; the numbers are in README § Limitations. Exposing one as a setting brings the problem back. Block Summaries stays off by default behind its measured warning, with Goggles and Block Audit nested under it.
- **Don't reuse or drop the `main` volume.** It exists only for the `3.3.1:3` migration, which cleans an old install's `start9/` directory.
